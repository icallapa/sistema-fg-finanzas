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

export type CashCountStatus = 'SUBMITTED' | 'APPROVED' | 'REJECTED';

export type CashDayClosureStatus = 'OPEN' | 'CLOSED' | 'REOPENED';

export type TellerOrderSourceModule = 'CREDITOS' | 'AHORROS' | 'DPF' | 'GIROS' | 'SERVICIOS';

export type TellerOrderType = 'CASH_IN' | 'CASH_OUT';

export type TellerOrderStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';
