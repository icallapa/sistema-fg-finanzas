import { computed, onMounted, reactive, ref } from 'vue';
import { Dialog, Notify } from 'quasar';
import type {
  Branch,
  CashReconciliationRow,
  CashRegister,
  CurrencyDenomination,
} from '@/models';
import { cashService } from '../services/cash.service';
import { branchService } from '@/modules/administration/branches/services/branch.service';
import { handleError } from '@/core/http/error-handler';

export function useCashReconciliationView() {
  const activeTab = ref<'count' | 'reconciliation'>('count');
  const loading = ref(false);
  const saving = ref(false);

  const today = new Date().toISOString().slice(0, 10);
  const countDate = ref(today);
  const selectedRegisterId = ref('');
  const selectedCurrency = ref<'BOB' | 'USD'>('BOB');
  const notes = ref('');

  const registers = ref<CashRegister[]>([]);
  const denominations = ref<CurrencyDenomination[]>([]);
  const quantities = reactive<Record<string, number>>({});

  // Supervisor tab
  const branches = ref<Branch[]>([]);
  const filterBranchId = ref<string | null>(null);
  const reconDate = ref(today);
  const reconciliationRows = ref<CashReconciliationRow[]>([]);

  const currencyOptions = [
    { label: 'BOB - Bolivianos', value: 'BOB' },
    { label: 'USD - Dólares Americanos', value: 'USD' },
  ];

  const registerOptions = computed(() =>
    registers.value
      .filter((r) => r.isActive)
      .map((r) => ({ label: `${r.code} - ${r.name}`, value: r.id })),
  );

  const branchOptions = computed(() =>
    branches.value.map((b) => ({ label: `${b.code} - ${b.name}`, value: b.id })),
  );

  const filteredDenominations = computed(() =>
    denominations.value.filter(
      (d) => d.isActive && d.currencyCode === selectedCurrency.value,
    ),
  );

  const totalCounted = computed(() => {
    let sum = 0;
    for (const d of filteredDenominations.value) {
      const qty = Number(quantities[d.id] || 0);
      sum += Number(d.value) * qty;
    }
    return Math.round(sum * 100) / 100;
  });

  async function loadCatalogs(): Promise<void> {
    try {
      const [regs, denoms, brs] = await Promise.all([
        cashService.getRegisters(),
        cashService.getDenominations(),
        branchService.getActive(),
      ]);
      registers.value = regs;
      denominations.value = denoms;
      branches.value = brs;

      for (const d of denoms) {
        if (quantities[d.id] === undefined) quantities[d.id] = 0;
      }
      if (!selectedRegisterId.value && regs.length > 0) {
        selectedRegisterId.value = regs[0]!.id;
      }
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function loadReconciliation(): Promise<void> {
    loading.value = true;
    try {
      reconciliationRows.value = await cashService.getReconciliationSummary(
        reconDate.value,
        filterBranchId.value || undefined,
      );
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  async function submitCount(): Promise<void> {
    if (!selectedRegisterId.value) {
      Notify.create({ type: 'warning', message: 'Seleccione una caja.' });
      return;
    }
    if (filteredDenominations.value.length === 0) {
      Notify.create({ type: 'warning', message: 'No existen cortes configurados para esta moneda.' });
      return;
    }

    saving.value = true;
    try {
      await cashService.submitCashCount({
        countDate: countDate.value,
        cashRegisterId: selectedRegisterId.value,
        currencyCode: selectedCurrency.value,
        notes: notes.value.trim() || undefined,
        denominations: filteredDenominations.value.map((d) => ({
          denominationId: d.id,
          quantity: Math.max(0, Math.floor(Number(quantities[d.id] || 0))),
        })),
      });
      Notify.create({
        type: 'positive',
        message: `Arqueo registrado (${selectedCurrency.value} ${formatMoney(totalCounted.value)}).`,
      });
      await loadReconciliation();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      saving.value = false;
    }
  }

  function approveCount(row: CashReconciliationRow): void {
    if (!row.countId) return;
    Dialog.create({
      title: 'Aprobar Cuadre de Caja',
      message: `¿Aprueba el arqueo de ${row.registerCode} (${row.currencyCode}) con diferencia ${formatMoney(row.difference ?? 0)}?`,
      cancel: true,
      persistent: true,
    }).onOk(async () => {
      try {
        await cashService.approveCashCount(row.countId!);
        Notify.create({ type: 'positive', message: 'Cuadre aprobado correctamente.' });
        await loadReconciliation();
      } catch (error: unknown) {
        handleError(error);
      }
    });
  }

  function formatMoney(value: number): string {
    return Number(value || 0).toLocaleString('es-BO', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  onMounted(() => {
    void loadCatalogs();
    void loadReconciliation();
  });

  return {
    activeTab,
    loading,
    saving,
    countDate,
    selectedRegisterId,
    selectedCurrency,
    notes,
    currencyOptions,
    registerOptions,
    branchOptions,
    filteredDenominations,
    quantities,
    totalCounted,
    filterBranchId,
    reconDate,
    reconciliationRows,
    loadReconciliation,
    submitCount,
    approveCount,
    formatMoney,
  };
}
