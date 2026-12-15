import { computed, onMounted, reactive, ref } from 'vue';
import { Dialog, Notify, type QForm } from 'quasar';
import type {
  Branch,
  CashAccountingPostingResult,
  CashDayClosure,
  VoucherType,
} from '@/models';
import { cashService } from '../services/cash.service';
import { branchService } from '@/modules/administration/branches/services/branch.service';
import { accountingService } from '@/modules/accounting/services/accounting.service';
import { handleError } from '@/core/http/error-handler';

export function useCashClosingView() {
  const activeTab = ref<'closure' | 'posting'>('closure');
  const loading = ref(false);
  const submitting = ref(false);

  const today = new Date().toISOString().slice(0, 10);
  const branches = ref<Branch[]>([]);
  const voucherTypes = ref<VoucherType[]>([]);
  const closures = ref<CashDayClosure[]>([]);

  const closureForm = reactive({
    businessDate: today,
    branchId: '',
  });

  const postingFormRef = ref<QForm | null>(null);
  const postingForm = reactive<{
    dateFrom: string;
    dateTo: string;
    voucherTypeId: string;
    exchangeRate: number;
    branchId: string | null;
    gloss: string;
  }>({
    dateFrom: today,
    dateTo: today,
    voucherTypeId: '',
    exchangeRate: 6.96,
    branchId: null,
    gloss: '',
  });
  const postingResult = ref<CashAccountingPostingResult | null>(null);

  const branchOptions = computed(() =>
    branches.value.map((b) => ({ label: `${b.code} - ${b.name}`, value: b.id })),
  );

  const voucherTypeOptions = computed(() =>
    voucherTypes.value.map((vt) => ({ label: `${vt.code} - ${vt.name}`, value: vt.id })),
  );

  async function loadCatalogs(): Promise<void> {
    try {
      const [brs, vts] = await Promise.all([
        branchService.getActive(),
        accountingService.getVoucherTypes(),
      ]);
      branches.value = brs;
      voucherTypes.value = vts.filter((vt) => vt.isActive);
      if (!closureForm.branchId && brs.length > 0) {
        closureForm.branchId = brs[0]!.id;
      }
      const defaultVt = voucherTypes.value.find((vt) => vt.code === 'TR' || vt.code === 'IN');
      if (defaultVt && !postingForm.voucherTypeId) {
        postingForm.voucherTypeId = defaultVt.id;
      }
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function loadClosures(): Promise<void> {
    loading.value = true;
    try {
      closures.value = await cashService.getClosures();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  function executeCloseDay(): void {
    if (!closureForm.branchId) {
      Notify.create({ type: 'warning', message: 'Seleccione una agencia.' });
      return;
    }
    Dialog.create({
      title: 'Confirmar Cierre Diario de Cajas',
      message: `Esta acción cerrará todas las cajas abiertas de la agencia seleccionada para la fecha ${closureForm.businessDate}. ¿Desea continuar?`,
      cancel: true,
      persistent: true,
      ok: { label: 'Ejecutar Cierre', color: 'negative' },
    }).onOk(async () => {
      submitting.value = true;
      try {
        await cashService.closeDay(closureForm.businessDate, closureForm.branchId);
        Notify.create({ type: 'positive', message: 'Cierre diario ejecutado correctamente.' });
        await loadClosures();
      } catch (error: unknown) {
        handleError(error);
      } finally {
        submitting.value = false;
      }
    });
  }

  function executeReopenDay(): void {
    if (!closureForm.branchId) {
      Notify.create({ type: 'warning', message: 'Seleccione una agencia.' });
      return;
    }
    Dialog.create({
      title: 'Habilitar / Reabrir Módulo de Cajas',
      message: `Indique el motivo para habilitar nuevamente el módulo de cajas en la fecha ${closureForm.businessDate}:`,
      prompt: { model: '', type: 'text', isValid: (val: string) => val.trim().length > 3 },
      cancel: true,
      persistent: true,
    }).onOk(async (reason: string) => {
      submitting.value = true;
      try {
        await cashService.reopenDay(closureForm.businessDate, closureForm.branchId, reason);
        Notify.create({ type: 'positive', message: 'Módulo de cajas habilitado nuevamente.' });
        await loadClosures();
      } catch (error: unknown) {
        handleError(error);
      } finally {
        submitting.value = false;
      }
    });
  }

  async function executeAccountingPosting(): Promise<void> {
    const valid = await postingFormRef.value?.validate();
    if (!valid) return;

    Dialog.create({
      title: 'Confirmar Posteo Contable de Cajas',
      message: `Se generará un comprobante contable automático en Contabilidad con todas las operaciones de caja pendientes entre ${postingForm.dateFrom} y ${postingForm.dateTo}. ¿Continuar?`,
      cancel: true,
      persistent: true,
    }).onOk(async () => {
      submitting.value = true;
      postingResult.value = null;
      try {
        const res = await cashService.postToAccounting({
          dateFrom: postingForm.dateFrom,
          dateTo: postingForm.dateTo,
          voucherTypeId: postingForm.voucherTypeId,
          exchangeRate: Number(postingForm.exchangeRate),
          branchId: postingForm.branchId || undefined,
          gloss: postingForm.gloss.trim() || undefined,
        });
        postingResult.value = res;
        Notify.create({
          type: 'positive',
          message: `Posteo contable generado: comprobante ${res.voucher.voucherNumber}.`,
        });
        await loadClosures();
      } catch (error: unknown) {
        handleError(error);
      } finally {
        submitting.value = false;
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
    void loadClosures();
  });

  return {
    activeTab,
    loading,
    submitting,
    branchOptions,
    voucherTypeOptions,
    closures,
    closureForm,
    postingFormRef,
    postingForm,
    postingResult,
    loadClosures,
    executeCloseDay,
    executeReopenDay,
    executeAccountingPosting,
    formatMoney,
  };
}
