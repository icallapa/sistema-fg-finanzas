import { apiClient } from '@/core/http/api.client';
import type {
  CashAccountingPostingResult,
  CashBalancesSummaryResponse,
  CashCurrencyParam,
  CashDayClosure,
  CashMovementType,
  CashReconciliationRow,
  CashRegister,
  CashRegisterStatus,
  CashTransaction,
  CashTransfer,
  CreateCashCurrencyParamPayload,
  CreateCashIncomeExpensePayload,
  CreateCashMovementTypePayload,
  CreateCashRegisterPayload,
  CreateCashTransferPayload,
  CreateCurrencyDenominationPayload,
  CreateFxAuthorizationPayload,
  CreateFxExchangePayload,
  CreateTellerOrderPayload,
  CreateUserCurrencyLimitPayload,
  CurrencyDenomination,
  ExecuteAccountingPostingPayload,
  FxAuthorization,
  SubmitCashCountPayload,
  TellerOrder,
  UserCurrencyLimit,
} from '@/models';

class CashService {
  // --- Tipos de Movimiento ---
  async getMovementTypes(category?: string): Promise<CashMovementType[]> {
    const res = await apiClient.get<CashMovementType[]>('/cash/movement-types', {
      params: category ? { category } : undefined,
    });
    return res.data;
  }

  async createMovementType(payload: CreateCashMovementTypePayload): Promise<CashMovementType> {
    const res = await apiClient.post<CashMovementType>('/cash/movement-types', payload);
    return res.data;
  }

  async updateMovementType(
    id: string,
    payload: Partial<CreateCashMovementTypePayload>,
  ): Promise<CashMovementType> {
    const res = await apiClient.patch<CashMovementType>(`/cash/movement-types/${id}`, payload);
    return res.data;
  }

  async deleteMovementType(id: string): Promise<void> {
    await apiClient.delete(`/cash/movement-types/${id}`);
  }

  // --- Parámetros Contables por Moneda ---
  async getCurrencyParams(): Promise<CashCurrencyParam[]> {
    const res = await apiClient.get<CashCurrencyParam[]>('/cash/currency-params');
    return res.data;
  }

  async createCurrencyParam(payload: CreateCashCurrencyParamPayload): Promise<CashCurrencyParam> {
    const res = await apiClient.post<CashCurrencyParam>('/cash/currency-params', payload);
    return res.data;
  }

  async updateCurrencyParam(
    id: string,
    payload: Partial<CreateCashCurrencyParamPayload>,
  ): Promise<CashCurrencyParam> {
    const res = await apiClient.patch<CashCurrencyParam>(`/cash/currency-params/${id}`, payload);
    return res.data;
  }

  async deleteCurrencyParam(id: string): Promise<void> {
    await apiClient.delete(`/cash/currency-params/${id}`);
  }

  // --- Cortes de Billetes y Monedas ---
  async getDenominations(currencyCode?: string): Promise<CurrencyDenomination[]> {
    const res = await apiClient.get<CurrencyDenomination[]>('/cash/denominations', {
      params: currencyCode ? { currencyCode } : undefined,
    });
    return res.data;
  }

  async createDenomination(
    payload: CreateCurrencyDenominationPayload,
  ): Promise<CurrencyDenomination> {
    const res = await apiClient.post<CurrencyDenomination>('/cash/denominations', payload);
    return res.data;
  }

  async updateDenomination(
    id: string,
    payload: Partial<CreateCurrencyDenominationPayload>,
  ): Promise<CurrencyDenomination> {
    const res = await apiClient.patch<CurrencyDenomination>(`/cash/denominations/${id}`, payload);
    return res.data;
  }

  async deleteDenomination(id: string): Promise<void> {
    await apiClient.delete(`/cash/denominations/${id}`);
  }

  // --- Cajas y Bóvedas ---
  async getRegisters(branchId?: string): Promise<CashRegister[]> {
    const res = await apiClient.get<CashRegister[]>('/cash/registers', {
      params: branchId ? { branchId } : undefined,
    });
    return res.data;
  }

  async createRegister(payload: CreateCashRegisterPayload): Promise<CashRegister> {
    const res = await apiClient.post<CashRegister>('/cash/registers', payload);
    return res.data;
  }

  async updateRegister(
    id: string,
    payload: Partial<CreateCashRegisterPayload>,
  ): Promise<CashRegister> {
    const res = await apiClient.patch<CashRegister>(`/cash/registers/${id}`, payload);
    return res.data;
  }

  async updateRegisterStatus(id: string, status: CashRegisterStatus): Promise<CashRegister> {
    const res = await apiClient.patch<CashRegister>(`/cash/registers/${id}/status`, { status });
    return res.data;
  }

  async deleteRegister(id: string): Promise<void> {
    await apiClient.delete(`/cash/registers/${id}`);
  }

  // --- Límites por Usuario y Moneda ---
  async getUserLimits(userId?: string): Promise<UserCurrencyLimit[]> {
    const res = await apiClient.get<UserCurrencyLimit[]>('/cash/user-limits', {
      params: userId ? { userId } : undefined,
    });
    return res.data;
  }

  async createUserLimit(payload: CreateUserCurrencyLimitPayload): Promise<UserCurrencyLimit> {
    const res = await apiClient.post<UserCurrencyLimit>('/cash/user-limits', payload);
    return res.data;
  }

  async updateUserLimit(
    id: string,
    payload: Partial<CreateUserCurrencyLimitPayload>,
  ): Promise<UserCurrencyLimit> {
    const res = await apiClient.patch<UserCurrencyLimit>(`/cash/user-limits/${id}`, payload);
    return res.data;
  }

  async deleteUserLimit(id: string): Promise<void> {
    await apiClient.delete(`/cash/user-limits/${id}`);
  }

  // --- Fase J2: Operaciones Diarias, Divisas y Traspasos ---
  async getTransactions(params?: {
    cashRegisterId?: string;
    branchId?: string;
    dateFrom?: string;
    dateTo?: string;
    operationType?: string;
    status?: string;
  }): Promise<CashTransaction[]> {
    const res = await apiClient.get<CashTransaction[]>('/cash/transactions', { params });
    return res.data;
  }

  async registerIncome(payload: CreateCashIncomeExpensePayload): Promise<CashTransaction> {
    const res = await apiClient.post<CashTransaction>('/cash/transactions/income', payload);
    return res.data;
  }

  async registerExpense(payload: CreateCashIncomeExpensePayload): Promise<CashTransaction> {
    const res = await apiClient.post<CashTransaction>('/cash/transactions/expense', payload);
    return res.data;
  }

  async executeFxExchange(payload: CreateFxExchangePayload): Promise<CashTransaction> {
    const res = await apiClient.post<CashTransaction>('/cash/transactions/fx-exchange', payload);
    return res.data;
  }

  async reverseTransaction(id: string, reason: string): Promise<CashTransaction> {
    const res = await apiClient.patch<CashTransaction>(`/cash/transactions/${id}/reverse`, {
      reason,
    });
    return res.data;
  }

  async getFxAuthorizations(status?: string): Promise<FxAuthorization[]> {
    const res = await apiClient.get<FxAuthorization[]>('/cash/fx-authorizations', {
      params: status ? { status } : undefined,
    });
    return res.data;
  }

  async createFxAuthorization(payload: CreateFxAuthorizationPayload): Promise<FxAuthorization> {
    const res = await apiClient.post<FxAuthorization>('/cash/fx-authorizations', payload);
    return res.data;
  }

  async getTransfers(status?: string): Promise<CashTransfer[]> {
    const res = await apiClient.get<CashTransfer[]>('/cash/transfers', {
      params: status ? { status } : undefined,
    });
    return res.data;
  }

  async initiateTransfer(payload: CreateCashTransferPayload): Promise<CashTransfer> {
    const res = await apiClient.post<CashTransfer>('/cash/transfers', payload);
    return res.data;
  }

  async acceptTransfer(id: string): Promise<CashTransfer> {
    const res = await apiClient.patch<CashTransfer>(`/cash/transfers/${id}/accept`);
    return res.data;
  }

  async rejectTransfer(id: string, reason: string): Promise<CashTransfer> {
    const res = await apiClient.patch<CashTransfer>(`/cash/transfers/${id}/reject`, { reason });
    return res.data;
  }

  // --- Fase J3: Arqueo, Cuadre, Cierre Diario y Posteo Contable ---
  async submitCashCount(payload: SubmitCashCountPayload): Promise<unknown> {
    const res = await apiClient.post('/cash/counts', payload);
    return res.data;
  }

  async approveCashCount(id: string): Promise<unknown> {
    const res = await apiClient.patch(`/cash/counts/${id}/approve`);
    return res.data;
  }

  async getReconciliationSummary(
    date: string,
    branchId?: string,
  ): Promise<CashReconciliationRow[]> {
    const res = await apiClient.get<CashReconciliationRow[]>('/cash/reconciliation', {
      params: { date, branchId: branchId || undefined },
    });
    return res.data;
  }

  async getClosures(branchId?: string): Promise<CashDayClosure[]> {
    const res = await apiClient.get<CashDayClosure[]>('/cash/closures', {
      params: branchId ? { branchId } : undefined,
    });
    return res.data;
  }

  async closeDay(businessDate: string, branchId: string): Promise<CashDayClosure> {
    const res = await apiClient.post<CashDayClosure>('/cash/closures/close', {
      businessDate,
      branchId,
    });
    return res.data;
  }

  async reopenDay(businessDate: string, branchId: string, reason: string): Promise<CashDayClosure> {
    const res = await apiClient.post<CashDayClosure>('/cash/closures/reopen', {
      businessDate,
      branchId,
      reason,
    });
    return res.data;
  }

  async postToAccounting(
    payload: ExecuteAccountingPostingPayload,
  ): Promise<CashAccountingPostingResult> {
    const res = await apiClient.post<CashAccountingPostingResult>(
      '/cash/closures/post-accounting',
      payload,
    );
    return res.data;
  }

  // --- Fase J4: Órdenes de Ventanilla y Reportes ---
  async getOrders(params?: {
    status?: string;
    sourceModule?: string;
    branchId?: string;
  }): Promise<TellerOrder[]> {
    const res = await apiClient.get<TellerOrder[]>('/cash/orders', { params });
    return res.data;
  }

  async createOrder(payload: CreateTellerOrderPayload): Promise<TellerOrder> {
    const res = await apiClient.post<TellerOrder>('/cash/orders', payload);
    return res.data;
  }

  async settleOrder(
    id: string,
    payload: { cashRegisterId: string; exchangeRate?: number; gloss?: string },
  ): Promise<TellerOrder> {
    const res = await apiClient.patch<TellerOrder>(`/cash/orders/${id}/settle`, payload);
    return res.data;
  }

  async cancelOrder(id: string, reason: string): Promise<TellerOrder> {
    const res = await apiClient.patch<TellerOrder>(`/cash/orders/${id}/cancel`, { reason });
    return res.data;
  }

  async getTransactionsReport(params?: {
    branchId?: string;
    cashRegisterId?: string;
    dateFrom?: string;
    dateTo?: string;
    operationType?: string;
    status?: string;
  }): Promise<CashTransaction[]> {
    const res = await apiClient.get<CashTransaction[]>('/cash/reports/transactions', { params });
    return res.data;
  }

  async getReversalsReport(params?: {
    branchId?: string;
    cashRegisterId?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<CashTransaction[]> {
    const res = await apiClient.get<CashTransaction[]>('/cash/reports/reversals', { params });
    return res.data;
  }

  async getBalancesSummary(branchId?: string): Promise<CashBalancesSummaryResponse> {
    const res = await apiClient.get<CashBalancesSummaryResponse>('/cash/reports/balances', {
      params: branchId ? { branchId } : undefined,
    });
    return res.data;
  }

  async exportReportExcel(
    reportType: 'transactions' | 'reversals' | 'balances' | 'parameters',
    params?: Record<string, string | undefined>,
  ): Promise<Blob> {
    const res = await apiClient.get(`/cash/reports/export/${reportType}/excel`, {
      params,
      responseType: 'blob',
    });
    return res.data as Blob;
  }
}

export const cashService = new CashService();
