import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, IsNull, Repository } from 'typeorm';
import { CashCount } from '../../domain/entities/cash-count.entity';
import { CashCountDenomination } from '../../domain/entities/cash-count-denomination.entity';
import { CashDayClosure } from '../../domain/entities/cash-day-closure.entity';
import { CashRegister } from '../../domain/entities/cash-register.entity';
import { CashRegisterBalance } from '../../domain/entities/cash-register-balance.entity';
import { CashTransaction } from '../../domain/entities/cash-transaction.entity';
import { CashTransfer } from '../../domain/entities/cash-transfer.entity';
import { CashCurrencyParam } from '../../domain/entities/cash-currency-param.entity';
import { CurrencyDenomination } from '../../domain/entities/currency-denomination.entity';
import { AccountingVoucher } from '../../../accounting/domain/entities/accounting-voucher.entity';
import { VouchersService } from '../../../accounting/application/services/vouchers.service';
import { CreateVoucherLineDto } from '../../../accounting/application/dtos/voucher.dto';
import {
  ExecuteAccountingPostingDto,
  ExecuteDayClosureDto,
  ReopenDayClosureDto,
  SubmitCashCountDto,
} from '../dtos/cash-closing.dto';
import { AuditService } from '../../../administration/audit/services/audit.service';
import { AuditAction } from '../../../administration/audit/entities/audit-log.entity';

const round2 = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

export interface CashReconciliationRow {
  cashRegisterId: string;
  registerCode: string;
  registerName: string;
  registerType: string;
  registerStatus: string;
  currencyCode: string;
  systemBalance: number;
  countedBalance: number | null;
  difference: number | null;
  countId: string | null;
  countStatus: 'PENDING' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';
}

export interface CashAccountingPostingResult {
  voucher: AccountingVoucher;
  transactionsPostedCount: number;
  totalDebitBob: number;
}

@Injectable()
export class CashClosingService {
  constructor(
    @InjectRepository(CashCount)
    private readonly countRepo: Repository<CashCount>,
    @InjectRepository(CashCountDenomination)
    private readonly countDenomRepo: Repository<CashCountDenomination>,
    @InjectRepository(CashDayClosure)
    private readonly closureRepo: Repository<CashDayClosure>,
    @InjectRepository(CashRegister)
    private readonly registerRepo: Repository<CashRegister>,
    @InjectRepository(CashRegisterBalance)
    private readonly balanceRepo: Repository<CashRegisterBalance>,
    @InjectRepository(CashTransaction)
    private readonly txRepo: Repository<CashTransaction>,
    @InjectRepository(CashTransfer)
    private readonly transferRepo: Repository<CashTransfer>,
    @InjectRepository(CashCurrencyParam)
    private readonly currencyParamRepo: Repository<CashCurrencyParam>,
    @InjectRepository(CurrencyDenomination)
    private readonly denominationRepo: Repository<CurrencyDenomination>,
    private readonly vouchersService: VouchersService,
    private readonly auditService: AuditService,
    private readonly dataSource: DataSource,
  ) {}

  // --- 1. Ingreso de Saldos de Cajero por Cortes (NetBank 3.6) ---
  async submitCashCount(
    dto: SubmitCashCountDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashCount> {
    const register = await this.registerRepo.findOne({ where: { id: dto.cashRegisterId } });
    if (!register || !register.isActive) {
      throw new BadRequestException('La caja seleccionada no existe o está inactiva.');
    }

    const currencyCode = dto.currencyCode.trim().toUpperCase();
    const denomIds = dto.denominations.map((d) => d.denominationId);
    const denomEntities = await this.denominationRepo.findBy({ id: In(denomIds) });
    const denomMap = new Map(denomEntities.map((d) => [d.id, d]));

    let countedBalance = 0;
    const preparedLines: Array<{
      denominationId: string;
      unitValue: number;
      quantity: number;
      subtotal: number;
    }> = [];

    for (const item of dto.denominations) {
      const denom = denomMap.get(item.denominationId);
      if (!denom || denom.currencyCode !== currencyCode) {
        throw new BadRequestException(
          `El corte "${item.denominationId}" no corresponde a la moneda ${currencyCode}.`,
        );
      }
      const unitValue = Number(denom.value);
      const subtotal = round2(unitValue * item.quantity);
      countedBalance = round2(countedBalance + subtotal);
      preparedLines.push({
        denominationId: denom.id,
        unitValue,
        quantity: item.quantity,
        subtotal,
      });
    }

    const balanceRow = await this.balanceRepo.findOne({
      where: { cashRegisterId: register.id, currencyCode },
    });
    const systemBalance = round2(Number(balanceRow?.currentBalance ?? 0));
    const difference = round2(countedBalance - systemBalance);
    const actor = currentUserEmail || currentUserId;

    const existing = await this.countRepo.findOne({
      where: { cashRegisterId: register.id, countDate: dto.countDate, currencyCode },
    });
    if (existing && existing.status === 'APPROVED') {
      throw new BadRequestException(
        'El arqueo para esta caja, fecha y moneda ya fue aprobado por supervisión.',
      );
    }

    const savedId = await this.dataSource.transaction(async (manager) => {
      let countEntity: CashCount;
      if (existing) {
        existing.userId = currentUserId;
        existing.systemBalance = systemBalance;
        existing.countedBalance = countedBalance;
        existing.difference = difference;
        existing.status = 'SUBMITTED';
        existing.notes = dto.notes?.trim() || null;
        existing.updatedBy = actor;
        countEntity = await manager.save(existing);
        await manager.delete(CashCountDenomination, { cashCountId: countEntity.id });
      } else {
        countEntity = await manager.save(
          manager.create(CashCount, {
            countDate: dto.countDate,
            cashRegisterId: register.id,
            branchId: register.branchId,
            userId: currentUserId,
            currencyCode,
            systemBalance,
            countedBalance,
            difference,
            status: 'SUBMITTED',
            notes: dto.notes?.trim() || null,
            createdBy: actor,
          }),
        );
      }

      const lineEntities = preparedLines.map((l) =>
        manager.create(CashCountDenomination, {
          cashCountId: countEntity.id,
          denominationId: l.denominationId,
          unitValue: l.unitValue,
          quantity: l.quantity,
          subtotal: l.subtotal,
          createdBy: actor,
        }),
      );
      await manager.save(lineEntities);
      return countEntity.id;
    });

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'cash_counts',
      metadata: {
        id: savedId,
        cashRegisterId: register.id,
        currencyCode,
        systemBalance,
        countedBalance,
        difference,
      },
    });

    return this.countRepo.findOneOrFail({
      where: { id: savedId },
      relations: ['cashRegister', 'denominations', 'denominations.denomination'],
    });
  }

  // --- 2. Cuadre de Cajas (Supervisor - NetBank 3.7) ---
  async getReconciliationSummary(
    date: string,
    branchId?: string,
  ): Promise<CashReconciliationRow[]> {
    const qb = this.registerRepo
      .createQueryBuilder('r')
      .leftJoinAndSelect('r.balances', 'balances')
      .where('r.isActive = true')
      .orderBy('r.code', 'ASC');
    if (branchId) qb.andWhere('r.branchId = :branchId', { branchId });

    const registers = await qb.getMany();
    const counts = await this.countRepo.find({
      where: branchId ? { countDate: date, branchId } : { countDate: date },
    });
    const countMap = new Map(
      counts.map((c) => [`${c.cashRegisterId}:${c.currencyCode}`, c]),
    );

    const rows: CashReconciliationRow[] = [];
    for (const reg of registers) {
      const currencies = ['BOB', 'USD'];
      for (const curr of currencies) {
        const bal = reg.balances?.find((b) => b.currencyCode === curr);
        const systemBalance = round2(Number(bal?.currentBalance ?? 0));
        const count = countMap.get(`${reg.id}:${curr}`);
        rows.push({
          cashRegisterId: reg.id,
          registerCode: reg.code,
          registerName: reg.name,
          registerType: reg.registerType,
          registerStatus: reg.status,
          currencyCode: curr,
          systemBalance,
          countedBalance: count ? round2(Number(count.countedBalance)) : null,
          difference: count ? round2(Number(count.difference)) : null,
          countId: count?.id ?? null,
          countStatus: count ? count.status : 'PENDING',
        });
      }
    }

    return rows;
  }

  async approveCashCount(
    id: string,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashCount> {
    const count = await this.countRepo.findOne({ where: { id } });
    if (!count) throw new NotFoundException(`Arqueo "${id}" no encontrado.`);
    if (count.status === 'APPROVED') {
      throw new BadRequestException('Este arqueo ya fue aprobado.');
    }

    const actor = currentUserEmail || currentUserId;
    count.status = 'APPROVED';
    count.approvedByUserId = currentUserId;
    count.approvedAt = new Date();
    count.updatedBy = actor;
    await this.countRepo.save(count);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'cash_counts_approve',
      metadata: {
        id: count.id,
        cashRegisterId: count.cashRegisterId,
        currencyCode: count.currencyCode,
        difference: count.difference,
      },
    });

    return count;
  }

  // --- 3. Cierre Diario y Habilitación de Módulo (NetBank 9.1 y 9.3) ---
  async findClosures(branchId?: string): Promise<CashDayClosure[]> {
    const qb = this.closureRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.branch', 'branch')
      .leftJoinAndSelect('c.closedByUser', 'closedByUser')
      .leftJoinAndSelect('c.reopenedByUser', 'reopenedByUser')
      .leftJoinAndSelect('c.postedByUser', 'postedByUser')
      .orderBy('c.businessDate', 'DESC')
      .take(60);

    if (branchId) qb.andWhere('c.branchId = :branchId', { branchId });
    return qb.getMany();
  }

  async closeDay(
    dto: ExecuteDayClosureDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashDayClosure> {
    const pendingTransfers = await this.transferRepo.count({
      where: { branchId: dto.branchId, status: 'PENDING' },
    });
    if (pendingTransfers > 0) {
      throw new BadRequestException(
        `Existen ${pendingTransfers} traspaso(s) pendiente(s) de aceptación en esta agencia. Resuélvalos antes del cierre diario.`,
      );
    }

    const actor = currentUserEmail || currentUserId;
    const now = new Date();

    const savedId = await this.dataSource.transaction(async (manager) => {
      // Cerrar todas las cajas abiertas de la agencia
      const openRegs = await manager.find(CashRegister, {
        where: { branchId: dto.branchId, status: 'OPEN' },
      });
      for (const reg of openRegs) {
        reg.status = 'CLOSED';
        reg.updatedBy = actor;
        await manager.save(reg);
      }

      let closure = await manager.findOne(CashDayClosure, {
        where: { branchId: dto.branchId, businessDate: dto.businessDate },
      });
      if (closure) {
        closure.status = 'CLOSED';
        closure.closedByUserId = currentUserId;
        closure.closedAt = now;
        closure.updatedBy = actor;
        closure = await manager.save(closure);
      } else {
        closure = await manager.save(
          manager.create(CashDayClosure, {
            businessDate: dto.businessDate,
            branchId: dto.branchId,
            status: 'CLOSED',
            closedByUserId: currentUserId,
            closedAt: now,
            createdBy: actor,
          }),
        );
      }
      return closure.id;
    });

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'cash_day_closures_close',
      metadata: { id: savedId, branchId: dto.branchId, businessDate: dto.businessDate },
    });

    return this.closureRepo.findOneOrFail({
      where: { id: savedId },
      relations: ['branch', 'closedByUser', 'reopenedByUser', 'postedByUser'],
    });
  }

  async reopenDay(
    dto: ReopenDayClosureDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashDayClosure> {
    const closure = await this.closureRepo.findOne({
      where: { branchId: dto.branchId, businessDate: dto.businessDate },
    });
    if (!closure) {
      throw new NotFoundException(
        `No existe un cierre diario registrado para esa agencia en la fecha ${dto.businessDate}.`,
      );
    }

    const actor = currentUserEmail || currentUserId;
    closure.status = 'REOPENED';
    closure.reopenedByUserId = currentUserId;
    closure.reopenedAt = new Date();
    closure.reopenReason = dto.reason.trim();
    closure.updatedBy = actor;
    await this.closureRepo.save(closure);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'cash_day_closures_reopen',
      metadata: {
        id: closure.id,
        branchId: dto.branchId,
        businessDate: dto.businessDate,
        reason: dto.reason,
      },
    });

    return this.closureRepo.findOneOrFail({
      where: { id: closure.id },
      relations: ['branch', 'closedByUser', 'reopenedByUser', 'postedByUser'],
    });
  }

  // --- 4. Posteo Contable Automático a Contabilidad (NetBank 9.2) ---
  async postToAccounting(
    dto: ExecuteAccountingPostingDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashAccountingPostingResult> {
    const qb = this.txRepo
      .createQueryBuilder('t')
      .leftJoinAndSelect('t.movementType', 'movementType')
      .where('t.status = :status', { status: 'POSTED' })
      .andWhere('t.postedVoucherId IS NULL')
      .andWhere('t.transactionDate >= :dateFrom', { dateFrom: dto.dateFrom })
      .andWhere('t.transactionDate <= :dateTo', { dateTo: dto.dateTo })
      .andWhere('t.operationType IN (:...ops)', {
        ops: ['INCOME', 'INCOME_INVOICE', 'EXPENSE', 'FX_EXCHANGE'],
      })
      .orderBy('t.createdAt', 'ASC');

    if (dto.branchId) {
      qb.andWhere('t.branchId = :branchId', { branchId: dto.branchId });
    }

    const pendingTxs = await qb.getMany();
    if (pendingTxs.length === 0) {
      throw new BadRequestException(
        'No existen transacciones de caja pendientes de posteo contable en el rango seleccionado.',
      );
    }

    const currParams = await this.currencyParamRepo.find({ where: { isActive: true } });
    const currMap = new Map(currParams.map((p) => [p.currencyCode, p]));

    const debitMap = new Map<string, number>();
    const creditMap = new Map<string, number>();

    const addDebit = (accountId: string, amountBob: number): void => {
      if (amountBob <= 0) return;
      debitMap.set(accountId, round2((debitMap.get(accountId) ?? 0) + amountBob));
    };
    const addCredit = (accountId: string, amountBob: number): void => {
      if (amountBob <= 0) return;
      creditMap.set(accountId, round2((creditMap.get(accountId) ?? 0) + amountBob));
    };

    const toBob = (currency: string, amount: number, txRate: number): number => {
      if (currency === 'BOB') return round2(amount);
      const effectiveRate = txRate > 1 ? txRate : dto.exchangeRate;
      return round2(amount * effectiveRate);
    };

    for (const tx of pendingTxs) {
      const param = currMap.get(tx.currencyCode);
      if (!param) {
        throw new BadRequestException(
          `No existe parámetro contable de moneda configurado para "${tx.currencyCode}" en Parámetros de Caja.`,
        );
      }

      const txRate = Number(tx.exchangeRate || dto.exchangeRate);

      if (tx.operationType === 'INCOME' || tx.operationType === 'INCOME_INVOICE') {
        if (!tx.movementType?.accountId) {
          throw new BadRequestException(
            `La transacción ${tx.transactionNumber} no tiene cuenta contable en su tipo de movimiento.`,
          );
        }
        const totalBob = toBob(tx.currencyCode, Number(tx.totalAmount), txRate);
        const amountBob = toBob(tx.currencyCode, Number(tx.amount), txRate);
        const itfBob = round2(totalBob - amountBob);

        addDebit(param.cashAccountId, totalBob);
        addCredit(tx.movementType.accountId, amountBob);
        if (itfBob > 0) {
          if (!param.itfAccountId) {
            throw new BadRequestException(
              `Configure la cuenta contable de ITF para la moneda "${tx.currencyCode}" en Parámetros de Caja.`,
            );
          }
          addCredit(param.itfAccountId, itfBob);
        }
      } else if (tx.operationType === 'EXPENSE') {
        if (!tx.movementType?.accountId) {
          throw new BadRequestException(
            `La transacción ${tx.transactionNumber} no tiene cuenta contable en su tipo de movimiento.`,
          );
        }
        const totalBob = toBob(tx.currencyCode, Number(tx.totalAmount), txRate);
        const amountBob = toBob(tx.currencyCode, Number(tx.amount), txRate);
        const itfBob = round2(totalBob - amountBob);

        addDebit(tx.movementType.accountId, amountBob);
        if (itfBob > 0) {
          if (!param.itfAccountId) {
            throw new BadRequestException(
              `Configure la cuenta contable de ITF para la moneda "${tx.currencyCode}" en Parámetros de Caja.`,
            );
          }
          addDebit(param.itfAccountId, itfBob);
        }
        addCredit(param.cashAccountId, totalBob);
      } else if (tx.operationType === 'FX_EXCHANGE') {
        const counterParam = tx.fxCounterCurrency ? currMap.get(tx.fxCounterCurrency) : null;
        if (!counterParam || !tx.fxCounterCurrency || !tx.fxCounterAmount) {
          throw new BadRequestException(
            `Falta parámetro contable de la moneda contraparte "${tx.fxCounterCurrency || ''}" para postear ${tx.transactionNumber}.`,
          );
        }
        const receivedBob = toBob(tx.currencyCode, Number(tx.amount), dto.exchangeRate);
        const deliveredBob = toBob(
          tx.fxCounterCurrency,
          Number(tx.fxCounterAmount),
          dto.exchangeRate,
        );

        addDebit(param.cashAccountId, receivedBob);
        addCredit(counterParam.cashAccountId, deliveredBob);

        const diff = round2(receivedBob - deliveredBob);
        if (diff > 0) {
          addCredit(param.fxDiffAccountId, diff);
        } else if (diff < 0) {
          addDebit(param.fxDiffAccountId, Math.abs(diff));
        }
      }
    }

    const voucherLines: CreateVoucherLineDto[] = [];
    for (const [accountId, amount] of debitMap.entries()) {
      if (amount > 0) {
        voucherLines.push({
          accountId,
          gloss: `Posteo Cajas (${dto.dateFrom} al ${dto.dateTo})`,
          reference: 'POSTEO-CAJA',
          debitBob: amount,
          creditBob: 0,
        });
      }
    }
    for (const [accountId, amount] of creditMap.entries()) {
      if (amount > 0) {
        voucherLines.push({
          accountId,
          gloss: `Posteo Cajas (${dto.dateFrom} al ${dto.dateTo})`,
          reference: 'POSTEO-CAJA',
          debitBob: 0,
          creditBob: amount,
        });
      }
    }

    if (voucherLines.length < 2) {
      throw new BadRequestException('No se generaron líneas contables suficientes para postear.');
    }

    const gloss =
      dto.gloss?.trim() ||
      `Posteo contable automático de Cajas (${dto.dateFrom} al ${dto.dateTo}) - ${pendingTxs.length} operaciones`;

    const voucher = await this.vouchersService.create(
      {
        voucherTypeId: dto.voucherTypeId,
        branchId: dto.branchId || null,
        accountingDate: dto.dateTo,
        currencyCode: 'BOB',
        exchangeRate: dto.exchangeRate,
        referenceDocument: `CAJA-${dto.dateTo}`,
        gloss,
        postImmediately: true,
        lines: voucherLines,
      },
      currentUserId,
      currentUserEmail,
      'CAJA',
    );

    const actor = currentUserEmail || currentUserId;
    const txIds = pendingTxs.map((t) => t.id);

    await this.dataSource.transaction(async (manager) => {
      await manager
        .createQueryBuilder()
        .update(CashTransaction)
        .set({ postedVoucherId: voucher.id, updatedBy: actor })
        .where({ id: In(txIds), postedVoucherId: IsNull() })
        .execute();

      if (dto.branchId && dto.dateFrom === dto.dateTo) {
        const closure = await manager.findOne(CashDayClosure, {
          where: { branchId: dto.branchId, businessDate: dto.dateTo },
        });
        if (closure) {
          closure.postedVoucherId = voucher.id;
          closure.postedAt = new Date();
          closure.postedByUserId = currentUserId;
          closure.updatedBy = actor;
          await manager.save(closure);
        }
      }
    });

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'cash_accounting_posting',
      metadata: {
        voucherId: voucher.id,
        voucherNumber: voucher.voucherNumber,
        transactionsPostedCount: txIds.length,
        dateFrom: dto.dateFrom,
        dateTo: dto.dateTo,
      },
    });

    return {
      voucher,
      transactionsPostedCount: txIds.length,
      totalDebitBob: Number(voucher.totalDebitBob),
    };
  }
}
