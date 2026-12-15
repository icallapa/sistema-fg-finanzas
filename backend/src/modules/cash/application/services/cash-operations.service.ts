import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { CashTransaction } from '../../domain/entities/cash-transaction.entity';
import { CashTransfer } from '../../domain/entities/cash-transfer.entity';
import { FxAuthorization } from '../../domain/entities/fx-authorization.entity';
import { CashRegister } from '../../domain/entities/cash-register.entity';
import { CashRegisterBalance } from '../../domain/entities/cash-register-balance.entity';
import { CashMovementType } from '../../domain/entities/cash-movement-type.entity';
import { UserCurrencyLimit } from '../../domain/entities/user-currency-limit.entity';
import {
  CashTransactionQueryDto,
  CreateCashIncomeExpenseDto,
  CreateCashTransferDto,
  CreateFxAuthorizationDto,
  CreateFxExchangeDto,
  RejectCashTransferDto,
  ReverseCashTransactionDto,
} from '../dtos/cash-operations.dto';
import { AuditService } from '../../../administration/audit/services/audit.service';
import { AuditAction } from '../../../administration/audit/entities/audit-log.entity';

const round2 = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

@Injectable()
export class CashOperationsService {
  constructor(
    @InjectRepository(CashTransaction)
    private readonly txRepo: Repository<CashTransaction>,
    @InjectRepository(CashTransfer)
    private readonly transferRepo: Repository<CashTransfer>,
    @InjectRepository(FxAuthorization)
    private readonly fxAuthRepo: Repository<FxAuthorization>,
    @InjectRepository(CashRegister)
    private readonly registerRepo: Repository<CashRegister>,
    @InjectRepository(CashMovementType)
    private readonly movementTypeRepo: Repository<CashMovementType>,
    @InjectRepository(UserCurrencyLimit)
    private readonly userLimitRepo: Repository<UserCurrencyLimit>,
    private readonly auditService: AuditService,
    private readonly dataSource: DataSource,
  ) {}

  async findTransactions(query: CashTransactionQueryDto): Promise<CashTransaction[]> {
    const qb = this.txRepo
      .createQueryBuilder('t')
      .leftJoinAndSelect('t.cashRegister', 'cashRegister')
      .leftJoinAndSelect('t.branch', 'branch')
      .leftJoinAndSelect('t.user', 'user')
      .leftJoinAndSelect('t.movementType', 'movementType')
      .orderBy('t.createdAt', 'DESC')
      .take(200);

    if (query.cashRegisterId) qb.andWhere('t.cashRegisterId = :cashRegisterId', { cashRegisterId: query.cashRegisterId });
    if (query.branchId) qb.andWhere('t.branchId = :branchId', { branchId: query.branchId });
    if (query.dateFrom) qb.andWhere('t.transactionDate >= :dateFrom', { dateFrom: query.dateFrom });
    if (query.dateTo) qb.andWhere('t.transactionDate <= :dateTo', { dateTo: query.dateTo });
    if (query.operationType) qb.andWhere('t.operationType = :operationType', { operationType: query.operationType });
    if (query.status) qb.andWhere('t.status = :status', { status: query.status });

    return qb.getMany();
  }

  async registerIncome(
    dto: CreateCashIncomeExpenseDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashTransaction> {
    return this.executeIncomeOrExpense('INCOME', dto, currentUserId, currentUserEmail);
  }

  async registerExpense(
    dto: CreateCashIncomeExpenseDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashTransaction> {
    return this.executeIncomeOrExpense('EXPENSE', dto, currentUserId, currentUserEmail);
  }

  private async executeIncomeOrExpense(
    direction: 'INCOME' | 'EXPENSE',
    dto: CreateCashIncomeExpenseDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashTransaction> {
    const register = await this.assertOpenRegister(dto.cashRegisterId);
    const movementType = await this.movementTypeRepo.findOne({
      where: { id: dto.movementTypeId, isActive: true },
    });
    if (!movementType) {
      throw new BadRequestException('El tipo de movimiento seleccionado no existe o está inactivo.');
    }

    const currencyCode = dto.currencyCode.trim().toUpperCase();
    const amount = round2(dto.amount);
    const itfAmount = round2(dto.itfAmount ?? 0);
    const totalAmount = round2(amount + itfAmount);

    await this.assertUserLimit(currentUserId, currencyCode, totalAmount);

    const isInvoice = direction === 'INCOME' && (dto.requiresInvoice || movementType.requiresInvoice);
    const operationType = isInvoice ? 'INCOME_INVOICE' : direction;
    const today = new Date().toISOString().slice(0, 10);
    const actor = currentUserEmail || currentUserId;

    const savedId = await this.dataSource.transaction(async (manager) => {
      const delta = direction === 'INCOME' ? totalAmount : -totalAmount;
      await this.adjustRegisterBalance(manager, register.id, currencyCode, delta, actor);

      const txNumber = await this.generateNextNumber(manager, 'CAJ', today, 'cash_transactions', 'transaction_number');
      const tx = manager.create(CashTransaction, {
        transactionNumber: txNumber,
        transactionDate: today,
        cashRegisterId: register.id,
        branchId: register.branchId,
        userId: currentUserId,
        operationType,
        movementTypeId: movementType.id,
        currencyCode,
        amount,
        itfAmount,
        totalAmount,
        exchangeRate: dto.exchangeRate ?? 1,
        counterpartyName: dto.counterpartyName.trim(),
        counterpartyDoc: dto.counterpartyDoc?.trim() || null,
        counterpartyNit: dto.counterpartyNit?.trim() || null,
        referenceDoc: dto.referenceDoc?.trim() || null,
        gloss: dto.gloss.trim(),
        status: 'POSTED',
        createdBy: actor,
      });
      const created = await manager.save(tx);
      return created.id;
    });

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'cash_transactions',
      metadata: {
        id: savedId,
        operationType,
        currencyCode,
        totalAmount,
        cashRegisterId: register.id,
      },
    });

    return this.txRepo.findOneOrFail({
      where: { id: savedId },
      relations: ['cashRegister', 'branch', 'user', 'movementType'],
    });
  }

  // --- Autorizaciones de T/C Preferencial (NetBank 2.2) ---
  async findFxAuthorizations(status?: string): Promise<FxAuthorization[]> {
    const qb = this.fxAuthRepo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.authorizedByUser', 'authorizedByUser')
      .orderBy('a.createdAt', 'DESC')
      .take(100);

    if (status) qb.andWhere('a.status = :status', { status });
    return qb.getMany();
  }

  async createFxAuthorization(
    dto: CreateFxAuthorizationDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<FxAuthorization> {
    const recCurr = dto.receivedCurrency.trim().toUpperCase();
    const delCurr = dto.deliveredCurrency.trim().toUpperCase();
    if (recCurr === delCurr) {
      throw new BadRequestException('La moneda recibida y la moneda a entregar deben ser diferentes.');
    }

    const deliveredAmount = this.computeFxDelivered(
      recCurr,
      delCurr,
      dto.receivedAmount,
      dto.preferredRate,
    );
    const today = new Date().toISOString().slice(0, 10);
    const authCode = await this.generateNextNumber(
      this.dataSource.manager,
      'FXA',
      today,
      'fx_authorizations',
      'auth_code',
    );

    const entity = this.fxAuthRepo.create({
      authCode,
      clientName: dto.clientName.trim(),
      clientDoc: dto.clientDoc?.trim() || null,
      receivedCurrency: recCurr,
      receivedAmount: round2(dto.receivedAmount),
      deliveredCurrency: delCurr,
      deliveredAmount,
      preferredRate: dto.preferredRate,
      officialRate: dto.officialRate,
      concept: dto.concept?.trim() || null,
      authorizedByUserId: currentUserId,
      status: 'APPROVED',
      createdBy: currentUserEmail || currentUserId,
    });

    const saved = await this.fxAuthRepo.save(entity);
    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'fx_authorizations',
      metadata: { id: saved.id, authCode: saved.authCode, preferredRate: saved.preferredRate },
    });

    return this.fxAuthRepo.findOneOrFail({
      where: { id: saved.id },
      relations: ['authorizedByUser'],
    });
  }

  // --- Compra / Venta de Divisas (NetBank 3.1) ---
  async executeFxExchange(
    dto: CreateFxExchangeDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashTransaction> {
    const register = await this.assertOpenRegister(dto.cashRegisterId);
    const recCurr = dto.receivedCurrency.trim().toUpperCase();
    const delCurr = dto.deliveredCurrency.trim().toUpperCase();
    if (recCurr === delCurr) {
      throw new BadRequestException('La moneda recibida y la moneda a entregar deben ser diferentes.');
    }

    let rate = dto.exchangeRate;
    let officialRate = dto.officialRate ?? dto.exchangeRate;
    let fxAuth: FxAuthorization | null = null;

    if (dto.fxAuthorizationId) {
      fxAuth = await this.fxAuthRepo.findOne({ where: { id: dto.fxAuthorizationId } });
      if (!fxAuth || fxAuth.status !== 'APPROVED') {
        throw new BadRequestException('La autorización de T/C preferencial no existe o ya fue utilizada.');
      }
      if (fxAuth.receivedCurrency !== recCurr || fxAuth.deliveredCurrency !== delCurr) {
        throw new BadRequestException('Las monedas no coinciden con la autorización preferencial.');
      }
      rate = Number(fxAuth.preferredRate);
      officialRate = Number(fxAuth.officialRate);
    }

    const receivedAmount = round2(dto.receivedAmount);
    const deliveredAmount = this.computeFxDelivered(recCurr, delCurr, receivedAmount, rate);
    const officialDelivered = this.computeFxDelivered(recCurr, delCurr, receivedAmount, officialRate);
    const fxDiffBob =
      delCurr === 'BOB'
        ? round2(officialDelivered - deliveredAmount)
        : round2((deliveredAmount - officialDelivered) * officialRate);

    await this.assertUserLimit(currentUserId, recCurr, receivedAmount);

    const today = new Date().toISOString().slice(0, 10);
    const actor = currentUserEmail || currentUserId;

    const savedId = await this.dataSource.transaction(async (manager) => {
      // Recibe moneda recibida (+) y entrega moneda entregada (-)
      await this.adjustRegisterBalance(manager, register.id, recCurr, receivedAmount, actor);
      await this.adjustRegisterBalance(manager, register.id, delCurr, -deliveredAmount, actor);

      const txNumber = await this.generateNextNumber(manager, 'FXC', today, 'cash_transactions', 'transaction_number');
      const tx = manager.create(CashTransaction, {
        transactionNumber: txNumber,
        transactionDate: today,
        cashRegisterId: register.id,
        branchId: register.branchId,
        userId: currentUserId,
        operationType: 'FX_EXCHANGE',
        currencyCode: recCurr,
        amount: receivedAmount,
        itfAmount: 0,
        totalAmount: receivedAmount,
        exchangeRate: rate,
        fxCounterCurrency: delCurr,
        fxCounterAmount: deliveredAmount,
        fxDiffBob,
        fxAuthorizationId: fxAuth?.id ?? null,
        counterpartyName: dto.counterpartyName.trim(),
        counterpartyDoc: dto.counterpartyDoc?.trim() || null,
        counterpartyNit: dto.counterpartyNit?.trim() || null,
        referenceDoc: dto.referenceDoc?.trim() || null,
        gloss: dto.gloss.trim(),
        status: 'POSTED',
        createdBy: actor,
      });
      const created = await manager.save(tx);

      if (fxAuth) {
        fxAuth.status = 'USED';
        fxAuth.usedAt = new Date();
        fxAuth.usedTransactionId = created.id;
        fxAuth.updatedBy = actor;
        await manager.save(fxAuth);
      }

      return created.id;
    });

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'cash_fx_exchange',
      metadata: {
        id: savedId,
        receivedCurrency: recCurr,
        receivedAmount,
        deliveredCurrency: delCurr,
        deliveredAmount,
        rate,
      },
    });

    return this.txRepo.findOneOrFail({
      where: { id: savedId },
      relations: ['cashRegister', 'branch', 'user'],
    });
  }

  // --- Traspasos entre Cajas / Bóveda (2 Pasos: Envío -> Aceptación/Rechazo) ---
  async findTransfers(status?: string): Promise<CashTransfer[]> {
    const qb = this.transferRepo
      .createQueryBuilder('tr')
      .leftJoinAndSelect('tr.fromRegister', 'fromRegister')
      .leftJoinAndSelect('tr.toRegister', 'toRegister')
      .leftJoinAndSelect('tr.branch', 'branch')
      .leftJoinAndSelect('tr.requestedByUser', 'requestedByUser')
      .leftJoinAndSelect('tr.resolvedByUser', 'resolvedByUser')
      .orderBy('tr.createdAt', 'DESC')
      .take(150);

    if (status) qb.andWhere('tr.status = :status', { status });
    return qb.getMany();
  }

  async initiateTransfer(
    dto: CreateCashTransferDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashTransfer> {
    if (dto.fromRegisterId === dto.toRegisterId) {
      throw new BadRequestException('La caja origen y la caja destino no pueden ser la misma.');
    }

    const fromReg = await this.assertOpenRegister(dto.fromRegisterId);
    const toReg = await this.assertOpenRegister(dto.toRegisterId);

    if (fromReg.branchId !== toReg.branchId) {
      throw new BadRequestException(
        'Los traspasos de efectivo solo están permitidos entre cajas/bóveda de la misma agencia.',
      );
    }

    const currencyCode = dto.currencyCode.trim().toUpperCase();
    const amount = round2(dto.amount);
    const today = new Date().toISOString().slice(0, 10);
    const actor = currentUserEmail || currentUserId;

    const savedId = await this.dataSource.transaction(async (manager) => {
      // Descuenta inmediatamente de la caja origen
      await this.adjustRegisterBalance(manager, fromReg.id, currencyCode, -amount, actor);

      const txNumber = await this.generateNextNumber(manager, 'TRO', today, 'cash_transactions', 'transaction_number');
      const outTx = await manager.save(
        manager.create(CashTransaction, {
          transactionNumber: txNumber,
          transactionDate: today,
          cashRegisterId: fromReg.id,
          branchId: fromReg.branchId,
          userId: currentUserId,
          operationType: 'TRANSFER_OUT',
          currencyCode,
          amount,
          itfAmount: 0,
          totalAmount: amount,
          exchangeRate: dto.exchangeRate ?? 1,
          counterpartyName: `${toReg.code} - ${toReg.name}`,
          referenceDoc: dto.referenceDoc?.trim() || null,
          gloss: dto.gloss.trim(),
          status: 'POSTED',
          createdBy: actor,
        }),
      );

      const trfNumber = await this.generateNextNumber(manager, 'TRF', today, 'cash_transfers', 'transfer_number');
      const transfer = await manager.save(
        manager.create(CashTransfer, {
          transferNumber: trfNumber,
          transferDate: today,
          fromRegisterId: fromReg.id,
          toRegisterId: toReg.id,
          branchId: fromReg.branchId,
          currencyCode,
          amount,
          exchangeRate: dto.exchangeRate ?? 1,
          referenceDoc: dto.referenceDoc?.trim() || null,
          gloss: dto.gloss.trim(),
          status: 'PENDING',
          requestedByUserId: currentUserId,
          outTransactionId: outTx.id,
          createdBy: actor,
        }),
      );

      return transfer.id;
    });

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'cash_transfers',
      metadata: { id: savedId, fromRegisterId: fromReg.id, toRegisterId: toReg.id, currencyCode, amount },
    });

    return this.transferRepo.findOneOrFail({
      where: { id: savedId },
      relations: ['fromRegister', 'toRegister', 'branch', 'requestedByUser'],
    });
  }

  async acceptTransfer(
    id: string,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashTransfer> {
    const transfer = await this.transferRepo.findOne({
      where: { id },
      relations: ['fromRegister', 'toRegister'],
    });
    if (!transfer) throw new NotFoundException(`Traspaso "${id}" no encontrado.`);
    if (transfer.status !== 'PENDING') {
      throw new BadRequestException(`El traspaso ya fue procesado (estado: ${transfer.status}).`);
    }

    await this.assertOpenRegister(transfer.toRegisterId);

    const today = new Date().toISOString().slice(0, 10);
    const actor = currentUserEmail || currentUserId;
    const amount = round2(Number(transfer.amount));

    await this.dataSource.transaction(async (manager) => {
      await this.adjustRegisterBalance(manager, transfer.toRegisterId, transfer.currencyCode, amount, actor);

      const txNumber = await this.generateNextNumber(manager, 'TRI', today, 'cash_transactions', 'transaction_number');
      const inTx = await manager.save(
        manager.create(CashTransaction, {
          transactionNumber: txNumber,
          transactionDate: today,
          cashRegisterId: transfer.toRegisterId,
          branchId: transfer.branchId,
          userId: currentUserId,
          operationType: 'TRANSFER_IN',
          currencyCode: transfer.currencyCode,
          amount,
          itfAmount: 0,
          totalAmount: amount,
          exchangeRate: Number(transfer.exchangeRate),
          counterpartyName: transfer.fromRegister
            ? `${transfer.fromRegister.code} - ${transfer.fromRegister.name}`
            : transfer.fromRegisterId,
          referenceDoc: transfer.transferNumber,
          gloss: `Recepción de traspaso ${transfer.transferNumber}: ${transfer.gloss}`,
          status: 'POSTED',
          createdBy: actor,
        }),
      );

      transfer.status = 'ACCEPTED';
      transfer.resolvedByUserId = currentUserId;
      transfer.resolvedAt = new Date();
      transfer.inTransactionId = inTx.id;
      transfer.updatedBy = actor;
      await manager.save(transfer);
    });

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'cash_transfers_accept',
      metadata: { id: transfer.id, transferNumber: transfer.transferNumber },
    });

    return this.transferRepo.findOneOrFail({
      where: { id },
      relations: ['fromRegister', 'toRegister', 'branch', 'requestedByUser', 'resolvedByUser'],
    });
  }

  async rejectTransfer(
    id: string,
    dto: RejectCashTransferDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashTransfer> {
    const transfer = await this.transferRepo.findOne({ where: { id } });
    if (!transfer) throw new NotFoundException(`Traspaso "${id}" no encontrado.`);
    if (transfer.status !== 'PENDING') {
      throw new BadRequestException(`El traspaso ya fue procesado (estado: ${transfer.status}).`);
    }

    const actor = currentUserEmail || currentUserId;
    const amount = round2(Number(transfer.amount));

    await this.dataSource.transaction(async (manager) => {
      // Devuelve el efectivo a la caja origen
      await this.adjustRegisterBalance(manager, transfer.fromRegisterId, transfer.currencyCode, amount, actor);

      if (transfer.outTransactionId) {
        const outTx = await manager.findOne(CashTransaction, { where: { id: transfer.outTransactionId } });
        if (outTx) {
          outTx.status = 'REVERSED';
          outTx.reversedAt = new Date();
          outTx.reversedBy = actor;
          outTx.reversalReason = `Traspaso rechazado: ${dto.reason.trim()}`;
          outTx.updatedBy = actor;
          await manager.save(outTx);
        }
      }

      transfer.status = 'REJECTED';
      transfer.resolvedByUserId = currentUserId;
      transfer.resolvedAt = new Date();
      transfer.rejectionReason = dto.reason.trim();
      transfer.updatedBy = actor;
      await manager.save(transfer);
    });

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'cash_transfers_reject',
      metadata: { id: transfer.id, transferNumber: transfer.transferNumber, reason: dto.reason },
    });

    return this.transferRepo.findOneOrFail({
      where: { id },
      relations: ['fromRegister', 'toRegister', 'branch', 'requestedByUser', 'resolvedByUser'],
    });
  }

  // --- Reversión Inmutable de Transacción (requiere cajas:authorize) ---
  async reverseTransaction(
    id: string,
    dto: ReverseCashTransactionDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashTransaction> {
    const tx = await this.txRepo.findOne({ where: { id } });
    if (!tx) throw new NotFoundException(`Transacción "${id}" no encontrada.`);
    if (tx.status === 'REVERSED') {
      throw new BadRequestException('Esta transacción ya se encuentra revertida.');
    }
    if (tx.postedVoucherId) {
      throw new BadRequestException(
        'No se puede revertir una transacción que ya fue posteada a Contabilidad.',
      );
    }
    if (tx.operationType === 'TRANSFER_OUT' || tx.operationType === 'TRANSFER_IN') {
      throw new BadRequestException(
        'Los traspasos se gestionan mediante Aceptación o Rechazo en la pestaña de Traspasos.',
      );
    }

    const actor = currentUserEmail || currentUserId;

    await this.dataSource.transaction(async (manager) => {
      if (tx.operationType === 'INCOME' || tx.operationType === 'INCOME_INVOICE') {
        await this.adjustRegisterBalance(
          manager,
          tx.cashRegisterId,
          tx.currencyCode,
          -Number(tx.totalAmount),
          actor,
        );
      } else if (tx.operationType === 'EXPENSE') {
        await this.adjustRegisterBalance(
          manager,
          tx.cashRegisterId,
          tx.currencyCode,
          Number(tx.totalAmount),
          actor,
        );
      } else if (tx.operationType === 'FX_EXCHANGE') {
        // Invertir compra/venta de divisas
        await this.adjustRegisterBalance(
          manager,
          tx.cashRegisterId,
          tx.currencyCode,
          -Number(tx.amount),
          actor,
        );
        if (tx.fxCounterCurrency && tx.fxCounterAmount) {
          await this.adjustRegisterBalance(
            manager,
            tx.cashRegisterId,
            tx.fxCounterCurrency,
            Number(tx.fxCounterAmount),
            actor,
          );
        }
      }

      tx.status = 'REVERSED';
      tx.reversedAt = new Date();
      tx.reversedBy = actor;
      tx.reversalReason = dto.reason.trim();
      tx.updatedBy = actor;
      await manager.save(tx);
    });

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'cash_transactions_reverse',
      metadata: { id: tx.id, transactionNumber: tx.transactionNumber, reason: dto.reason },
    });

    return this.txRepo.findOneOrFail({
      where: { id },
      relations: ['cashRegister', 'branch', 'user', 'movementType'],
    });
  }

  // --- Helpers ---
  private async assertOpenRegister(registerId: string): Promise<CashRegister> {
    const register = await this.registerRepo.findOne({ where: { id: registerId } });
    if (!register || !register.isActive) {
      throw new BadRequestException('La caja seleccionada no existe o está inactiva.');
    }
    if (register.status !== 'OPEN') {
      throw new BadRequestException(
        `La caja "${register.code}" no está abierta (estado actual: ${register.status}). Aperture la caja primero.`,
      );
    }
    return register;
  }

  private async assertUserLimit(
    userId: string,
    currencyCode: string,
    amount: number,
  ): Promise<void> {
    const limit = await this.userLimitRepo.findOne({
      where: { userId, currencyCode, isActive: true },
    });
    if (!limit) return;

    const min = Number(limit.minAmount);
    const max = Number(limit.maxAmount);
    if (amount < min) {
      throw new BadRequestException(
        `El monto (${amount} ${currencyCode}) es inferior al límite mínimo asignado al cajero (${min} ${currencyCode}).`,
      );
    }
    if (max > 0 && amount > max) {
      throw new BadRequestException(
        `El monto (${amount} ${currencyCode}) excede el límite máximo asignado al cajero (${max} ${currencyCode}).`,
      );
    }
  }

  private async adjustRegisterBalance(
    manager: EntityManager,
    cashRegisterId: string,
    currencyCode: string,
    delta: number,
    actor: string,
  ): Promise<CashRegisterBalance> {
    let balance = await manager.findOne(CashRegisterBalance, {
      where: { cashRegisterId, currencyCode },
      lock: { mode: 'pessimistic_write' },
    });

    if (!balance) {
      balance = manager.create(CashRegisterBalance, {
        cashRegisterId,
        currencyCode,
        openingBalance: 0,
        currentBalance: 0,
        createdBy: actor,
      });
    }

    const nextBalance = round2(Number(balance.currentBalance) + delta);
    if (nextBalance < 0) {
      throw new BadRequestException(
        `Saldo insuficiente en caja para la moneda ${currencyCode}. Disponible: ${Number(balance.currentBalance).toFixed(2)}, requerido: ${Math.abs(delta).toFixed(2)}.`,
      );
    }

    balance.currentBalance = nextBalance;
    balance.lastMovementAt = new Date();
    balance.updatedBy = actor;
    return manager.save(balance);
  }

  private computeFxDelivered(
    receivedCurrency: string,
    deliveredCurrency: string,
    receivedAmount: number,
    rate: number,
  ): number {
    if (receivedCurrency === 'USD' && deliveredCurrency === 'BOB') {
      return round2(receivedAmount * rate);
    }
    if (receivedCurrency === 'BOB' && deliveredCurrency === 'USD') {
      return round2(receivedAmount / rate);
    }
    return round2(receivedAmount * rate);
  }

  private async generateNextNumber(
    manager: EntityManager,
    prefix: string,
    dateStr: string,
    table: string,
    column: string,
  ): Promise<string> {
    const compactDate = dateStr.replace(/-/g, '');
    const pattern = `${prefix}-${compactDate}-%`;
    const rows = await manager.query(
      `SELECT COUNT(*)::int AS cnt FROM "cajas"."${table}" WHERE "${column}" LIKE $1`,
      [pattern],
    );
    const seq = ((rows[0]?.cnt as number) || 0) + 1;
    return `${prefix}-${compactDate}-${String(seq).padStart(5, '0')}`;
  }
}
