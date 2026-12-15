import type { Account, AnalysisConcept } from './accounting.model';
import type { Branch } from './branch.model';
import type { User } from './user.model';

export type CashMovementCategory =
  | 'INCOME'
  | 'EXPENSE'
  | 'TRANSFER'
  | 'FX'
  | 'INVOICE'
  | 'LOAN'
  | 'SAVINGS'
  | 'DPF'
  | 'SERVICE';

export type DenominationType = 'BILL' | 'COIN';
export type CashRegisterType = 'TELLER' | 'VAULT';
export type CashRegisterStatus = 'OPEN' | 'CLOSED' | 'SUSPENDED';

export interface CashMovementType {
  id: string;
  category: CashMovementCategory;
  code: string;
  name: string;
  accountId: string;
  account?: Account;
  analysisConceptId?: string | null;
  analysisConcept?: AnalysisConcept | null;
  requiresInvoice: boolean;
  appliesItf: boolean;
  isActive: boolean;
}

export interface CreateCashMovementTypePayload {
  category: CashMovementCategory;
  code: string;
  name: string;
  accountId: string;
  analysisConceptId?: string | null;
  requiresInvoice?: boolean;
  appliesItf?: boolean;
  isActive?: boolean;
}

export interface CashCurrencyParam {
  id: string;
  currencyCode: string;
  cashAccountId: string;
  cashAccount?: Account;
  fxDiffAccountId: string;
  fxDiffAccount?: Account;
  itfAccountId?: string | null;
  itfAccount?: Account | null;
  shortageAccountId?: string | null;
  shortageAccount?: Account | null;
  overageAccountId?: string | null;
  overageAccount?: Account | null;
  isActive: boolean;
}

export interface CreateCashCurrencyParamPayload {
  currencyCode: string;
  cashAccountId: string;
  fxDiffAccountId: string;
  itfAccountId?: string | null;
  shortageAccountId?: string | null;
  overageAccountId?: string | null;
  isActive?: boolean;
}

export interface CurrencyDenomination {
  id: string;
  currencyCode: string;
  denominationType: DenominationType;
  value: number;
  label: string;
  sortOrder: number;
  isActive: boolean;
}

export interface CreateCurrencyDenominationPayload {
  currencyCode: string;
  denominationType: DenominationType;
  value: number;
  label: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface CashRegisterBalance {
  id: string;
  cashRegisterId: string;
  currencyCode: string;
  openingBalance: number;
  currentBalance: number;
  lastMovementAt?: string | null;
}

export interface CashRegister {
  id: string;
  code: string;
  name: string;
  registerType: CashRegisterType;
  branchId: string;
  branch?: Branch;
  assignedUserId?: string | null;
  assignedUser?: User | null;
  minLimitBob: number;
  maxLimitBob: number;
  minLimitUsd: number;
  maxLimitUsd: number;
  status: CashRegisterStatus;
  openedAt?: string | null;
  openedBy?: string | null;
  isActive: boolean;
  balances?: CashRegisterBalance[];
}

export interface CreateCashRegisterPayload {
  code: string;
  name: string;
  registerType: CashRegisterType;
  branchId: string;
  assignedUserId?: string | null;
  minLimitBob?: number;
  maxLimitBob?: number;
  minLimitUsd?: number;
  maxLimitUsd?: number;
  isActive?: boolean;
}

export interface UserCurrencyLimit {
  id: string;
  userId: string;
  user?: User;
  currencyCode: string;
  minAmount: number;
  maxAmount: number;
  isActive: boolean;
}

export interface CreateUserCurrencyLimitPayload {
  userId: string;
  currencyCode: string;
  minAmount: number;
  maxAmount: number;
  isActive?: boolean;
}

// --- Fase J2: Operativa Diaria, Divisas y Traspasos ---
export type CashOperationType =
  | 'INCOME'
  | 'INCOME_INVOICE'
  | 'EXPENSE'
  | 'TRANSFER_OUT'
  | 'TRANSFER_IN'
  | 'FX_EXCHANGE'
  | 'ORDER_SETTLEMENT';

export type CashTransactionStatus = 'POSTED' | 'REVERSED';
export type CashTransferStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';
export type FxAuthorizationStatus = 'APPROVED' | 'USED' | 'CANCELLED';

export interface CashTransaction {
  id: string;
  transactionNumber: string;
  transactionDate: string;
  cashRegisterId: string;
  cashRegister?: CashRegister;
  branchId: string;
  branch?: Branch;
  userId: string;
  user?: User;
  operationType: CashOperationType;
  movementTypeId?: string | null;
  movementType?: CashMovementType | null;
  currencyCode: string;
  amount: number;
  itfAmount: number;
  totalAmount: number;
  exchangeRate: number;
  fxCounterCurrency?: string | null;
  fxCounterAmount?: number | null;
  fxDiffBob: number;
  fxAuthorizationId?: string | null;
  counterpartyName?: string | null;
  counterpartyDoc?: string | null;
  counterpartyNit?: string | null;
  referenceDoc?: string | null;
  gloss: string;
  status: CashTransactionStatus;
  reversedAt?: string | null;
  reversedBy?: string | null;
  reversalReason?: string | null;
  postedVoucherId?: string | null;
  createdAt?: string;
}

export interface CreateCashIncomeExpensePayload {
  cashRegisterId: string;
  movementTypeId: string;
  currencyCode: string;
  amount: number;
  itfAmount?: number;
  exchangeRate?: number;
  requiresInvoice?: boolean;
  counterpartyName: string;
  counterpartyDoc?: string;
  counterpartyNit?: string;
  referenceDoc?: string;
  gloss: string;
}

export interface FxAuthorization {
  id: string;
  authCode: string;
  clientName: string;
  clientDoc?: string | null;
  receivedCurrency: string;
  receivedAmount: number;
  deliveredCurrency: string;
  deliveredAmount: number;
  preferredRate: number;
  officialRate: number;
  concept?: string | null;
  authorizedByUserId: string;
  authorizedByUser?: User;
  status: FxAuthorizationStatus;
  usedAt?: string | null;
  createdAt?: string;
}

export interface CreateFxAuthorizationPayload {
  clientName: string;
  clientDoc?: string;
  receivedCurrency: string;
  receivedAmount: number;
  deliveredCurrency: string;
  preferredRate: number;
  officialRate: number;
  concept?: string;
}

export interface CreateFxExchangePayload {
  cashRegisterId: string;
  fxAuthorizationId?: string;
  receivedCurrency: string;
  receivedAmount: number;
  deliveredCurrency: string;
  exchangeRate: number;
  officialRate?: number;
  counterpartyName: string;
  counterpartyDoc?: string;
  counterpartyNit?: string;
  referenceDoc?: string;
  gloss: string;
}

export interface CashTransfer {
  id: string;
  transferNumber: string;
  transferDate: string;
  fromRegisterId: string;
  fromRegister?: CashRegister;
  toRegisterId: string;
  toRegister?: CashRegister;
  branchId: string;
  branch?: Branch;
  currencyCode: string;
  amount: number;
  exchangeRate: number;
  referenceDoc?: string | null;
  gloss: string;
  status: CashTransferStatus;
  requestedByUserId: string;
  requestedByUser?: User;
  resolvedByUserId?: string | null;
  resolvedByUser?: User | null;
  resolvedAt?: string | null;
  rejectionReason?: string | null;
  createdAt?: string;
}

export interface CreateCashTransferPayload {
  fromRegisterId: string;
  toRegisterId: string;
  currencyCode: string;
  amount: number;
  exchangeRate?: number;
  referenceDoc?: string;
  gloss: string;
}

// --- Fase J3: Arqueo por Cortes, Cuadre, Cierre Diario y Posteo Contable ---
export type CashCountStatus = 'SUBMITTED' | 'APPROVED' | 'REJECTED';
export type CashDayClosureStatus = 'OPEN' | 'CLOSED' | 'REOPENED';

export interface SubmitCashCountPayload {
  countDate: string;
  cashRegisterId: string;
  currencyCode: string;
  notes?: string;
  denominations: Array<{ denominationId: string; quantity: number }>;
}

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
  countStatus: 'PENDING' | CashCountStatus;
}

export interface CashDayClosure {
  id: string;
  businessDate: string;
  branchId: string;
  branch?: Branch;
  status: CashDayClosureStatus;
  closedAt?: string | null;
  reopenedAt?: string | null;
  reopenReason?: string | null;
  postedVoucherId?: string | null;
  postedAt?: string | null;
}

export interface ExecuteAccountingPostingPayload {
  dateFrom: string;
  dateTo: string;
  voucherTypeId: string;
  exchangeRate: number;
  branchId?: string;
  gloss?: string;
}

export interface CashAccountingPostingResult {
  voucher: {
    id: string;
    voucherNumber: string;
    totalDebitBob: number;
  };
  transactionsPostedCount: number;
  totalDebitBob: number;
}

// --- Fase J4: Órdenes de Ventanilla y Reportes ---
export type TellerOrderSourceModule = 'CREDITOS' | 'AHORROS' | 'DPF' | 'GIROS' | 'SERVICIOS';
export type TellerOrderType = 'CASH_IN' | 'CASH_OUT';
export type TellerOrderStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';

export interface TellerOrder {
  id: string;
  orderNumber: string;
  orderDate: string;
  sourceModule: TellerOrderSourceModule;
  orderType: TellerOrderType;
  branchId: string;
  branch?: Branch;
  referenceCode: string;
  clientName: string;
  clientDoc?: string | null;
  currencyCode: string;
  amount: number;
  movementTypeId?: string | null;
  movementType?: CashMovementType | null;
  breakdownJson?: Record<string, number> | null;
  gloss: string;
  status: TellerOrderStatus;
  settledAt?: string | null;
  cashTransaction?: CashTransaction | null;
  cancellationReason?: string | null;
}

export interface CreateTellerOrderPayload {
  sourceModule: TellerOrderSourceModule;
  orderType: TellerOrderType;
  branchId: string;
  referenceCode: string;
  clientName: string;
  clientDoc?: string;
  currencyCode: string;
  amount: number;
  movementTypeId?: string;
  gloss: string;
}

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
