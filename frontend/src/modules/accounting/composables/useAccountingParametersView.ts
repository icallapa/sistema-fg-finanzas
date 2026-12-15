import { ref, onMounted } from 'vue';
import type { AnalysisType, NumberingMode, VoucherType } from '@/models';
import { accountingService } from '../services/accounting.service';
import { handleError, notifySuccess } from '@/core/http/error-handler';

export function useAccountingParametersView() {
  const activeTab = ref('voucher-types');
  const voucherTypes = ref<VoucherType[]>([]);
  const analysisTypes = ref<AnalysisType[]>([]);
  const loading = ref(false);

  const vtForm = ref({
    code: '',
    name: '',
    numberingMode: 'MONTHLY' as NumberingMode,
  });

  const atForm = ref({
    code: '',
    name: '',
    description: '',
  });

  const conceptForm = ref({
    analysisTypeId: '',
    code: '',
    name: '',
  });

  async function loadAll(): Promise<void> {
    loading.value = true;
    try {
      const [vts, ats] = await Promise.all([
        accountingService.getVoucherTypes(),
        accountingService.getAnalysisTypes(),
      ]);
      voucherTypes.value = vts;
      analysisTypes.value = ats;
      if (!conceptForm.value.analysisTypeId && ats.length > 0) {
        conceptForm.value.analysisTypeId = ats[0].id;
      }
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  async function createVoucherType(): Promise<void> {
    if (!vtForm.value.code.trim() || !vtForm.value.name.trim()) return;
    try {
      await accountingService.createVoucherType(vtForm.value);
      notifySuccess('Tipo de comprobante registrado');
      vtForm.value = { code: '', name: '', numberingMode: 'MONTHLY' };
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function toggleNumberingMode(vt: VoucherType): Promise<void> {
    const next: NumberingMode = vt.numberingMode === 'MONTHLY' ? 'ANNUAL' : 'MONTHLY';
    try {
      await accountingService.updateVoucherType(vt.id, { numberingMode: next });
      notifySuccess(`Numeración de ${vt.code} cambiada a ${next}`);
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function createAnalysisType(): Promise<void> {
    if (!atForm.value.code.trim() || !atForm.value.name.trim()) return;
    try {
      await accountingService.createAnalysisType(atForm.value);
      notifySuccess('Tipo de análisis adicional creado');
      atForm.value = { code: '', name: '', description: '' };
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function createConcept(): Promise<void> {
    if (!conceptForm.value.analysisTypeId || !conceptForm.value.code.trim() || !conceptForm.value.name.trim()) return;
    try {
      await accountingService.createAnalysisConcept(conceptForm.value);
      notifySuccess('Concepto agregado');
      conceptForm.value.code = '';
      conceptForm.value.name = '';
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function deleteConcept(id: string): Promise<void> {
    try {
      await accountingService.deleteAnalysisConcept(id);
      notifySuccess('Concepto eliminado');
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  onMounted(() => {
    void loadAll();
  });

  return {
    activeTab,
    voucherTypes,
    analysisTypes,
    loading,
    vtForm,
    atForm,
    conceptForm,
    createVoucherType,
    toggleNumberingMode,
    createAnalysisType,
    createConcept,
    deleteConcept,
  };
}
