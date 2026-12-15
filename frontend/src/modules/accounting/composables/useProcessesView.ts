import { computed, onMounted, reactive, ref } from 'vue';
import { Dialog, Notify, type QForm } from 'quasar';
import type {
  Account,
  Branch,
  FiscalYear,
  FiscalYearClosingExecutionResult,
  RevaluationExecutionResult,
  RevaluationRange,
  RevaluationType,
  VoucherType,
} from '@/models';
import { accountingService } from '../services/accounting.service';
import { branchService } from '@/modules/administration/branches/services/branch.service';
import { handleError } from '@/core/http/error-handler';

export function useProcessesView() {
  const activeTab = ref<'ranges' | 'revaluation' | 'closing'>('ranges');
  const loadingRanges = ref(false);
  const savingRange = ref(false);
  const runningRevaluation = ref(false);
  const runningClosing = ref(false);

  const ranges = ref<RevaluationRange[]>([]);
  const movementAccounts = ref<Account[]>([]);
  const voucherTypes = ref<VoucherType[]>([]);
  const fiscalYears = ref<FiscalYear[]>([]);
  const branches = ref<Branch[]>([]);

  // Dialog for Create/Edit Revaluation Range
  const rangeDialogVisible = ref(false);
  const editingRangeId = ref<string | null>(null);
  const rangeFormRef = ref<QForm | null>(null);
  const rangeForm = reactive<{
    code: string;
    description: string;
    accountCodeFrom: string;
    accountCodeTo: string;
    revaluationType: RevaluationType;
    counterpartAccountId: string;
    isActive: boolean;
  }>({
    code: '',
    description: '',
    accountCodeFrom: '',
    accountCodeTo: '',
    revaluationType: 'USD',
    counterpartAccountId: '',
    isActive: true,
  });

  // Form for Run Revaluation
  const revaluationFormRef = ref<QForm | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const revaluationForm = reactive<{
    revaluationDate: string;
    voucherTypeId: string;
    newExchangeRate: number;
    revaluationType: RevaluationType | null;
    branchId: string | null;
    gloss: string;
  }>({
    revaluationDate: today,
    voucherTypeId: '',
    newExchangeRate: 6.96,
    revaluationType: null,
    branchId: null,
    gloss: '',
  });
  const revaluationResult = ref<RevaluationExecutionResult | null>(null);

  // Form for Fiscal Year Closing
  const closingFormRef = ref<QForm | null>(null);
  const closingForm = reactive<{
    fiscalYearId: string;
    voucherTypeId: string;
    closingDate: string;
    exchangeRate: number;
    legalReservePercent: number;
    legalReserveAccountId: string | null;
    profitAccountId: string;
    lossAccountId: string;
    branchId: string | null;
    gloss: string;
  }>({
    fiscalYearId: '',
    voucherTypeId: '',
    closingDate: '',
    exchangeRate: 6.96,
    legalReservePercent: 10,
    legalReserveAccountId: null,
    profitAccountId: '',
    lossAccountId: '',
    branchId: null,
    gloss: '',
  });
  const closingResult = ref<FiscalYearClosingExecutionResult | null>(null);

  const openFiscalYears = computed(() =>
    fiscalYears.value.filter((fy) => fy.status === 'OPEN'),
  );

  const accountOptions = computed(() =>
    movementAccounts.value.map((a) => ({
      label: `${a.code} - ${a.name}`,
      value: a.id,
    })),
  );

  const voucherTypeOptions = computed(() =>
    voucherTypes.value.map((vt) => ({
      label: `${vt.code} - ${vt.name}`,
      value: vt.id,
    })),
  );

  const branchOptions = computed(() =>
    branches.value.map((b) => ({
      label: `${b.code} - ${b.name}`,
      value: b.id,
    })),
  );

  const fiscalYearOptions = computed(() =>
    openFiscalYears.value.map((fy) => ({
      label: `${fy.name} (${fy.startDate} al ${fy.endDate})`,
      value: fy.id,
    })),
  );

  const revaluationTypeOptions: Array<{ label: string; value: RevaluationType }> = [
    { label: 'USD - Diferencia de Cambio', value: 'USD' },
    { label: 'UFV - Actualización UFV', value: 'UFV' },
    { label: 'AITB - Ajuste por Inflación', value: 'AITB' },
  ];

  async function loadCatalogs(): Promise<void> {
    try {
      const [accountsRes, vtRes, fyRes, brRes] = await Promise.all([
        accountingService.getAccounts({ accountType: 'MOVEMENT' }),
        accountingService.getVoucherTypes(),
        accountingService.getFiscalYears(),
        branchService.getActive(),
      ]);
      movementAccounts.value = accountsRes.filter((a) => a.isActive);
      voucherTypes.value = vtRes.filter((vt) => vt.isActive);
      fiscalYears.value = fyRes;
      branches.value = brRes;

      const defaultTr = voucherTypes.value.find((vt) => vt.code === 'TR' || vt.code === 'AJU');
      if (defaultTr && !revaluationForm.voucherTypeId) {
        revaluationForm.voucherTypeId = defaultTr.id;
      }
      const defaultCie = voucherTypes.value.find((vt) => vt.code === 'CIE');
      if (defaultCie && !closingForm.voucherTypeId) {
        closingForm.voucherTypeId = defaultCie.id;
      }
      const firstOpenFy = openFiscalYears.value[0];
      if (firstOpenFy && !closingForm.fiscalYearId) {
        closingForm.fiscalYearId = firstOpenFy.id;
        closingForm.closingDate = firstOpenFy.endDate;
      }
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function loadRanges(): Promise<void> {
    loadingRanges.value = true;
    try {
      ranges.value = await accountingService.getRevaluationRanges();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loadingRanges.value = false;
    }
  }

  function openCreateRangeDialog(): void {
    editingRangeId.value = null;
    rangeForm.code = '';
    rangeForm.description = '';
    rangeForm.accountCodeFrom = '';
    rangeForm.accountCodeTo = '';
    rangeForm.revaluationType = 'USD';
    rangeForm.counterpartAccountId = '';
    rangeForm.isActive = true;
    rangeDialogVisible.value = true;
  }

  function openEditRangeDialog(range: RevaluationRange): void {
    editingRangeId.value = range.id;
    rangeForm.code = range.code;
    rangeForm.description = range.description;
    rangeForm.accountCodeFrom = range.accountCodeFrom;
    rangeForm.accountCodeTo = range.accountCodeTo;
    rangeForm.revaluationType = range.revaluationType;
    rangeForm.counterpartAccountId = range.counterpartAccountId;
    rangeForm.isActive = range.isActive;
    rangeDialogVisible.value = true;
  }

  async function saveRange(): Promise<void> {
    const valid = await rangeFormRef.value?.validate();
    if (!valid) return;

    savingRange.value = true;
    try {
      const payload = {
        code: rangeForm.code.trim().toUpperCase(),
        description: rangeForm.description.trim(),
        accountCodeFrom: rangeForm.accountCodeFrom.trim(),
        accountCodeTo: rangeForm.accountCodeTo.trim(),
        revaluationType: rangeForm.revaluationType,
        counterpartAccountId: rangeForm.counterpartAccountId,
        isActive: rangeForm.isActive,
      };
      if (editingRangeId.value) {
        await accountingService.updateRevaluationRange(editingRangeId.value, payload);
        Notify.create({ type: 'positive', message: 'Rango de revalúo actualizado correctamente.' });
      } else {
        await accountingService.createRevaluationRange(payload);
        Notify.create({ type: 'positive', message: 'Rango de revalúo creado correctamente.' });
      }
      rangeDialogVisible.value = false;
      await loadRanges();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      savingRange.value = false;
    }
  }

  function confirmDeleteRange(range: RevaluationRange): void {
    Dialog.create({
      title: 'Eliminar Rango de Revalúo',
      message: `¿Desea eliminar el rango "${range.code} - ${range.description}"?`,
      cancel: true,
      persistent: true,
    }).onOk(async () => {
      try {
        await accountingService.deleteRevaluationRange(range.id);
        Notify.create({ type: 'positive', message: 'Rango eliminado correctamente.' });
        await loadRanges();
      } catch (error: unknown) {
        handleError(error);
      }
    });
  }

  async function executeRevaluation(): Promise<void> {
    const valid = await revaluationFormRef.value?.validate();
    if (!valid) return;

    Dialog.create({
      title: 'Confirmar Ejecución de Revalúo',
      message: `Se calcularán las diferencias de cambio/revalúo al ${revaluationForm.revaluationDate} con T/C ${revaluationForm.newExchangeRate} y se contabilizará un comprobante automático. ¿Desea continuar?`,
      cancel: true,
      persistent: true,
    }).onOk(async () => {
      runningRevaluation.value = true;
      revaluationResult.value = null;
      try {
        const res = await accountingService.runRevaluation({
          revaluationDate: revaluationForm.revaluationDate,
          voucherTypeId: revaluationForm.voucherTypeId,
          newExchangeRate: Number(revaluationForm.newExchangeRate),
          revaluationType: revaluationForm.revaluationType || undefined,
          branchId: revaluationForm.branchId || undefined,
          gloss: revaluationForm.gloss.trim() || undefined,
        });
        revaluationResult.value = res;
        Notify.create({
          type: 'positive',
          message: `Revalúo contabilizado en comprobante ${res.voucher.voucherNumber}.`,
        });
      } catch (error: unknown) {
        handleError(error);
      } finally {
        runningRevaluation.value = false;
      }
    });
  }

  function onSelectClosingFiscalYear(fyId: string): void {
    const fy = fiscalYears.value.find((f) => f.id === fyId);
    if (fy) {
      closingForm.closingDate = fy.endDate;
    }
  }

  async function executeFiscalYearClosing(): Promise<void> {
    const valid = await closingFormRef.value?.validate();
    if (!valid) return;

    const fy = fiscalYears.value.find((f) => f.id === closingForm.fiscalYearId);
    Dialog.create({
      title: 'Confirmar Cierre de Gestión Anual',
      message: `ATENCIÓN: Esta acción saldará todas las cuentas de Ingresos y Gastos de la gestión "${fy?.name || ''}", contabilizará el asiento de cierre y cerrará los 12 períodos mensuales. ¿Confirma la ejecución?`,
      cancel: true,
      persistent: true,
      ok: { label: 'Ejecutar Cierre', color: 'negative' },
    }).onOk(async () => {
      runningClosing.value = true;
      closingResult.value = null;
      try {
        const res = await accountingService.runFiscalYearClosing({
          fiscalYearId: closingForm.fiscalYearId,
          voucherTypeId: closingForm.voucherTypeId,
          closingDate: closingForm.closingDate || undefined,
          exchangeRate: Number(closingForm.exchangeRate),
          legalReservePercent: Number(closingForm.legalReservePercent || 0),
          legalReserveAccountId: closingForm.legalReserveAccountId || undefined,
          profitAccountId: closingForm.profitAccountId,
          lossAccountId: closingForm.lossAccountId,
          branchId: closingForm.branchId || undefined,
          gloss: closingForm.gloss.trim() || undefined,
        });
        closingResult.value = res;
        Notify.create({
          type: 'positive',
          message: `Cierre de gestión completado. Comprobante ${res.voucher.voucherNumber}.`,
        });
        await loadCatalogs();
      } catch (error: unknown) {
        handleError(error);
      } finally {
        runningClosing.value = false;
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
    void loadRanges();
  });

  return {
    activeTab,
    loadingRanges,
    savingRange,
    runningRevaluation,
    runningClosing,
    ranges,
    accountOptions,
    voucherTypeOptions,
    branchOptions,
    fiscalYearOptions,
    revaluationTypeOptions,
    rangeDialogVisible,
    editingRangeId,
    rangeFormRef,
    rangeForm,
    revaluationFormRef,
    revaluationForm,
    revaluationResult,
    closingFormRef,
    closingForm,
    closingResult,
    loadRanges,
    openCreateRangeDialog,
    openEditRangeDialog,
    saveRange,
    confirmDeleteRange,
    executeRevaluation,
    onSelectClosingFiscalYear,
    executeFiscalYearClosing,
    formatMoney,
  };
}
