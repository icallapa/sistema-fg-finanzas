import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as ExcelJS from 'exceljs';
import { CashTransaction } from '../../domain/entities/cash-transaction.entity';
import { CashRegister } from '../../domain/entities/cash-register.entity';
import { CashMovementType } from '../../domain/entities/cash-movement-type.entity';
import { CashCurrencyParam } from '../../domain/entities/cash-currency-param.entity';
import { CashReportQueryDto } from '../dtos/cash-orders-reports.dto';

export interface CashBalancesSummaryResponse {
  registers: Array<{
    id: string;
    code: string;
    name: string;
    registerType: string;
    branchName: string;
    status: string;
    balanceBob: number;
    balanceUsd: number;
  }>;
  institutionTotals: {
    totalBob: number;
    totalUsd: number;
    openRegistersCount: number;
    totalRegistersCount: number;
  };
}

@Injectable()
export class CashReportsService {
  constructor(
    @InjectRepository(CashTransaction)
    private readonly txRepo: Repository<CashTransaction>,
    @InjectRepository(CashRegister)
    private readonly registerRepo: Repository<CashRegister>,
    @InjectRepository(CashMovementType)
    private readonly movementTypeRepo: Repository<CashMovementType>,
    @InjectRepository(CashCurrencyParam)
    private readonly currencyParamRepo: Repository<CashCurrencyParam>,
  ) {}

  async getTransactionsReport(query: CashReportQueryDto): Promise<CashTransaction[]> {
    const qb = this.txRepo
      .createQueryBuilder('t')
      .leftJoinAndSelect('t.cashRegister', 'cashRegister')
      .leftJoinAndSelect('t.branch', 'branch')
      .leftJoinAndSelect('t.user', 'user')
      .leftJoinAndSelect('t.movementType', 'movementType')
      .orderBy('t.transactionDate', 'DESC')
      .addOrderBy('t.createdAt', 'DESC')
      .take(500);

    if (query.branchId) qb.andWhere('t.branchId = :branchId', { branchId: query.branchId });
    if (query.cashRegisterId) {
      qb.andWhere('t.cashRegisterId = :cashRegisterId', { cashRegisterId: query.cashRegisterId });
    }
    if (query.dateFrom) qb.andWhere('t.transactionDate >= :dateFrom', { dateFrom: query.dateFrom });
    if (query.dateTo) qb.andWhere('t.transactionDate <= :dateTo', { dateTo: query.dateTo });
    if (query.operationType) {
      qb.andWhere('t.operationType = :operationType', { operationType: query.operationType });
    }
    if (query.status) qb.andWhere('t.status = :status', { status: query.status });

    return qb.getMany();
  }

  async getReversalsReport(query: CashReportQueryDto): Promise<CashTransaction[]> {
    return this.getTransactionsReport({ ...query, status: 'REVERSED' });
  }

  async getBalancesSummary(branchId?: string): Promise<CashBalancesSummaryResponse> {
    const qb = this.registerRepo
      .createQueryBuilder('r')
      .leftJoinAndSelect('r.branch', 'branch')
      .leftJoinAndSelect('r.balances', 'balances')
      .where('r.isActive = true')
      .orderBy('branch.name', 'ASC')
      .addOrderBy('r.code', 'ASC');

    if (branchId) qb.andWhere('r.branchId = :branchId', { branchId });

    const regs = await qb.getMany();
    let totalBob = 0;
    let totalUsd = 0;
    let openRegistersCount = 0;

    const registers = regs.map((r) => {
      const bob = Number(r.balances?.find((b) => b.currencyCode === 'BOB')?.currentBalance ?? 0);
      const usd = Number(r.balances?.find((b) => b.currencyCode === 'USD')?.currentBalance ?? 0);
      totalBob += bob;
      totalUsd += usd;
      if (r.status === 'OPEN') openRegistersCount += 1;

      return {
        id: r.id,
        code: r.code,
        name: r.name,
        registerType: r.registerType,
        branchName: r.branch ? `${r.branch.code} - ${r.branch.name}` : r.branchId,
        status: r.status,
        balanceBob: Math.round(bob * 100) / 100,
        balanceUsd: Math.round(usd * 100) / 100,
      };
    });

    return {
      registers,
      institutionTotals: {
        totalBob: Math.round(totalBob * 100) / 100,
        totalUsd: Math.round(totalUsd * 100) / 100,
        openRegistersCount,
        totalRegistersCount: registers.length,
      },
    };
  }

  async exportExcel(
    reportType: 'transactions' | 'reversals' | 'balances' | 'parameters',
    query: CashReportQueryDto,
  ): Promise<ExcelJS.Workbook> {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Sistema FG Finanzas - Módulo Cajas';
    workbook.created = new Date();

    if (reportType === 'transactions' || reportType === 'reversals') {
      const rows =
        reportType === 'reversals'
          ? await this.getReversalsReport(query)
          : await this.getTransactionsReport(query);
      const sheet = workbook.addWorksheet(
        reportType === 'reversals' ? 'Reversiones' : 'Transacciones',
      );
      sheet.columns = [
        { header: 'Nro. Transacción', key: 'num', width: 22 },
        { header: 'Fecha', key: 'date', width: 14 },
        { header: 'Agencia', key: 'branch', width: 24 },
        { header: 'Caja', key: 'register', width: 18 },
        { header: 'Operación', key: 'op', width: 18 },
        { header: 'Moneda', key: 'curr', width: 10 },
        { header: 'Total', key: 'total', width: 16 },
        { header: 'Contraparte', key: 'cp', width: 26 },
        { header: 'Glosa', key: 'gloss', width: 38 },
        { header: 'Estado', key: 'status', width: 14 },
        { header: 'Motivo Reversión', key: 'reason', width: 32 },
      ];
      sheet.getRow(1).font = { bold: true };
      for (const tx of rows) {
        sheet.addRow({
          num: tx.transactionNumber,
          date: tx.transactionDate,
          branch: tx.branch?.name || '',
          register: tx.cashRegister?.code || '',
          op: tx.operationType,
          curr: tx.currencyCode,
          total: Number(tx.totalAmount),
          cp: tx.counterpartyName || '',
          gloss: tx.gloss,
          status: tx.status,
          reason: tx.reversalReason || '',
        });
      }
      return workbook;
    }

    if (reportType === 'balances') {
      const data = await this.getBalancesSummary(query.branchId);
      const sheet = workbook.addWorksheet('Saldos Cajas');
      sheet.columns = [
        { header: 'Código', key: 'code', width: 16 },
        { header: 'Caja / Bóveda', key: 'name', width: 30 },
        { header: 'Tipo', key: 'type', width: 14 },
        { header: 'Agencia', key: 'branch', width: 28 },
        { header: 'Estado', key: 'status', width: 14 },
        { header: 'Saldo BOB', key: 'bob', width: 18 },
        { header: 'Saldo USD', key: 'usd', width: 18 },
      ];
      sheet.getRow(1).font = { bold: true };
      for (const r of data.registers) {
        sheet.addRow({
          code: r.code,
          name: r.name,
          type: r.registerType,
          branch: r.branchName,
          status: r.status,
          bob: r.balanceBob,
          usd: r.balanceUsd,
        });
      }
      sheet.addRow({
        code: 'TOTAL',
        name: 'CONSOLIDADO INSTITUCIÓN',
        bob: data.institutionTotals.totalBob,
        usd: data.institutionTotals.totalUsd,
      }).font = { bold: true };
      return workbook;
    }

    // parameters
    const [movs, currs] = await Promise.all([
      this.movementTypeRepo.find({ relations: ['account'], order: { category: 'ASC', code: 'ASC' } }),
      this.currencyParamRepo.find({
        relations: ['cashAccount', 'fxDiffAccount'],
        order: { currencyCode: 'ASC' },
      }),
    ]);

    const s1 = workbook.addWorksheet('Tipos de Movimiento');
    s1.columns = [
      { header: 'Categoría', key: 'cat', width: 18 },
      { header: 'Código', key: 'code', width: 16 },
      { header: 'Descripción', key: 'name', width: 32 },
      { header: 'Cuenta Contable', key: 'acc', width: 34 },
      { header: 'Factura', key: 'inv', width: 10 },
      { header: 'ITF', key: 'itf', width: 10 },
    ];
    s1.getRow(1).font = { bold: true };
    for (const m of movs) {
      s1.addRow({
        cat: m.category,
        code: m.code,
        name: m.name,
        acc: m.account ? `${m.account.code} - ${m.account.name}` : '',
        inv: m.requiresInvoice ? 'SI' : 'NO',
        itf: m.appliesItf ? 'SI' : 'NO',
      });
    }

    const s2 = workbook.addWorksheet('Parámetros Monedas');
    s2.columns = [
      { header: 'Moneda', key: 'curr', width: 12 },
      { header: 'Cuenta Caja', key: 'cashAcc', width: 36 },
      { header: 'Cuenta Dif. Cambio', key: 'fxAcc', width: 36 },
    ];
    s2.getRow(1).font = { bold: true };
    for (const c of currs) {
      s2.addRow({
        curr: c.currencyCode,
        cashAcc: c.cashAccount ? `${c.cashAccount.code} - ${c.cashAccount.name}` : '',
        fxAcc: c.fxDiffAccount ? `${c.fxDiffAccount.code} - ${c.fxDiffAccount.name}` : '',
      });
    }

    return workbook;
  }
}
