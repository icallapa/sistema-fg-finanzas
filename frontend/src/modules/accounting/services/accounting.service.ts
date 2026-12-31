import { apiClient } from '@/core/http/api.client';
import type {
  Account,
  AccountImportResult,
  AccountStructureLevel,
  AccountingOperationTemplate,
  AccountingPeriod,
  AccountingReportQuery,
  AccountingVoucher,
  AnalysisConcept,
  AnalysisType,
  CorrelativityReportItem,
  CreateAccountPayload,
  CreateOperationTemplatePayload,
  CreateRevaluationRangePayload,
  CreateVoucherPayload,
  Currency,
  ExchangeRate,
  FinancialStatementResponse,
  FiscalYear,
  FiscalYearClosingExecutionResult,
  JournalBookResponse,
  LedgerBookResponse,
  NumberingMode,
  PaginatedResponse,
  PaginationParams,
  PeriodStatus,
  RevaluationExecutionResult,
  RevaluationRange,
  RunFiscalYearClosingPayload,
  RunRevaluationPayload,
  TrialBalanceResponse,
  UpdateAccountStructurePayload,
  VoucherType,
} from '@/models';

class AccountingService {
  // --- Plan de Cuentas ---
  async getAccounts(params?: {
    search?: string;
    accountGroup?: string;
    accountType?: string;
  }): Promise<Account[]> {
    const res = await apiClient.get<Account[]>('/accounting/accounts', { params });
    return res.data;
  }

  async createAccount(payload: CreateAccountPayload): Promise<Account> {
    const res = await apiClient.post<Account>('/accounting/accounts', payload);
    return res.data;
  }

  async updateAccount(id: string, payload: Partial<CreateAccountPayload>): Promise<Account> {
    const res = await apiClient.patch<Account>(`/accounting/accounts/${id}`, payload);
    return res.data;
  }

  async deleteAccount(id: string): Promise<void> {
    await apiClient.delete(`/accounting/accounts/${id}`);
  }

  async exportAccountsExcel(): Promise<Blob> {
    const res = await apiClient.get('/accounting/accounts/export/excel', {
      responseType: 'blob',
    });
    return res.data as Blob;
  }

  async importAccountsExcel(file: File): Promise<AccountImportResult> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post<AccountImportResult>(
      '/accounting/accounts/import/excel',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return res.data;
  }

  // --- Monedas y Tipos de Cambio ---
  async getCurrencies(): Promise<Currency[]> {
    const res = await apiClient.get<Currency[]>('/accounting/currencies');
    return res.data;
  }

  async createCurrency(payload: {
    code: string;
    name: string;
    symbol: string;
    isBase?: boolean;
    isActive?: boolean;
  }): Promise<Currency> {
    const res = await apiClient.post<Currency>('/accounting/currencies', payload);
    return res.data;
  }

  async updateCurrency(
    id: string,
    payload: {
      name?: string;
      symbol?: string;
      isActive?: boolean;
    },
  ): Promise<Currency> {
    const res = await apiClient.patch<Currency>(`/accounting/currencies/${id}`, payload);
    return res.data;
  }

  async deleteCurrency(id: string): Promise<void> {
    await apiClient.delete(`/accounting/currencies/${id}`);
  }

  async getExchangeRates(currencyId?: string): Promise<ExchangeRate[]> {
    const res = await apiClient.get<ExchangeRate[]>('/accounting/exchange-rates', {
      params: currencyId ? { currencyId } : undefined,
    });
    return res.data;
  }

  async upsertExchangeRate(payload: {
    currencyId: string;
    rateDate: string;
    officialRate: number;
    buyRate?: number | null;
    sellRate?: number | null;
  }): Promise<ExchangeRate> {
    const res = await apiClient.post<ExchangeRate>('/accounting/exchange-rates', payload);
    return res.data;
  }

  async deleteExchangeRate(id: string): Promise<void> {
    await apiClient.delete(`/accounting/exchange-rates/${id}`);
  }

  // --- Gestiones y Períodos ---
  async getFiscalYears(): Promise<FiscalYear[]> {
    const res = await apiClient.get<FiscalYear[]>('/accounting/fiscal-years');
    return res.data;
  }

  async createFiscalYear(payload: {
    year: number;
    name?: string;
    isCurrent?: boolean;
  }): Promise<FiscalYear> {
    const res = await apiClient.post<FiscalYear>('/accounting/fiscal-years', payload);
    return res.data;
  }

  async setCurrentFiscalYear(id: string): Promise<FiscalYear> {
    const res = await apiClient.patch<FiscalYear>(`/accounting/fiscal-years/${id}/set-current`);
    return res.data;
  }

  async updatePeriodStatus(periodId: string, status: PeriodStatus): Promise<AccountingPeriod> {
    const res = await apiClient.patch<AccountingPeriod>(
      `/accounting/periods/${periodId}/status`,
      { status },
    );
    return res.data;
  }

  // --- Parámetros: Tipos de Comprobante y Análisis Adicional ---
  async getVoucherTypes(): Promise<VoucherType[]> {
    const res = await apiClient.get<VoucherType[]>('/accounting/voucher-types');
    return res.data;
  }

  async createVoucherType(payload: {
    code: string;
    name: string;
    numberingMode: NumberingMode;
    isActive?: boolean;
  }): Promise<VoucherType> {
    const res = await apiClient.post<VoucherType>('/accounting/voucher-types', payload);
    return res.data;
  }

  async updateVoucherType(
    id: string,
    payload: Partial<{ name: string; numberingMode: NumberingMode; isActive: boolean }>,
  ): Promise<VoucherType> {
    const res = await apiClient.patch<VoucherType>(`/accounting/voucher-types/${id}`, payload);
    return res.data;
  }

  async deleteVoucherType(id: string): Promise<void> {
    await apiClient.delete(`/accounting/voucher-types/${id}`);
  }

  async getAnalysisTypes(): Promise<AnalysisType[]> {
    const res = await apiClient.get<AnalysisType[]>('/accounting/analysis-types');
    return res.data;
  }

  async createAnalysisType(payload: {
    code: string;
    name: string;
    description?: string;
    isActive?: boolean;
  }): Promise<AnalysisType> {
    const res = await apiClient.post<AnalysisType>('/accounting/analysis-types', payload);
    return res.data;
  }

  async updateAnalysisType(
    id: string,
    payload: Partial<{ name: string; description?: string; isActive: boolean }>,
  ): Promise<AnalysisType> {
    const res = await apiClient.patch<AnalysisType>(`/accounting/analysis-types/${id}`, payload);
    return res.data;
  }

  async deleteAnalysisType(id: string): Promise<void> {
    await apiClient.delete(`/accounting/analysis-types/${id}`);
  }

  async createAnalysisConcept(payload: {
    analysisTypeId: string;
    code: string;
    name: string;
    isActive?: boolean;
  }): Promise<AnalysisConcept> {
    const res = await apiClient.post<AnalysisConcept>('/accounting/analysis-concepts', payload);
    return res.data;
  }

  async updateAnalysisConcept(
    id: string,
    payload: Partial<{ name: string; isActive: boolean }>,
  ): Promise<AnalysisConcept> {
    const res = await apiClient.patch<AnalysisConcept>(`/accounting/analysis-concepts/${id}`, payload);
    return res.data;
  }

  async deleteAnalysisConcept(id: string): Promise<void> {
    await apiClient.delete(`/accounting/analysis-concepts/${id}`);
  }

  // --- Comprobantes Contables ---
  async getVouchers(
    params: PaginationParams & {
      status?: string;
      voucherTypeId?: string;
      branchId?: string;
      dateFrom?: string;
      dateTo?: string;
    },
  ): Promise<PaginatedResponse<AccountingVoucher>> {
    const res = await apiClient.get<PaginatedResponse<AccountingVoucher>>(
      '/accounting/vouchers',
      { params },
    );
    return res.data;
  }

  async getVoucherById(id: string): Promise<AccountingVoucher> {
    const res = await apiClient.get<AccountingVoucher>(`/accounting/vouchers/${id}`);
    return res.data;
  }

  async createVoucher(payload: CreateVoucherPayload): Promise<AccountingVoucher> {
    const res = await apiClient.post<AccountingVoucher>('/accounting/vouchers', payload);
    return res.data;
  }

  async updateVoucher(
    id: string,
    payload: Partial<CreateVoucherPayload>,
  ): Promise<AccountingVoucher> {
    const res = await apiClient.patch<AccountingVoucher>(`/accounting/vouchers/${id}`, payload);
    return res.data;
  }

  async postVoucher(id: string): Promise<AccountingVoucher> {
    const res = await apiClient.patch<AccountingVoucher>(`/accounting/vouchers/${id}/post`);
    return res.data;
  }

  async voidVoucher(id: string, reason: string): Promise<AccountingVoucher> {
    const res = await apiClient.patch<AccountingVoucher>(`/accounting/vouchers/${id}/void`, {
      reason,
    });
    return res.data;
  }

  async getCorrelativityCheck(): Promise<CorrelativityReportItem[]> {
    const res = await apiClient.get<CorrelativityReportItem[]>(
      '/accounting/vouchers/correlativity',
    );
    return res.data;
  }

  // --- Plantillas Automáticas ---
  async getOperationTemplates(): Promise<AccountingOperationTemplate[]> {
    const res = await apiClient.get<AccountingOperationTemplate[]>(
      '/accounting/operation-templates',
    );
    return res.data;
  }

  async createOperationTemplate(
    payload: CreateOperationTemplatePayload,
  ): Promise<AccountingOperationTemplate> {
    const res = await apiClient.post<AccountingOperationTemplate>(
      '/accounting/operation-templates',
      payload,
    );
    return res.data;
  }

  async updateOperationTemplate(
    id: string,
    payload: Partial<CreateOperationTemplatePayload>,
  ): Promise<AccountingOperationTemplate> {
    const res = await apiClient.patch<AccountingOperationTemplate>(
      `/accounting/operation-templates/${id}`,
      payload,
    );
    return res.data;
  }

  // --- Libros y Estados Financieros ---
  async getJournalBook(params: AccountingReportQuery): Promise<JournalBookResponse> {
    const res = await apiClient.get<JournalBookResponse>('/accounting/reports/journal', { params });
    return res.data;
  }

  async getLedgerBook(params: AccountingReportQuery): Promise<LedgerBookResponse> {
    const res = await apiClient.get<LedgerBookResponse>('/accounting/reports/ledger', { params });
    return res.data;
  }

  async getTrialBalance(params: AccountingReportQuery): Promise<TrialBalanceResponse> {
    const res = await apiClient.get<TrialBalanceResponse>('/accounting/reports/trial-balance', {
      params,
    });
    return res.data;
  }

  async getBalanceSheet(params: AccountingReportQuery): Promise<FinancialStatementResponse> {
    const res = await apiClient.get<FinancialStatementResponse>(
      '/accounting/reports/balance-sheet',
      { params },
    );
    return res.data;
  }

  async getIncomeStatement(params: AccountingReportQuery): Promise<FinancialStatementResponse> {
    const res = await apiClient.get<FinancialStatementResponse>(
      '/accounting/reports/income-statement',
      { params },
    );
    return res.data;
  }

  async getOrderContingent(params: AccountingReportQuery): Promise<FinancialStatementResponse> {
    const res = await apiClient.get<FinancialStatementResponse>(
      '/accounting/reports/order-contingent',
      { params },
    );
    return res.data;
  }

  async exportReportExcel(
    reportType: 'journal' | 'trial-balance' | 'balance-sheet' | 'income-statement',
    params: AccountingReportQuery,
  ): Promise<Blob> {
    const res = await apiClient.get(`/accounting/reports/export/${reportType}/excel`, {
      params,
      responseType: 'blob',
    });
    return res.data as Blob;
  }

  // --- Fase C4: Procesos Especiales y Cierres ---
  async getRevaluationRanges(): Promise<RevaluationRange[]> {
    const res = await apiClient.get<RevaluationRange[]>('/accounting/revaluation-ranges');
    return res.data;
  }

  async createRevaluationRange(
    payload: CreateRevaluationRangePayload,
  ): Promise<RevaluationRange> {
    const res = await apiClient.post<RevaluationRange>('/accounting/revaluation-ranges', payload);
    return res.data;
  }

  async updateRevaluationRange(
    id: string,
    payload: Partial<CreateRevaluationRangePayload>,
  ): Promise<RevaluationRange> {
    const res = await apiClient.patch<RevaluationRange>(
      `/accounting/revaluation-ranges/${id}`,
      payload,
    );
    return res.data;
  }

  async deleteRevaluationRange(id: string): Promise<void> {
    await apiClient.delete(`/accounting/revaluation-ranges/${id}`);
  }

  async runRevaluation(payload: RunRevaluationPayload): Promise<RevaluationExecutionResult> {
    const res = await apiClient.post<RevaluationExecutionResult>(
      '/accounting/processes/revaluation',
      payload,
    );
    return res.data;
  }

  async runFiscalYearClosing(
    payload: RunFiscalYearClosingPayload,
  ): Promise<FiscalYearClosingExecutionResult> {
    const res = await apiClient.post<FiscalYearClosingExecutionResult>(
      '/accounting/processes/fiscal-year-close',
      payload,
    );
    return res.data;
  }

  // --- Estructura Oficial del Plan de Cuentas ---
  async getAccountStructure(): Promise<AccountStructureLevel[]> {
    const res = await apiClient.get<AccountStructureLevel[]>('/accounting/account-structure');
    return res.data;
  }

  async updateAccountStructure(
    payload: UpdateAccountStructurePayload,
  ): Promise<AccountStructureLevel[]> {
    const res = await apiClient.put<AccountStructureLevel[]>(
      '/accounting/account-structure',
      payload,
    );
    return res.data;
  }
}

export const accountingService = new AccountingService();
