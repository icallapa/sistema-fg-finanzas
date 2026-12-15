import { ref, onMounted } from 'vue';
import type {
  Branch,
  FinancialStatementResponse,
  TrialBalanceResponse,
} from '@/models';
import { accountingService } from '../services/accounting.service';
import { branchService } from '@/modules/administration/branches/services/branch.service';
import { handleError } from '@/core/http/error-handler';

export function useFinancialStatementsView() {
  const activeTab = ref<'trial-balance' | 'balance-sheet' | 'income-statement' | 'order-contingent'>('trial-balance');
  const loading = ref(false);

  const year = new Date().getFullYear();
  const dateFrom = ref(`${year}-01-01`);
  const dateTo = ref(`${year}-12-31`);
  const currency = ref<'BOB' | 'USD'>('BOB');
  const branchId = ref<string | null>(null);
  const maxLevel = ref(5);

  const branches = ref<Branch[]>([]);
  const trialBalance = ref<TrialBalanceResponse | null>(null);
  const statementData = ref<FinancialStatementResponse | null>(null);

  async function loadBranches(): Promise<void> {
    try {
      branches.value = await branchService.getActive();
    } catch {
      branches.value = [];
    }
  }

  async function generateStatement(): Promise<void> {
    loading.value = true;
    try {
      const params = {
        dateFrom: dateFrom.value || undefined,
        dateTo: dateTo.value || undefined,
        currency: currency.value,
        branchId: branchId.value || undefined,
        maxLevel: maxLevel.value,
      };
      if (activeTab.value === 'trial-balance') {
        trialBalance.value = await accountingService.getTrialBalance(params);
      } else if (activeTab.value === 'balance-sheet') {
        statementData.value = await accountingService.getBalanceSheet(params);
      } else if (activeTab.value === 'income-statement') {
        statementData.value = await accountingService.getIncomeStatement(params);
      } else {
        statementData.value = await accountingService.getOrderContingent(params);
      }
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  async function exportExcel(): Promise<void> {
    if (activeTab.value === 'order-contingent') return;
    try {
      const blob = await accountingService.exportReportExcel(activeTab.value, {
        dateFrom: dateFrom.value || undefined,
        dateTo: dateTo.value || undefined,
        currency: currency.value,
        branchId: branchId.value || undefined,
        maxLevel: maxLevel.value,
      });
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${activeTab.value}_${dateTo.value}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  onMounted(async () => {
    await loadBranches();
    await generateStatement();
  });

  return {
    activeTab,
    loading,
    dateFrom,
    dateTo,
    currency,
    branchId,
    maxLevel,
    branches,
    trialBalance,
    statementData,
    generateStatement,
    exportExcel,
  };
}
