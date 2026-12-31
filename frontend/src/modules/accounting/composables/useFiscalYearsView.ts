import { ref, computed, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import type { AccountingPeriod, FiscalYear, PeriodStatus } from '@/models';
import { accountingService } from '../services/accounting.service';
import { handleError, notifySuccess } from '@/core/http/error-handler';

export function useFiscalYearsView() {
  const $q = useQuasar();
  const fiscalYears = ref<FiscalYear[]>([]);
  const selectedYearId = ref<string | null>(null);
  const loading = ref(false);

  const selectedYear = computed(
    () => fiscalYears.value.find((fy) => fy.id === selectedYearId.value) ?? fiscalYears.value[0] ?? null,
  );

  const yearOptions = computed(() =>
    fiscalYears.value.map((fy) => ({
      label: `${fy.name}${fy.isCurrent ? ' (Vigente)' : ''}`,
      value: fy.id,
    })),
  );

  async function loadFiscalYears(): Promise<void> {
    loading.value = true;
    try {
      fiscalYears.value = await accountingService.getFiscalYears();
      if (!selectedYearId.value && fiscalYears.value.length > 0) {
        const current = fiscalYears.value.find((fy) => fy.isCurrent) ?? fiscalYears.value[0];
        selectedYearId.value = current.id;
      }
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  function promptNewYear(): void {
    const nextYear =
      fiscalYears.value.length > 0
        ? Math.max(...fiscalYears.value.map((f) => f.year)) + 1
        : new Date().getFullYear();

    $q.dialog({
      title: 'Nueva Gestión Contable',
      message: 'Ingrese el año de la nueva gestión (se crearán automáticamente sus 12 períodos mensuales):',
      prompt: {
        model: String(nextYear),
        type: 'number',
      },
      cancel: { flat: true, color: 'grey-7' },
      ok: { unelevated: true, color: 'primary', label: 'Crear Gestión' },
      persistent: true,
    }).onOk((val: string) => {
      void createYear(Number(val));
    });
  }

  async function createYear(year: number): Promise<void> {
    try {
      const created = await accountingService.createFiscalYear({ year });
      notifySuccess(`Gestión ${year} creada con sus 12 períodos mensuales`);
      await loadFiscalYears();
      selectedYearId.value = created.id;
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function setCurrentYear(): Promise<void> {
    if (!selectedYear.value) return;
    try {
      await accountingService.setCurrentFiscalYear(selectedYear.value.id);
      notifySuccess(`${selectedYear.value.name} establecida como gestión vigente`);
      await loadFiscalYears();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  const statusLabels: Record<PeriodStatus, string> = {
    OPEN: 'Abierto',
    CLOSED: 'Cerrado',
    REOPENED: 'Reabierto',
  };

  function formatDate(iso: string): string {
    if (!iso) return '';
    const parts = iso.slice(0, 10).split('-');
    if (parts.length !== 3) return iso;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  async function togglePeriodStatus(period: AccountingPeriod, nextStatus: PeriodStatus): Promise<void> {
    try {
      await accountingService.updatePeriodStatus(period.id, nextStatus);
      notifySuccess(`Período "${period.name}" actualizado a ${statusLabels[nextStatus]}`);
      await loadFiscalYears();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  onMounted(() => {
    void loadFiscalYears();
  });

  return {
    fiscalYears,
    selectedYearId,
    selectedYear,
    yearOptions,
    loading,
    promptNewYear,
    setCurrentYear,
    togglePeriodStatus,
    formatDate,
  };
}
