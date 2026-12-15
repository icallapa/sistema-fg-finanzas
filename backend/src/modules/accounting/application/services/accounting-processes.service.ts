import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { RevaluationRange } from '../../domain/entities/revaluation-range.entity';
import { Account } from '../../domain/entities/account.entity';
import { FiscalYear } from '../../domain/entities/fiscal-year.entity';
import { AccountingPeriod } from '../../domain/entities/accounting-period.entity';
import { AccountingVoucher } from '../../domain/entities/accounting-voucher.entity';
import { AccountingVoucherLine } from '../../domain/entities/accounting-voucher-line.entity';
import {
  CreateRevaluationRangeDto,
  RunFiscalYearClosingDto,
  RunRevaluationDto,
  UpdateRevaluationRangeDto,
} from '../dtos/processes.dto';
import { CreateVoucherLineDto } from '../dtos/voucher.dto';
import { VouchersService } from './vouchers.service';
import { AuditService } from '../../../administration/audit/services/audit.service';
import { AuditAction } from '../../../administration/audit/entities/audit-log.entity';

export interface RevaluationResult {
  voucher: AccountingVoucher;
  adjustedAccountsCount: number;
  totalAdjustmentBob: number;
}

export interface FiscalYearClosingResult {
  voucher: AccountingVoucher;
  fiscalYearId: string;
  fiscalYearName: string;
  closedPeriodsCount: number;
  totalIncomeBob: number;
  totalExpenseBob: number;
  netResultBob: number;
  legalReserveBob: number;
}

interface AccountBalanceRaw {
  accountId: string;
  code: string;
  name: string;
  accountGroup: string;
  debitBob: string;
  creditBob: string;
  debitUsd: string;
  creditUsd: string;
}

const round2 = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

@Injectable()
export class AccountingProcessesService {
  constructor(
    @InjectRepository(RevaluationRange)
    private readonly rangeRepository: Repository<RevaluationRange>,
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
    @InjectRepository(FiscalYear)
    private readonly fiscalYearRepository: Repository<FiscalYear>,
    @InjectRepository(AccountingPeriod)
    private readonly periodRepository: Repository<AccountingPeriod>,
    @InjectRepository(AccountingVoucherLine)
    private readonly lineRepository: Repository<AccountingVoucherLine>,
    private readonly vouchersService: VouchersService,
    private readonly auditService: AuditService,
    private readonly dataSource: DataSource,
  ) {}

  async findAllRanges(): Promise<RevaluationRange[]> {
    return this.rangeRepository.find({
      relations: ['counterpartAccount'],
      order: { code: 'ASC' },
    });
  }

  async createRange(
    dto: CreateRevaluationRangeDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<RevaluationRange> {
    const code = dto.code.trim().toUpperCase();
    const fromCode = dto.accountCodeFrom.trim();
    const toCode = dto.accountCodeTo.trim();

    if (fromCode > toCode) {
      throw new BadRequestException(
        'La cuenta inicial del rango no puede ser mayor que la cuenta final.',
      );
    }

    const existing = await this.rangeRepository.findOne({ where: { code } });
    if (existing) {
      throw new ConflictException(`Ya existe un rango de revalúo con el código "${code}".`);
    }

    await this.assertMovementAccount(dto.counterpartAccountId, 'cuenta de contrapartida');

    const entity = this.rangeRepository.create({
      code,
      description: dto.description.trim(),
      accountCodeFrom: fromCode,
      accountCodeTo: toCode,
      revaluationType: dto.revaluationType,
      counterpartAccountId: dto.counterpartAccountId,
      isActive: dto.isActive ?? true,
      createdBy: currentUserEmail || currentUserId,
    });

    const saved = await this.rangeRepository.save(entity);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'revaluation_ranges',
      metadata: { id: saved.id, code: saved.code, revaluationType: saved.revaluationType },
    });

    return this.rangeRepository.findOneOrFail({
      where: { id: saved.id },
      relations: ['counterpartAccount'],
    });
  }

  async updateRange(
    id: string,
    dto: UpdateRevaluationRangeDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<RevaluationRange> {
    const entity = await this.rangeRepository.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Rango de revalúo "${id}" no encontrado.`);
    }

    const nextFrom = dto.accountCodeFrom?.trim() ?? entity.accountCodeFrom;
    const nextTo = dto.accountCodeTo?.trim() ?? entity.accountCodeTo;
    if (nextFrom > nextTo) {
      throw new BadRequestException(
        'La cuenta inicial del rango no puede ser mayor que la cuenta final.',
      );
    }

    if (dto.code && dto.code.trim().toUpperCase() !== entity.code) {
      const nextCode = dto.code.trim().toUpperCase();
      const dup = await this.rangeRepository.findOne({ where: { code: nextCode } });
      if (dup) {
        throw new ConflictException(`Ya existe un rango de revalúo con el código "${nextCode}".`);
      }
      entity.code = nextCode;
    }

    if (dto.counterpartAccountId) {
      await this.assertMovementAccount(dto.counterpartAccountId, 'cuenta de contrapartida');
      entity.counterpartAccountId = dto.counterpartAccountId;
    }

    if (dto.description !== undefined) entity.description = dto.description.trim();
    entity.accountCodeFrom = nextFrom;
    entity.accountCodeTo = nextTo;
    if (dto.revaluationType !== undefined) entity.revaluationType = dto.revaluationType;
    if (dto.isActive !== undefined) entity.isActive = dto.isActive;
    entity.updatedBy = currentUserEmail || currentUserId;

    await this.rangeRepository.save(entity);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'revaluation_ranges',
      metadata: { id: entity.id, code: entity.code },
    });

    return this.rangeRepository.findOneOrFail({
      where: { id: entity.id },
      relations: ['counterpartAccount'],
    });
  }

  async removeRange(
    id: string,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<{ deleted: boolean }> {
    const entity = await this.rangeRepository.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Rango de revalúo "${id}" no encontrado.`);
    }

    entity.deletedBy = currentUserEmail || currentUserId;
    await this.rangeRepository.save(entity);
    await this.rangeRepository.softDelete(id);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.DELETE,
      resource: 'revaluation_ranges',
      metadata: { id: entity.id, code: entity.code },
    });

    return { deleted: true };
  }

  async runRevaluation(
    dto: RunRevaluationDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<RevaluationResult> {
    const whereClause: { isActive: boolean; revaluationType?: 'USD' | 'UFV' | 'AITB' } = {
      isActive: true,
    };
    if (dto.revaluationType) {
      whereClause.revaluationType = dto.revaluationType;
    }

    const ranges = await this.rangeRepository.find({
      where: whereClause,
      order: { code: 'ASC' },
    });

    if (ranges.length === 0) {
      throw new BadRequestException(
        'No existen rangos de revalúo activos configurados para ejecutar el proceso.',
      );
    }

    const qb = this.lineRepository
      .createQueryBuilder('l')
      .innerJoin('l.voucher', 'v')
      .innerJoin('l.account', 'a')
      .select('a.id', 'accountId')
      .addSelect('a.code', 'code')
      .addSelect('a.name', 'name')
      .addSelect('a.accountGroup', 'accountGroup')
      .addSelect('COALESCE(SUM(l.debitBob), 0)', 'debitBob')
      .addSelect('COALESCE(SUM(l.creditBob), 0)', 'creditBob')
      .addSelect('COALESCE(SUM(l.debitUsd), 0)', 'debitUsd')
      .addSelect('COALESCE(SUM(l.creditUsd), 0)', 'creditUsd')
      .where('v.status = :status', { status: 'POSTED' })
      .andWhere('v.accountingDate <= :revaluationDate', { revaluationDate: dto.revaluationDate })
      .andWhere('a.accountType = :accountType', { accountType: 'MOVEMENT' })
      .andWhere('a.isActive = true')
      .andWhere('a.isRevaluable = true')
      .groupBy('a.id')
      .addGroupBy('a.code')
      .addGroupBy('a.name')
      .addGroupBy('a.accountGroup')
      .orderBy('a.code', 'ASC');

    if (dto.branchId) {
      qb.andWhere('v.branchId = :branchId', { branchId: dto.branchId });
    }

    const balances = await qb.getRawMany<AccountBalanceRaw>();
    const voucherLines: CreateVoucherLineDto[] = [];
    const counterpartNet = new Map<string, number>();
    const processedAccountIds = new Set<string>();
    let adjustedAccountsCount = 0;
    let totalAdjustmentBob = 0;

    for (const range of ranges) {
      for (const row of balances) {
        if (processedAccountIds.has(row.accountId)) continue;
        if (row.code < range.accountCodeFrom || row.code > range.accountCodeTo) continue;

        const netBob = round2(Number(row.debitBob) - Number(row.creditBob));
        const netUsd = round2(Number(row.debitUsd) - Number(row.creditUsd));
        const targetBob = round2(netUsd * dto.newExchangeRate);
        const diffBob = round2(targetBob - netBob);

        if (Math.abs(diffBob) < 0.01) continue;

        processedAccountIds.add(row.accountId);
        adjustedAccountsCount += 1;
        totalAdjustmentBob = round2(totalAdjustmentBob + Math.abs(diffBob));

        const lineGloss = `Revalúo ${range.revaluationType} (${range.code}) - ${row.code} ${row.name} a T/C ${dto.newExchangeRate}`;
        if (diffBob > 0) {
          voucherLines.push({
            accountId: row.accountId,
            gloss: lineGloss,
            reference: range.code,
            debitBob: diffBob,
            creditBob: 0,
          });
        } else {
          voucherLines.push({
            accountId: row.accountId,
            gloss: lineGloss,
            reference: range.code,
            debitBob: 0,
            creditBob: Math.abs(diffBob),
          });
        }

        const prevCounterpart = counterpartNet.get(range.counterpartAccountId) ?? 0;
        counterpartNet.set(range.counterpartAccountId, round2(prevCounterpart - diffBob));
      }
    }

    for (const [counterpartAccountId, netAmount] of counterpartNet.entries()) {
      if (Math.abs(netAmount) < 0.01) continue;
      if (netAmount > 0) {
        voucherLines.push({
          accountId: counterpartAccountId,
          gloss: `Contrapartida revalúo al ${dto.revaluationDate} (T/C ${dto.newExchangeRate})`,
          debitBob: netAmount,
          creditBob: 0,
        });
      } else {
        voucherLines.push({
          accountId: counterpartAccountId,
          gloss: `Contrapartida revalúo al ${dto.revaluationDate} (T/C ${dto.newExchangeRate})`,
          debitBob: 0,
          creditBob: Math.abs(netAmount),
        });
      }
    }

    if (voucherLines.length < 2) {
      throw new BadRequestException(
        'No existen saldos con diferencia de cambio/revalúo en las cuentas revaluables de los rangos configurados hasta la fecha indicada.',
      );
    }

    const gloss =
      dto.gloss?.trim() ||
      `Revalúo contable (${dto.revaluationType || 'GENERAL'}) al ${dto.revaluationDate} - T/C ${dto.newExchangeRate}`;

    const voucher = await this.vouchersService.create(
      {
        voucherTypeId: dto.voucherTypeId,
        branchId: dto.branchId || null,
        accountingDate: dto.revaluationDate,
        currencyCode: 'BOB',
        exchangeRate: dto.newExchangeRate,
        referenceDocument: `REV-${dto.revaluationDate}`,
        gloss,
        postImmediately: true,
        lines: voucherLines,
      },
      currentUserId,
      currentUserEmail,
      'REVALUO',
    );

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'accounting_revaluation',
      metadata: {
        voucherId: voucher.id,
        voucherNumber: voucher.voucherNumber,
        revaluationDate: dto.revaluationDate,
        newExchangeRate: dto.newExchangeRate,
        adjustedAccountsCount,
        totalAdjustmentBob,
      },
    });

    return {
      voucher,
      adjustedAccountsCount,
      totalAdjustmentBob,
    };
  }

  async runFiscalYearClosing(
    dto: RunFiscalYearClosingDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<FiscalYearClosingResult> {
    const fiscalYear = await this.fiscalYearRepository.findOne({
      where: { id: dto.fiscalYearId },
      relations: ['periods'],
    });
    if (!fiscalYear) {
      throw new NotFoundException(`Gestión contable "${dto.fiscalYearId}" no encontrada.`);
    }
    if (fiscalYear.status !== 'OPEN') {
      throw new BadRequestException(
        `La gestión "${fiscalYear.name}" ya se encuentra en estado ${fiscalYear.status}.`,
      );
    }

    const legalReservePercent = dto.legalReservePercent ?? 0;
    if (legalReservePercent > 0 && !dto.legalReserveAccountId) {
      throw new BadRequestException(
        'Debe seleccionar la cuenta de Reserva Legal cuando el porcentaje es mayor a 0%.',
      );
    }

    await this.assertMovementAccount(dto.profitAccountId, 'cuenta de Utilidad');
    await this.assertMovementAccount(dto.lossAccountId, 'cuenta de Pérdida');
    if (dto.legalReserveAccountId) {
      await this.assertMovementAccount(dto.legalReserveAccountId, 'cuenta de Reserva Legal');
    }

    const closingDate = dto.closingDate || fiscalYear.endDate;
    if (closingDate < fiscalYear.startDate || closingDate > fiscalYear.endDate) {
      throw new BadRequestException(
        `La fecha de cierre (${closingDate}) debe estar dentro de la gestión (${fiscalYear.startDate} a ${fiscalYear.endDate}).`,
      );
    }

    const qb = this.lineRepository
      .createQueryBuilder('l')
      .innerJoin('l.voucher', 'v')
      .innerJoin('l.account', 'a')
      .select('a.id', 'accountId')
      .addSelect('a.code', 'code')
      .addSelect('a.name', 'name')
      .addSelect('a.accountGroup', 'accountGroup')
      .addSelect('COALESCE(SUM(l.debitBob), 0)', 'debitBob')
      .addSelect('COALESCE(SUM(l.creditBob), 0)', 'creditBob')
      .addSelect('COALESCE(SUM(l.debitUsd), 0)', 'debitUsd')
      .addSelect('COALESCE(SUM(l.creditUsd), 0)', 'creditUsd')
      .where('v.status = :status', { status: 'POSTED' })
      .andWhere('v.accountingDate >= :startDate', { startDate: fiscalYear.startDate })
      .andWhere('v.accountingDate <= :closingDate', { closingDate })
      .andWhere('a.accountType = :accountType', { accountType: 'MOVEMENT' })
      .andWhere('a.accountGroup IN (:...groups)', { groups: ['INCOME', 'EXPENSE'] })
      .groupBy('a.id')
      .addGroupBy('a.code')
      .addGroupBy('a.name')
      .addGroupBy('a.accountGroup')
      .orderBy('a.code', 'ASC');

    if (dto.branchId) {
      qb.andWhere('v.branchId = :branchId', { branchId: dto.branchId });
    }

    const resultRows = await qb.getRawMany<AccountBalanceRaw>();
    const closingLines: CreateVoucherLineDto[] = [];
    let totalIncomeBob = 0;
    let totalExpenseBob = 0;
    let totalClosingDebitBob = 0;
    let totalClosingCreditBob = 0;

    for (const row of resultRows) {
      const netBob = round2(Number(row.debitBob) - Number(row.creditBob));
      if (Math.abs(netBob) < 0.01) continue;

      if (row.accountGroup === 'INCOME') {
        totalIncomeBob = round2(totalIncomeBob + (Number(row.creditBob) - Number(row.debitBob)));
      } else {
        totalExpenseBob = round2(totalExpenseBob + (Number(row.debitBob) - Number(row.creditBob)));
      }

      if (netBob > 0) {
        closingLines.push({
          accountId: row.accountId,
          gloss: `Cierre cuenta de resultado ${row.code} - ${row.name}`,
          reference: `CIE-${fiscalYear.year}`,
          debitBob: 0,
          creditBob: netBob,
        });
        totalClosingCreditBob = round2(totalClosingCreditBob + netBob);
      } else {
        const absVal = Math.abs(netBob);
        closingLines.push({
          accountId: row.accountId,
          gloss: `Cierre cuenta de resultado ${row.code} - ${row.name}`,
          reference: `CIE-${fiscalYear.year}`,
          debitBob: absVal,
          creditBob: 0,
        });
        totalClosingDebitBob = round2(totalClosingDebitBob + absVal);
      }
    }

    if (closingLines.length === 0) {
      throw new BadRequestException(
        `No existen movimientos contabilizados en cuentas de Ingresos o Gastos para la gestión "${fiscalYear.name}".`,
      );
    }

    const netResultBob = round2(totalClosingDebitBob - totalClosingCreditBob);
    let legalReserveBob = 0;

    if (netResultBob > 0) {
      legalReserveBob = round2(netResultBob * (legalReservePercent / 100));
      const netProfitBob = round2(netResultBob - legalReserveBob);

      if (legalReserveBob > 0 && dto.legalReserveAccountId) {
        closingLines.push({
          accountId: dto.legalReserveAccountId,
          gloss: `Reserva Legal (${legalReservePercent}%) - Cierre Gestión ${fiscalYear.year}`,
          reference: `CIE-${fiscalYear.year}`,
          debitBob: 0,
          creditBob: legalReserveBob,
        });
      }
      if (netProfitBob > 0) {
        closingLines.push({
          accountId: dto.profitAccountId,
          gloss: `Utilidad Neta de la Gestión ${fiscalYear.year}`,
          reference: `CIE-${fiscalYear.year}`,
          debitBob: 0,
          creditBob: netProfitBob,
        });
      }
    } else if (netResultBob < 0) {
      closingLines.push({
        accountId: dto.lossAccountId,
        gloss: `Pérdida Neta de la Gestión ${fiscalYear.year}`,
        reference: `CIE-${fiscalYear.year}`,
        debitBob: Math.abs(netResultBob),
        creditBob: 0,
      });
    }

    const gloss =
      dto.gloss?.trim() ||
      `Asiento de cierre de gestión anual ${fiscalYear.name} al ${closingDate}`;

    const voucher = await this.vouchersService.create(
      {
        voucherTypeId: dto.voucherTypeId,
        branchId: dto.branchId || null,
        accountingDate: closingDate,
        currencyCode: 'BOB',
        exchangeRate: dto.exchangeRate,
        referenceDocument: `CIE-${fiscalYear.year}`,
        gloss,
        postImmediately: true,
        lines: closingLines,
      },
      currentUserId,
      currentUserEmail,
      'CIERRE_GESTION',
      fiscalYear.id,
    );

    const closedPeriodsCount = await this.dataSource.transaction(async (manager) => {
      const now = new Date();
      const actor = currentUserEmail || currentUserId;
      const periods = await manager.find(AccountingPeriod, {
        where: { fiscalYearId: fiscalYear.id },
      });
      for (const period of periods) {
        if (period.status !== 'CLOSED') {
          period.status = 'CLOSED';
          period.closedAt = now;
          period.closedBy = actor;
          period.updatedBy = actor;
          await manager.save(period);
        }
      }
      fiscalYear.status = 'CLOSED';
      fiscalYear.isCurrent = false;
      fiscalYear.updatedBy = actor;
      await manager.save(fiscalYear);
      return periods.length;
    });

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'fiscal_year_closing',
      metadata: {
        fiscalYearId: fiscalYear.id,
        fiscalYearName: fiscalYear.name,
        voucherId: voucher.id,
        voucherNumber: voucher.voucherNumber,
        netResultBob,
        legalReserveBob,
        closedPeriodsCount,
      },
    });

    return {
      voucher,
      fiscalYearId: fiscalYear.id,
      fiscalYearName: fiscalYear.name,
      closedPeriodsCount,
      totalIncomeBob,
      totalExpenseBob,
      netResultBob,
      legalReserveBob,
    };
  }

  private async assertMovementAccount(accountId: string, label: string): Promise<Account> {
    const account = await this.accountRepository.findOne({
      where: { id: accountId, isActive: true },
    });
    if (!account) {
      throw new BadRequestException(`La ${label} seleccionada no existe o está inactiva.`);
    }
    if (account.accountType !== 'MOVEMENT') {
      throw new BadRequestException(
        `La ${label} "${account.code} - ${account.name}" debe ser una cuenta de MOVIMIENTO.`,
      );
    }
    return account;
  }
}
