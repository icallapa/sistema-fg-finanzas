import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as ExcelJS from 'exceljs';
import { AccountingVoucher } from '../../domain/entities/accounting-voucher.entity';
import { AccountingVoucherLine } from '../../domain/entities/accounting-voucher-line.entity';
import { Account } from '../../domain/entities/account.entity';
import { AccountingReportQueryDto } from '../dtos/reports.dto';
import type { AccountGroup, AccountNature, AccountType } from '../../domain/enums/accounting.enums';

export interface JournalEntryItem {
  id: string;
  voucherNumber: string;
  accountingDate: string;
  voucherTypeCode: string;
  branchName: string;
  gloss: string;
  beneficiary: string | null;
  exchangeRate: number;
  lines: Array<{
    accountCode: string;
    accountName: string;
    gloss: string;
    debit: number;
    credit: number;
  }>;
  totalDebit: number;
  totalCredit: number;
}

export interface JournalBookResponse {
  currency: 'BOB' | 'USD';
  dateFrom: string;
  dateTo: string;
  entries: JournalEntryItem[];
  grandTotalDebit: number;
  grandTotalCredit: number;
}

export interface LedgerMovementRow {
  accountingDate: string;
  voucherNumber: string;
  voucherTypeCode: string;
  branchName: string;
  gloss: string;
  debit: number;
  credit: number;
  runningBalance: number;
}

export interface LedgerAccountBlock {
  accountId: string;
  accountCode: string;
  accountName: string;
  nature: AccountNature;
  openingBalance: number;
  movements: LedgerMovementRow[];
  totalDebit: number;
  totalCredit: number;
  closingBalance: number;
}

export interface TrialBalanceRow {
  accountId: string;
  accountCode: string;
  accountName: string;
  accountGroup: AccountGroup;
  nature: AccountNature;
  sumDebit: number;
  sumCredit: number;
  balanceDebit: number;
  balanceCredit: number;
}

export interface TrialBalanceResponse {
  currency: 'BOB' | 'USD';
  dateFrom: string;
  dateTo: string;
  rows: TrialBalanceRow[];
  totals: {
    sumDebit: number;
    sumCredit: number;
    balanceDebit: number;
    balanceCredit: number;
  };
}

export interface FinancialStatementRow {
  accountId: string;
  code: string;
  name: string;
  level: number;
  accountType: AccountType;
  accountGroup: AccountGroup;
  nature: AccountNature;
  balance: number;
}

export interface FinancialStatementResponse {
  statementType: 'BALANCE_SHEET' | 'INCOME_STATEMENT' | 'ORDER_CONTINGENT';
  currency: 'BOB' | 'USD';
  dateFrom: string;
  dateTo: string;
  maxLevel: number;
  rows: FinancialStatementRow[];
  summary: {
    totalAssets?: number;
    totalLiabilities?: number;
    totalEquity?: number;
    periodResult?: number;
    totalLiabilitiesAndEquity?: number;
    totalIncome?: number;
    totalExpenses?: number;
    netIncome?: number;
  };
}

@Injectable()
export class AccountingReportsService {
  constructor(
    @InjectRepository(AccountingVoucher)
    private readonly voucherRepository: Repository<AccountingVoucher>,
    @InjectRepository(AccountingVoucherLine)
    private readonly lineRepository: Repository<AccountingVoucherLine>,
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
  ) {}

  private resolveDateRange(query: AccountingReportQueryDto): {
    dateFrom: string;
    dateTo: string;
    currency: 'BOB' | 'USD';
  } {
    const year = new Date().getFullYear();
    return {
      dateFrom: query.dateFrom || `${year}-01-01`,
      dateTo: query.dateTo || `${year}-12-31`,
      currency: query.currency || 'BOB',
    };
  }

  async getJournalBook(query: AccountingReportQueryDto): Promise<JournalBookResponse> {
    const { dateFrom, dateTo, currency } = this.resolveDateRange(query);

    const qb = this.voucherRepository
      .createQueryBuilder('v')
      .leftJoinAndSelect('v.voucherType', 'vt')
      .leftJoinAndSelect('v.branch', 'b')
      .leftJoinAndSelect('v.lines', 'l')
      .leftJoinAndSelect('l.account', 'a')
      .where('v.status = :status', { status: 'POSTED' })
      .andWhere('v.accountingDate >= :dateFrom AND v.accountingDate <= :dateTo', {
        dateFrom,
        dateTo,
      })
      .orderBy('v.accountingDate', 'ASC')
      .addOrderBy('v.voucherNumber', 'ASC')
      .addOrderBy('l.lineNumber', 'ASC');

    if (query.branchId) qb.andWhere('v.branchId = :branchId', { branchId: query.branchId });
    if (query.voucherTypeId) {
      qb.andWhere('v.voucherTypeId = :vtId', { vtId: query.voucherTypeId });
    }

    const vouchers = await qb.getMany();
    let grandTotalDebit = 0;
    let grandTotalCredit = 0;

    const entries: JournalEntryItem[] = vouchers.map((v) => {
      const lines = (v.lines || [])
        .sort((a, b) => a.lineNumber - b.lineNumber)
        .map((l) => {
          const debit = Number(currency === 'USD' ? l.debitUsd : l.debitBob);
          const credit = Number(currency === 'USD' ? l.creditUsd : l.creditBob);
          return {
            accountCode: l.account?.code || '-',
            accountName: l.account?.name || '-',
            gloss: l.gloss || v.gloss,
            debit,
            credit,
          };
        });

      const totalDebit = Number(currency === 'USD' ? v.totalDebitUsd : v.totalDebitBob);
      const totalCredit = Number(currency === 'USD' ? v.totalCreditUsd : v.totalCreditBob);
      grandTotalDebit += totalDebit;
      grandTotalCredit += totalCredit;

      return {
        id: v.id,
        voucherNumber: v.voucherNumber,
        accountingDate: v.accountingDate,
        voucherTypeCode: v.voucherType?.code || '-',
        branchName: v.branch?.name || 'Central',
        gloss: v.gloss,
        beneficiary: v.beneficiary || null,
        exchangeRate: Number(v.exchangeRate),
        lines,
        totalDebit,
        totalCredit,
      };
    });

    return {
      currency,
      dateFrom,
      dateTo,
      entries,
      grandTotalDebit: Number(grandTotalDebit.toFixed(2)),
      grandTotalCredit: Number(grandTotalCredit.toFixed(2)),
    };
  }

  async getLedgerBook(query: AccountingReportQueryDto): Promise<{
    currency: 'BOB' | 'USD';
    dateFrom: string;
    dateTo: string;
    accounts: LedgerAccountBlock[];
  }> {
    const { dateFrom, dateTo, currency } = this.resolveDateRange(query);

    const accQb = this.accountRepository
      .createQueryBuilder('a')
      .where('a.accountType = :type', { type: 'MOVEMENT' })
      .orderBy('a.code', 'ASC');

    if (query.accountId) {
      accQb.andWhere('a.id = :accountId', { accountId: query.accountId });
    } else {
      if (query.accountCodeFrom) {
        accQb.andWhere('a.code >= :codeFrom', { codeFrom: query.accountCodeFrom });
      }
      if (query.accountCodeTo) {
        accQb.andWhere('a.code <= :codeTo', { codeTo: `${query.accountCodeTo}999999` });
      }
    }

    const accounts = await accQb.getMany();
    if (accounts.length === 0) {
      return { currency, dateFrom, dateTo, accounts: [] };
    }

    const accountIds = accounts.map((a) => a.id);

    // 1. Saldos anteriores (anteriores a dateFrom)
    const openQb = this.lineRepository
      .createQueryBuilder('l')
      .innerJoin('l.voucher', 'v')
      .select('l.accountId', 'accountId')
      .addSelect(
        currency === 'USD' ? 'COALESCE(SUM(l.debitUsd), 0)' : 'COALESCE(SUM(l.debitBob), 0)',
        'sumDebit',
      )
      .addSelect(
        currency === 'USD' ? 'COALESCE(SUM(l.creditUsd), 0)' : 'COALESCE(SUM(l.creditBob), 0)',
        'sumCredit',
      )
      .where('v.status = :status', { status: 'POSTED' })
      .andWhere('v.accountingDate < :dateFrom', { dateFrom })
      .andWhere('l.accountId IN (:...accountIds)', { accountIds })
      .groupBy('l.accountId');

    if (query.branchId) openQb.andWhere('v.branchId = :branchId', { branchId: query.branchId });

    const openingRows = await openQb.getRawMany<{
      accountId: string;
      sumDebit: string;
      sumCredit: string;
    }>();
    const openingMap = new Map(
      openingRows.map((r) => [
        r.accountId,
        { debit: Number(r.sumDebit), credit: Number(r.sumCredit) },
      ]),
    );

    // 2. Movimientos en [dateFrom, dateTo]
    const movQb = this.lineRepository
      .createQueryBuilder('l')
      .innerJoinAndSelect('l.voucher', 'v')
      .leftJoinAndSelect('v.voucherType', 'vt')
      .leftJoinAndSelect('v.branch', 'b')
      .where('v.status = :status', { status: 'POSTED' })
      .andWhere('v.accountingDate >= :dateFrom AND v.accountingDate <= :dateTo', {
        dateFrom,
        dateTo,
      })
      .andWhere('l.accountId IN (:...accountIds)', { accountIds })
      .orderBy('v.accountingDate', 'ASC')
      .addOrderBy('v.voucherNumber', 'ASC')
      .addOrderBy('l.lineNumber', 'ASC');

    if (query.branchId) movQb.andWhere('v.branchId = :branchId', { branchId: query.branchId });

    const movLines = await movQb.getMany();
    const movByAcc = new Map<string, AccountingVoucherLine[]>();
    for (const line of movLines) {
      const list = movByAcc.get(line.accountId) || [];
      list.push(line);
      movByAcc.set(line.accountId, list);
    }

    const blocks: LedgerAccountBlock[] = [];
    for (const acc of accounts) {
      const open = openingMap.get(acc.id) || { debit: 0, credit: 0 };
      const openingBalance = Number(
        (acc.nature === 'DEBIT' ? open.debit - open.credit : open.credit - open.debit).toFixed(2),
      );

      const accLines = movByAcc.get(acc.id) || [];
      if (!query.accountId && openingBalance === 0 && accLines.length === 0) {
        continue;
      }

      let running = openingBalance;
      let totalDebit = 0;
      let totalCredit = 0;

      const movements: LedgerMovementRow[] = accLines.map((l) => {
        const debit = Number(currency === 'USD' ? l.debitUsd : l.debitBob);
        const credit = Number(currency === 'USD' ? l.creditUsd : l.creditBob);
        totalDebit += debit;
        totalCredit += credit;
        running = Number(
          (acc.nature === 'DEBIT' ? running + debit - credit : running + credit - debit).toFixed(2),
        );
        return {
          accountingDate: l.voucher?.accountingDate || '',
          voucherNumber: l.voucher?.voucherNumber || '-',
          voucherTypeCode: l.voucher?.voucherType?.code || '-',
          branchName: l.voucher?.branch?.name || 'Central',
          gloss: l.gloss || l.voucher?.gloss || '',
          debit,
          credit,
          runningBalance: running,
        };
      });

      blocks.push({
        accountId: acc.id,
        accountCode: acc.code,
        accountName: acc.name,
        nature: acc.nature,
        openingBalance,
        movements,
        totalDebit: Number(totalDebit.toFixed(2)),
        totalCredit: Number(totalCredit.toFixed(2)),
        closingBalance: running,
      });
    }

    return { currency, dateFrom, dateTo, accounts: blocks };
  }

  async getTrialBalance(query: AccountingReportQueryDto): Promise<TrialBalanceResponse> {
    const { dateFrom, dateTo, currency } = this.resolveDateRange(query);

    const qb = this.lineRepository
      .createQueryBuilder('l')
      .innerJoin('l.voucher', 'v')
      .innerJoin('l.account', 'a')
      .select('a.id', 'accountId')
      .addSelect('a.code', 'accountCode')
      .addSelect('a.name', 'accountName')
      .addSelect('a.accountGroup', 'accountGroup')
      .addSelect('a.nature', 'nature')
      .addSelect(
        currency === 'USD' ? 'COALESCE(SUM(l.debitUsd), 0)' : 'COALESCE(SUM(l.debitBob), 0)',
        'sumDebit',
      )
      .addSelect(
        currency === 'USD' ? 'COALESCE(SUM(l.creditUsd), 0)' : 'COALESCE(SUM(l.creditBob), 0)',
        'sumCredit',
      )
      .where('v.status = :status', { status: 'POSTED' })
      .andWhere('v.accountingDate >= :dateFrom AND v.accountingDate <= :dateTo', {
        dateFrom,
        dateTo,
      })
      .groupBy('a.id')
      .addGroupBy('a.code')
      .addGroupBy('a.name')
      .addGroupBy('a.accountGroup')
      .addGroupBy('a.nature')
      .orderBy('a.code', 'ASC');

    if (query.branchId) qb.andWhere('v.branchId = :branchId', { branchId: query.branchId });
    if (query.accountCodeFrom) qb.andWhere('a.code >= :cf', { cf: query.accountCodeFrom });
    if (query.accountCodeTo) qb.andWhere('a.code <= :ct', { ct: `${query.accountCodeTo}999999` });

    const raw = await qb.getRawMany<{
      accountId: string;
      accountCode: string;
      accountName: string;
      accountGroup: AccountGroup;
      nature: AccountNature;
      sumDebit: string;
      sumCredit: string;
    }>();

    let totalSumDebit = 0;
    let totalSumCredit = 0;
    let totalBalDebit = 0;
    let totalBalCredit = 0;

    const rows: TrialBalanceRow[] = raw.map((r) => {
      const sumDebit = Number(Number(r.sumDebit).toFixed(2));
      const sumCredit = Number(Number(r.sumCredit).toFixed(2));
      const diff = Number((sumDebit - sumCredit).toFixed(2));
      const balanceDebit = diff > 0 ? diff : 0;
      const balanceCredit = diff < 0 ? Math.abs(diff) : 0;

      totalSumDebit += sumDebit;
      totalSumCredit += sumCredit;
      totalBalDebit += balanceDebit;
      totalBalCredit += balanceCredit;

      return {
        accountId: r.accountId,
        accountCode: r.accountCode,
        accountName: r.accountName,
        accountGroup: r.accountGroup,
        nature: r.nature,
        sumDebit,
        sumCredit,
        balanceDebit,
        balanceCredit,
      };
    });

    return {
      currency,
      dateFrom,
      dateTo,
      rows,
      totals: {
        sumDebit: Number(totalSumDebit.toFixed(2)),
        sumCredit: Number(totalSumCredit.toFixed(2)),
        balanceDebit: Number(totalBalDebit.toFixed(2)),
        balanceCredit: Number(totalBalCredit.toFixed(2)),
      },
    };
  }

  async getFinancialStatement(
    statementType: 'BALANCE_SHEET' | 'INCOME_STATEMENT' | 'ORDER_CONTINGENT',
    query: AccountingReportQueryDto,
  ): Promise<FinancialStatementResponse> {
    const { dateFrom, dateTo, currency } = this.resolveDateRange(query);
    const maxLevel = query.maxLevel || 5;

    const allAccounts = await this.accountRepository.find({ order: { code: 'ASC' } });
    const accountMap = new Map(allAccounts.map((a) => [a.id, a]));

    const qb = this.lineRepository
      .createQueryBuilder('l')
      .innerJoin('l.voucher', 'v')
      .select('l.accountId', 'accountId')
      .addSelect(
        currency === 'USD' ? 'COALESCE(SUM(l.debitUsd), 0)' : 'COALESCE(SUM(l.debitBob), 0)',
        'sumDebit',
      )
      .addSelect(
        currency === 'USD' ? 'COALESCE(SUM(l.creditUsd), 0)' : 'COALESCE(SUM(l.creditBob), 0)',
        'sumCredit',
      )
      .where('v.status = :status', { status: 'POSTED' })
      .andWhere('v.accountingDate <= :dateTo', { dateTo })
      .groupBy('l.accountId');

    if (statementType === 'INCOME_STATEMENT') {
      qb.andWhere('v.accountingDate >= :dateFrom', { dateFrom });
    }
    if (query.branchId) qb.andWhere('v.branchId = :branchId', { branchId: query.branchId });

    const sums = await qb.getRawMany<{
      accountId: string;
      sumDebit: string;
      sumCredit: string;
    }>();

    // Calcular saldo natural por cuenta de movimiento y propagar hacia arriba (parentId)
    const balanceById = new Map<string, number>();
    for (const s of sums) {
      const acc = accountMap.get(s.accountId);
      if (!acc) continue;
      const d = Number(s.sumDebit);
      const c = Number(s.sumCredit);
      const naturalBalance = acc.nature === 'DEBIT' ? d - c : c - d;

      let cursor: Account | undefined = acc;
      while (cursor) {
        balanceById.set(
          cursor.id,
          Number(((balanceById.get(cursor.id) || 0) + naturalBalance).toFixed(2)),
        );
        cursor = cursor.parentId ? accountMap.get(cursor.parentId) : undefined;
      }
    }

    const allowedGroups: AccountGroup[] =
      statementType === 'BALANCE_SHEET'
        ? ['ASSET', 'LIABILITY', 'EQUITY']
        : statementType === 'INCOME_STATEMENT'
          ? ['INCOME', 'EXPENSE']
          : ['CONTINGENT_DEBIT', 'CONTINGENT_CREDIT', 'ORDER_DEBIT', 'ORDER_CREDIT'];

    const rows: FinancialStatementRow[] = allAccounts
      .filter((a) => allowedGroups.includes(a.accountGroup) && a.level <= maxLevel)
      .map((a) => ({
        accountId: a.id,
        code: a.code,
        name: a.name,
        level: a.level,
        accountType: a.accountType,
        accountGroup: a.accountGroup,
        nature: a.nature,
        balance: Number((balanceById.get(a.id) || 0).toFixed(2)),
      }))
      .filter((r) => r.level === 1 || Math.abs(r.balance) >= 0.01);

    const rootTotal = (group: AccountGroup): number =>
      Number(
        allAccounts
          .filter((a) => a.level === 1 && a.accountGroup === group)
          .reduce((acc, a) => acc + (balanceById.get(a.id) || 0), 0)
          .toFixed(2),
      );

    const totalAssets = rootTotal('ASSET');
    const totalLiabilities = rootTotal('LIABILITY');
    const totalEquity = rootTotal('EQUITY');
    const totalIncome = rootTotal('INCOME');
    const totalExpenses = rootTotal('EXPENSE');
    const netIncome = Number((totalIncome - totalExpenses).toFixed(2));

    const summary =
      statementType === 'BALANCE_SHEET'
        ? {
            totalAssets,
            totalLiabilities,
            totalEquity,
            periodResult: netIncome,
            totalLiabilitiesAndEquity: Number((totalLiabilities + totalEquity + netIncome).toFixed(2)),
          }
        : statementType === 'INCOME_STATEMENT'
          ? {
              totalIncome,
              totalExpenses,
              netIncome,
            }
          : {};

    return {
      statementType,
      currency,
      dateFrom,
      dateTo,
      maxLevel,
      rows,
      summary,
    };
  }

  async exportExcel(
    reportType: 'journal' | 'trial-balance' | 'balance-sheet' | 'income-statement',
    query: AccountingReportQueryDto,
  ): Promise<ExcelJS.Workbook> {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(reportType);

    if (reportType === 'journal') {
      const data = await this.getJournalBook(query);
      sheet.columns = [
        { header: 'Fecha', key: 'date', width: 14 },
        { header: 'Comprobante', key: 'voucher', width: 20 },
        { header: 'Cuenta', key: 'code', width: 14 },
        { header: 'Nombre Cuenta', key: 'name', width: 35 },
        { header: 'Glosa', key: 'gloss', width: 40 },
        { header: `Debe (${data.currency})`, key: 'debit', width: 16 },
        { header: `Haber (${data.currency})`, key: 'credit', width: 16 },
      ];
      for (const entry of data.entries) {
        for (const line of entry.lines) {
          sheet.addRow({
            date: entry.accountingDate,
            voucher: entry.voucherNumber,
            code: line.accountCode,
            name: line.accountName,
            gloss: line.gloss,
            debit: line.debit,
            credit: line.credit,
          });
        }
      }
      sheet.addRow({
        gloss: 'TOTAL GENERAL',
        debit: data.grandTotalDebit,
        credit: data.grandTotalCredit,
      });
    } else if (reportType === 'trial-balance') {
      const data = await this.getTrialBalance(query);
      sheet.columns = [
        { header: 'Cuenta', key: 'code', width: 16 },
        { header: 'Descripción', key: 'name', width: 42 },
        { header: `Suma Debe (${data.currency})`, key: 'sumDebit', width: 18 },
        { header: `Suma Haber (${data.currency})`, key: 'sumCredit', width: 18 },
        { header: `Saldo Deudor (${data.currency})`, key: 'balDebit', width: 18 },
        { header: `Saldo Acreedor (${data.currency})`, key: 'balCredit', width: 18 },
      ];
      for (const r of data.rows) {
        sheet.addRow({
          code: r.accountCode,
          name: r.accountName,
          sumDebit: r.sumDebit,
          sumCredit: r.sumCredit,
          balDebit: r.balanceDebit,
          balCredit: r.balanceCredit,
        });
      }
      sheet.addRow({
        name: 'TOTALES',
        sumDebit: data.totals.sumDebit,
        sumCredit: data.totals.sumCredit,
        balDebit: data.totals.balanceDebit,
        balCredit: data.totals.balanceCredit,
      });
    } else {
      const stmtType = reportType === 'balance-sheet' ? 'BALANCE_SHEET' : 'INCOME_STATEMENT';
      const data = await this.getFinancialStatement(stmtType, query);
      sheet.columns = [
        { header: 'Código', key: 'code', width: 16 },
        { header: 'Cuenta', key: 'name', width: 48 },
        { header: 'Nivel', key: 'level', width: 10 },
        { header: `Saldo (${data.currency})`, key: 'balance', width: 20 },
      ];
      for (const r of data.rows) {
        sheet.addRow({
          code: r.code,
          name: `${'  '.repeat(r.level - 1)}${r.name}`,
          level: r.level,
          balance: r.balance,
        });
      }
    }

    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    sheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF029686' },
    };

    return workbook;
  }
}
