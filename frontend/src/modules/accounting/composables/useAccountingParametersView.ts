import { computed, reactive, ref, onMounted } from 'vue';
import { useQuasar, type QForm } from 'quasar';
import type {
  AccountStructureLevel,
  AnalysisConcept,
  AnalysisType,
  NumberingMode,
  VoucherType,
} from '@/models';
import { accountingService } from '../services/accounting.service';
import { handleError, notifySuccess } from '@/core/http/error-handler';

export interface ConceptRow extends AnalysisConcept {
  analysisTypeName: string;
  analysisTypeCode: string;
}

export function useAccountingParametersView() {
  const $q = useQuasar();
  const activeTab = ref<'voucher-types' | 'analysis' | 'concepts' | 'structure'>('voucher-types');
  const voucherTypes = ref<VoucherType[]>([]);
  const analysisTypes = ref<AnalysisType[]>([]);
  const structureLevels = ref<AccountStructureLevel[]>([]);
  const loading = ref(false);
  const savingStructure = ref(false);

  const filterAnalysisTypeId = ref<string | null>(null);

  // Modal: Tipo de Comprobante
  const vtDialogOpen = ref(false);
  const editingVtId = ref<string | null>(null);
  const vtFormRef = ref<QForm | null>(null);
  const vtForm = reactive({
    code: '',
    name: '',
    numberingMode: 'MONTHLY' as NumberingMode,
    isActive: true,
  });

  // Modal: Tipo de Análisis
  const atDialogOpen = ref(false);
  const editingAtId = ref<string | null>(null);
  const atFormRef = ref<QForm | null>(null);
  const atForm = reactive({
    code: '',
    name: '',
    description: '',
    isActive: true,
  });

  // Modal: Concepto de Análisis
  const conceptDialogOpen = ref(false);
  const editingConceptId = ref<string | null>(null);
  const conceptFormRef = ref<QForm | null>(null);
  const conceptForm = reactive({
    analysisTypeId: '',
    code: '',
    name: '',
    isActive: true,
  });

  const analysisTypeOptions = computed(() =>
    analysisTypes.value.map((t) => ({ label: `${t.code} — ${t.name}`, value: t.id })),
  );

  const conceptRows = computed<ConceptRow[]>(() => {
    const list: ConceptRow[] = [];
    for (const at of analysisTypes.value) {
      if (filterAnalysisTypeId.value && at.id !== filterAnalysisTypeId.value) continue;
      for (const c of at.concepts ?? []) {
        list.push({
          ...c,
          analysisTypeName: at.name,
          analysisTypeCode: at.code,
        });
      }
    }
    return list;
  });

  const voucherTypeColumns = [
    { name: 'code', label: 'Código', field: 'code', align: 'left', sortable: true },
    { name: 'name', label: 'Descripción', field: 'name', align: 'left', sortable: true },
    {
      name: 'numberingMode',
      label: 'Numeración',
      field: 'numberingMode',
      align: 'center',
      sortable: true,
    },
    { name: 'isActive', label: 'Estado', field: 'isActive', align: 'center' },
    { name: 'actions', label: 'Acciones', field: 'actions', align: 'center' },
  ];

  const analysisTypeColumns = [
    { name: 'code', label: 'Código', field: 'code', align: 'left', sortable: true },
    { name: 'name', label: 'Nombre', field: 'name', align: 'left', sortable: true },
    { name: 'description', label: 'Descripción', field: 'description', align: 'left' },
    {
      name: 'conceptsCount',
      label: 'Conceptos',
      field: (row: AnalysisType) => row.concepts?.length ?? 0,
      align: 'center',
    },
    { name: 'isActive', label: 'Estado', field: 'isActive', align: 'center' },
    { name: 'actions', label: 'Acciones', field: 'actions', align: 'center' },
  ];

  const conceptColumns = [
    { name: 'analysisType', label: 'Tipo Análisis', field: 'analysisTypeName', align: 'left', sortable: true },
    { name: 'code', label: 'Código', field: 'code', align: 'left', sortable: true },
    { name: 'name', label: 'Nombre', field: 'name', align: 'left', sortable: true },
    { name: 'isActive', label: 'Estado', field: 'isActive', align: 'center' },
    { name: 'actions', label: 'Acciones', field: 'actions', align: 'center' },
  ];

  async function loadAll(): Promise<void> {
    loading.value = true;
    try {
      const [vts, ats, struct] = await Promise.all([
        accountingService.getVoucherTypes(),
        accountingService.getAnalysisTypes(),
        accountingService.getAccountStructure(),
      ]);
      voucherTypes.value = vts;
      analysisTypes.value = ats;
      structureLevels.value = struct;
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  // --- CRUD Tipos de Comprobante ---
  function openCreateVt(): void {
    editingVtId.value = null;
    vtForm.code = '';
    vtForm.name = '';
    vtForm.numberingMode = 'MONTHLY';
    vtForm.isActive = true;
    vtDialogOpen.value = true;
  }

  function openEditVt(item: VoucherType): void {
    editingVtId.value = item.id;
    vtForm.code = item.code;
    vtForm.name = item.name;
    vtForm.numberingMode = item.numberingMode;
    vtForm.isActive = item.isActive;
    vtDialogOpen.value = true;
  }

  async function saveVt(): Promise<void> {
    const valid = await vtFormRef.value?.validate();
    if (!valid) return;
    try {
      if (editingVtId.value) {
        await accountingService.updateVoucherType(editingVtId.value, {
          name: vtForm.name.trim(),
          numberingMode: vtForm.numberingMode,
          isActive: vtForm.isActive,
        });
        notifySuccess('Tipo de comprobante actualizado');
      } else {
        await accountingService.createVoucherType({
          code: vtForm.code.trim().toUpperCase(),
          name: vtForm.name.trim(),
          numberingMode: vtForm.numberingMode,
          isActive: vtForm.isActive,
        });
        notifySuccess('Tipo de comprobante registrado');
      }
      vtDialogOpen.value = false;
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  function confirmDeleteVt(item: VoucherType): void {
    $q.dialog({
      title: 'Eliminar Tipo de Comprobante',
      message: `¿Está seguro de eliminar el tipo "${item.code} — ${item.name}"?`,
      cancel: { flat: true, color: 'grey-7' },
      ok: { unelevated: true, color: 'negative', label: 'Eliminar' },
      persistent: true,
    }).onOk(() => {
      void (async () => {
        try {
          await accountingService.deleteVoucherType(item.id);
          notifySuccess('Tipo de comprobante eliminado');
          await loadAll();
        } catch (error: unknown) {
          handleError(error);
        }
      })();
    });
  }

  // --- CRUD Tipos de Análisis ---
  function openCreateAt(): void {
    editingAtId.value = null;
    atForm.code = '';
    atForm.name = '';
    atForm.description = '';
    atForm.isActive = true;
    atDialogOpen.value = true;
  }

  function openEditAt(item: AnalysisType): void {
    editingAtId.value = item.id;
    atForm.code = item.code;
    atForm.name = item.name;
    atForm.description = item.description || '';
    atForm.isActive = item.isActive;
    atDialogOpen.value = true;
  }

  async function saveAt(): Promise<void> {
    const valid = await atFormRef.value?.validate();
    if (!valid) return;
    try {
      if (editingAtId.value) {
        await accountingService.updateAnalysisType(editingAtId.value, {
          name: atForm.name.trim(),
          description: atForm.description.trim() || undefined,
          isActive: atForm.isActive,
        });
        notifySuccess('Tipo de análisis actualizado');
      } else {
        await accountingService.createAnalysisType({
          code: atForm.code.trim().toUpperCase(),
          name: atForm.name.trim(),
          description: atForm.description.trim() || undefined,
          isActive: atForm.isActive,
        });
        notifySuccess('Tipo de análisis creado');
      }
      atDialogOpen.value = false;
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  function confirmDeleteAt(item: AnalysisType): void {
    $q.dialog({
      title: 'Eliminar Tipo de Análisis',
      message: `¿Está seguro de eliminar "${item.code} — ${item.name}"?`,
      cancel: { flat: true, color: 'grey-7' },
      ok: { unelevated: true, color: 'negative', label: 'Eliminar' },
      persistent: true,
    }).onOk(() => {
      void (async () => {
        try {
          await accountingService.deleteAnalysisType(item.id);
          notifySuccess('Tipo de análisis eliminado');
          await loadAll();
        } catch (error: unknown) {
          handleError(error);
        }
      })();
    });
  }

  // --- CRUD Conceptos ---
  function openCreateConcept(): void {
    editingConceptId.value = null;
    conceptForm.analysisTypeId =
      filterAnalysisTypeId.value || analysisTypes.value[0]?.id || '';
    conceptForm.code = '';
    conceptForm.name = '';
    conceptForm.isActive = true;
    conceptDialogOpen.value = true;
  }

  function openEditConcept(item: ConceptRow): void {
    editingConceptId.value = item.id;
    conceptForm.analysisTypeId = item.analysisTypeId;
    conceptForm.code = item.code;
    conceptForm.name = item.name;
    conceptForm.isActive = item.isActive;
    conceptDialogOpen.value = true;
  }

  async function saveConcept(): Promise<void> {
    const valid = await conceptFormRef.value?.validate();
    if (!valid) return;
    try {
      if (editingConceptId.value) {
        await accountingService.updateAnalysisConcept(editingConceptId.value, {
          name: conceptForm.name.trim(),
          isActive: conceptForm.isActive,
        });
        notifySuccess('Concepto actualizado');
      } else {
        await accountingService.createAnalysisConcept({
          analysisTypeId: conceptForm.analysisTypeId,
          code: conceptForm.code.trim().toUpperCase(),
          name: conceptForm.name.trim(),
          isActive: conceptForm.isActive,
        });
        notifySuccess('Concepto agregado');
      }
      conceptDialogOpen.value = false;
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  function confirmDeleteConcept(item: ConceptRow): void {
    $q.dialog({
      title: 'Eliminar Concepto',
      message: `¿Está seguro de eliminar el concepto "${item.code} — ${item.name}"?`,
      cancel: { flat: true, color: 'grey-7' },
      ok: { unelevated: true, color: 'negative', label: 'Eliminar' },
      persistent: true,
    }).onOk(() => {
      void (async () => {
        try {
          await accountingService.deleteAnalysisConcept(item.id);
          notifySuccess('Concepto eliminado');
          await loadAll();
        } catch (error: unknown) {
          handleError(error);
        }
      })();
    });
  }

  // --- Estructura de Cuentas ---
  const computedStructureLevels = computed(() => {
    let acc = 0;
    return structureLevels.value.map((lvl, idx) => {
      const seg = Math.max(1, Math.min(4, Number(lvl.segmentDigits) || 1));
      acc += idx === 0 ? 1 : seg;
      return {
        ...lvl,
        level: idx + 1,
        segmentDigits: idx === 0 ? 1 : seg,
        cumulativeLength: acc,
      };
    });
  });

  const structurePattern = computed(() =>
    computedStructureLevels.value.map((l) => l.segmentDigits).join('-'),
  );

  function addStructureLevel(): void {
    if (structureLevels.value.length >= 7) return;
    const nextLevel = structureLevels.value.length + 1;
    structureLevels.value.push({
      level: nextLevel,
      name: `Nivel ${nextLevel}`,
      segmentDigits: 2,
      cumulativeLength: 0,
      defaultType: 'MOVEMENT',
      exampleCode: '',
      exampleName: '',
    });
  }

  function removeLastStructureLevel(): void {
    if (structureLevels.value.length <= 2) return;
    structureLevels.value.pop();
  }

  async function saveAccountStructure(): Promise<void> {
    savingStructure.value = true;
    try {
      const updated = await accountingService.updateAccountStructure({
        levels: computedStructureLevels.value.map((l) => ({
          level: l.level,
          name: l.name.trim(),
          segmentDigits: l.segmentDigits,
          defaultType: l.defaultType,
          exampleCode: l.exampleCode || null,
          exampleName: l.exampleName || null,
        })),
      });
      structureLevels.value = updated;
      notifySuccess(`Estructura de cuentas (${structurePattern.value}) guardada correctamente`);
    } catch (error: unknown) {
      handleError(error);
    } finally {
      savingStructure.value = false;
    }
  }

  onMounted(() => {
    void loadAll();
  });

  return {
    activeTab,
    voucherTypes,
    analysisTypes,
    conceptRows,
    structureLevels,
    computedStructureLevels,
    structurePattern,
    loading,
    savingStructure,
    filterAnalysisTypeId,
    analysisTypeOptions,
    voucherTypeColumns,
    analysisTypeColumns,
    conceptColumns,
    vtDialogOpen,
    editingVtId,
    vtFormRef,
    vtForm,
    atDialogOpen,
    editingAtId,
    atFormRef,
    atForm,
    conceptDialogOpen,
    editingConceptId,
    conceptFormRef,
    conceptForm,
    loadAll,
    openCreateVt,
    openEditVt,
    saveVt,
    confirmDeleteVt,
    openCreateAt,
    openEditAt,
    saveAt,
    confirmDeleteAt,
    openCreateConcept,
    openEditConcept,
    saveConcept,
    confirmDeleteConcept,
    addStructureLevel,
    removeLastStructureLevel,
    saveAccountStructure,
  };
}
