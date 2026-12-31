import type { BaseEntity } from './base.model';

export const ACCOUNT_LEVEL_LENGTHS = [1, 2, 3, 5, 7] as const;

export type AccountType = 'TITLE' | 'MOVEMENT';

export type AccountGroup =
  | 'ASSET'
  | 'LIABILITY'
  | 'EQUITY'
  | 'EXPENSE'
  | 'INCOME'
  | 'CONTINGENT_DEBIT'
  | 'CONTINGENT_CREDIT'
  | 'ORDER_DEBIT'
  | 'ORDER_CREDIT';

export type AccountNature = 'DEBIT' | 'CREDIT';
export type PeriodStatus = 'OPEN' | 'CLOSED' | 'REOPENED';
export type NumberingMode = 'MONTHLY' | 'ANNUAL';

export interface Currency extends BaseEntity {
  code: string;
  name: string;
  symbol: string;
  isBase: boolean;
  isActive: boolean;
}

export interface ExchangeRate extends BaseEntity {
  currencyId: string;
  currency?: Currency;
  rateDate: string;
  officialRate: number;
  buyRate?: number | null;
  sellRate?: number | null;
}

export interface AccountingPeriod extends BaseEntity {
  fiscalYearId: string;
  month: number;
  name: string;
  startDate: string;
  endDate: string;
  status: PeriodStatus;
  closedAt?: string | null;
  closedBy?: string | null;
}

export interface FiscalYear extends BaseEntity {
  year: number;
  name: string;
  startDate: string;
  endDate: string;
  status: 'OPEN' | 'CLOSED';
  isCurrent: boolean;
  periods?: AccountingPeriod[];
}

export interface VoucherType extends BaseEntity {
  code: string;
  name: string;
  numberingMode: NumberingMode;
  isActive: boolean;
}

export interface AnalysisConcept extends BaseEntity {
  analysisTypeId: string;
  code: string;
  name: string;
  isActive: boolean;
}

export interface AnalysisType extends BaseEntity {
  code: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  concepts?: AnalysisConcept[];
}

export interface Account extends BaseEntity {
  code: string;
  name: string;
  parentId?: string | null;
  level: number;
  accountType: AccountType;
  accountGroup: AccountGroup;
  nature: AccountNature;
  currencyCode: string;
  requiresAnalysis: boolean;
  analysisTypeId?: string | null;
  analysisType?: AnalysisType | null;
  isRevaluable: boolean;
  isActive: boolean;
}

export interface CreateAccountPayload {
  code: string;
  name: string;
  accountType?: AccountType;
  accountGroup?: AccountGroup;
  nature?: AccountNature;
  currencyCode?: string;
  requiresAnalysis?: boolean;
  analysisTypeId?: string | null;
  isRevaluable?: boolean;
  isActive?: boolean;
}

export interface AccountImportResult {
  created: number;
  updated: number;
  errors: string[];
}

export type VoucherStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'POSTED' | 'VOIDED';

export interface AccountingVoucherLine {
  id?: string;
  lineNumber?: number;
  accountId: string;
  account?: Account;
  analysisConceptId?: string | null;
  analysisConcept?: AnalysisConcept | null;
  gloss?: string | null;
  reference?: string | null;
  debitBob: number;
  creditBob: number;
  debitUsd: number;
  creditUsd: number;
}

export interface AccountingVoucher extends BaseEntity {
  voucherNumber: string;
  sequenceNumber: number;
  voucherTypeId: string;
  voucherType?: VoucherType;
  fiscalYearId: string;
  accountingPeriodId: string;
  accountingPeriod?: AccountingPeriod;
  branchId?: string | null;
  branch?: { id: string; code: string; name: string } | null;
  accountingDate: string;
  currencyCode: string;
  exchangeRate: number;
  beneficiary?: string | null;
  referenceDocument?: string | null;
  gloss: string;
  totalDebitBob: number;
  totalCreditBob: number;
  totalDebitUsd: number;
  totalCreditUsd: number;
  status: VoucherStatus;
  sourceModule: string;
  sourceReferenceId?: string | null;
  authorizationRequestId?: string | null;
  reversedVoucherId?: string | null;
  postedAt?: string | null;
  postedBy?: string | null;
  voidedAt?: string | null;
  voidedBy?: string | null;
  voidReason?: string | null;
  lines?: AccountingVoucherLine[];
}

export interface CreateVoucherPayload {
  voucherTypeId: string;
  branchId?: string | null;
  accountingDate: string;
  currencyCode?: string;
  exchangeRate: number;
  beneficiary?: string | null;
  referenceDocument?: string | null;
  gloss: string;
  postImmediately?: boolean;
  lines: Array<{
    accountId: string;
    analysisConceptId?: string | null;
    gloss?: string | null;
    reference?: string | null;
    debitBob: number;
    creditBob: number;
    debitUsd?: number;
    creditUsd?: number;
  }>;
}

export interface CorrelativityReportItem {
  voucherTypeCode: string;
  voucherTypeName: string;
  periodName: string;
  count: number;
  minSequence: number;
  maxSequence: number;
  missingSequences: number[];
  isCorrelative: boolean;
}

export interface AccountingOperationTemplate extends BaseEntity {
  code: string;
  name: string;
  sourceModule: string;
  voucherTypeId: string;
  voucherType?: VoucherType;
  debitAccountId: string;
  debitAccount?: Account;
  creditAccountId: string;
  creditAccount?: Account;
  defaultGloss?: string | null;
  isActive: boolean;
}

export interface CreateOperationTemplatePayload {
  code: string;
  name: string;
  sourceModule: string;
  voucherTypeId: string;
  debitAccountId: string;
  creditAccountId: string;
  defaultGloss?: string | null;
  isActive?: boolean;
}

export interface AccountingReportQuery {
  dateFrom?: string;
  dateTo?: string;
  currency?: 'BOB' | 'USD';
  branchId?: string;
  voucherTypeId?: string;
  accountId?: string;
  accountCodeFrom?: string;
  accountCodeTo?: string;
  maxLevel?: number;
}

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

export interface LedgerAccountBlock {
  accountId: string;
  accountCode: string;
  accountName: string;
  nature: AccountNature;
  openingBalance: number;
  movements: Array<{
    accountingDate: string;
    voucherNumber: string;
    voucherTypeCode: string;
    branchName: string;
    gloss: string;
    debit: number;
    credit: number;
    runningBalance: number;
  }>;
  totalDebit: number;
  totalCredit: number;
  closingBalance: number;
}

export interface LedgerBookResponse {
  currency: 'BOB' | 'USD';
  dateFrom: string;
  dateTo: string;
  accounts: LedgerAccountBlock[];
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

// --- Fase C4: Procesos Especiales y Cierres ---
export type RevaluationType = 'USD' | 'UFV' | 'AITB';

export interface RevaluationRange {
  id: string;
  code: string;
  description: string;
  accountCodeFrom: string;
  accountCodeTo: string;
  revaluationType: RevaluationType;
  counterpartAccountId: string;
  counterpartAccount?: Account;
  isActive: boolean;
  createdAt?: string;
}

export interface CreateRevaluationRangePayload {
  code: string;
  description: string;
  accountCodeFrom: string;
  accountCodeTo: string;
  revaluationType: RevaluationType;
  counterpartAccountId: string;
  isActive?: boolean;
}

export interface RunRevaluationPayload {
  revaluationDate: string;
  voucherTypeId: string;
  newExchangeRate: number;
  revaluationType?: RevaluationType;
  branchId?: string;
  gloss?: string;
}

export interface RevaluationExecutionResult {
  voucher: AccountingVoucher;
  adjustedAccountsCount: number;
  totalAdjustmentBob: number;
}

export interface RunFiscalYearClosingPayload {
  fiscalYearId: string;
  voucherTypeId: string;
  closingDate?: string;
  exchangeRate: number;
  legalReservePercent?: number;
  legalReserveAccountId?: string;
  profitAccountId: string;
  lossAccountId: string;
  branchId?: string;
  gloss?: string;
}

export interface FiscalYearClosingExecutionResult {
  voucher: AccountingVoucher;
  fiscalYearId: string;
  fiscalYearName: string;
  closedPeriodsCount: number;
  totalIncomeBob: number;
  totalExpenseBob: number;
  netResultBob: number;
  legalReserveBob: number;
}

export interface AccountStructureLevel {
  id?: string;
  level: number;
  name: string;
  segmentDigits: number;
  cumulativeLength: number;
  defaultType: AccountType;
  exampleCode?: string | null;
  exampleName?: string | null;
}

export interface UpdateAccountStructurePayload {
  levels: Array<{
    level: number;
    name: string;
    segmentDigits: number;
    defaultType: AccountType;
    exampleCode?: string | null;
    exampleName?: string | null;
  }>;
}
