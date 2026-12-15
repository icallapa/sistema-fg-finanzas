import { computed, onMounted, ref } from 'vue';
import type {
  Branch,
  CashBalancesSummaryResponse,
  CashCurrencyParam,
  CashMovementType,
  CashTransaction,
} from '@/models';
import { cashService } from '../services/cash.service';
import { branchService } from '@/modules/administration/branches/services/branch.service';
import { handleError } from '@/core/http/error-handler';

export function useCashReportsView() {
  const activeTab = ref<'transactions' | 'reversals' | 'balances' | 'parameters'>('transactions');
  const loading = ref(false);

  const today = new Date().toISOString().slice(0, 10);
  const firstDay = `${today.slice(0, 8)}01`;
  const dateFrom = ref(firstDay);
  const dateTo = ref(today);
  const branchId = ref<string | null>(null);

  const branches = ref<Branch[]>([]);
  const transactions = ref<CashTransaction[]>([]);
  const reversals = ref<CashTransaction[]>([]);
  const balances = ref<CashBalancesSummaryResponse | null>(null);
  const movementTypes = ref<CashMovementType[]>([]);
  const currencyParams = ref<CashCurrencyParam[]>([]);

  const branchOptions = computed(() =>
    branches.value.map((b) => ({ label: `${b.code} - ${b.name}`, value: b.id })),
  );

  async function loadBranches(): Promise<void> {
    try {
      branches.value = await branchService.getActive();
    } catch {
      branches.value = [];
    }
  }

  async function loadReport(): Promise<void> {
    loading.value = true;
    try {
      const params = {
        dateFrom: dateFrom.value || undefined,
        dateTo: dateTo.value || undefined,
        branchId: branchId.value || undefined,
      };
      if (activeTab.value === 'transactions') {
        transactions.value = await cashService.getTransactionsReport(params);
      } else if (activeTab.value === 'reversals') {
        reversals.value = await cashService.getReversalsReport(params);
      } else if (activeTab.value === 'balances') {
        balances.value = await cashService.getBalancesSummary(branchId.value || undefined);
      } else {
        const [movs, currs] = await Promise.all([
          cashService.getMovementTypes(),
          cashService.getCurrencyParams(),
        ]);
        movementTypes.value = movs;
        currencyParams.value = currs;
      }
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  async function exportExcel(): Promise<void> {
    try {
      const blob = await cashService.exportReportExcel(activeTab.value, {
        dateFrom: dateFrom.value || undefined,
        dateTo: dateTo.value || undefined,
        branchId: branchId.value || undefined,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cajas-${activeTab.value}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error: unknown) {
      handleError(error);
    }
  }

  function formatMoney(value: number): string {
    return Number(value || 0).toLocaleString('es-BO', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  onMounted(() => {
    void loadBranches();
    void loadReport();
  });

  return {
    activeTab,
    loading,
    dateFrom,
    dateTo,
    branchId,
    branchOptions,
    transactions,
    reversals,
    balances,
    movementTypes,
    currencyParams,
    loadReport,
    exportExcel,
    formatMoney,
  };
}
