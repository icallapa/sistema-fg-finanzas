import { computed, onMounted, reactive, ref } from 'vue';
import { Dialog, Notify, type QForm } from 'quasar';
import type {
  Account,
  AnalysisConcept,
  CashCurrencyParam,
  CashMovementCategory,
  CashMovementType,
  Currency,
  CurrencyDenomination,
  DenominationType,
} from '@/models';
import { cashService } from '../services/cash.service';
import { accountingService } from '@/modules/accounting/services/accounting.service';
import { handleError } from '@/core/http/error-handler';

export function useCashParametersView() {
  const activeTab = ref<'movements' | 'currencies' | 'denominations'>('movements');
  const loading = ref(false);
  const saving = ref(false);

  const movementTypes = ref<CashMovementType[]>([]);
  const currencyParams = ref<CashCurrencyParam[]>([]);
  const denominations = ref<CurrencyDenomination[]>([]);

  const movementAccounts = ref<Account[]>([]);
  const analysisConcepts = ref<AnalysisConcept[]>([]);
  const currencies = ref<Currency[]>([]);

  const filterCategory = ref<CashMovementCategory | null>(null);
  const filterDenomCurrency = ref<string | null>(null);

  const categoryOptions: Array<{ label: string; value: CashMovementCategory }> = [
    { label: 'INGRESOS VARIOS', value: 'INCOME' },
    { label: 'INGRESOS FACTURACIÓN', value: 'INVOICE' },
    { label: 'EGRESOS VARIOS', value: 'EXPENSE' },
    { label: 'TRASPASOS', value: 'TRANSFER' },
    { label: 'COMPRA/VENTA DIVISAS', value: 'FX' },
    { label: 'PRÉSTAMOS', value: 'LOAN' },
    { label: 'CAJA DE AHORRO', value: 'SAVINGS' },
    { label: 'DPF', value: 'DPF' },
    { label: 'SERVICIOS A INSTITUCIONES', value: 'SERVICE' },
  ];

  const denominationTypeOptions: Array<{ label: string; value: DenominationType }> = [
    { label: 'Billete', value: 'BILL' },
    { label: 'Moneda', value: 'COIN' },
  ];

  const accountOptions = computed(() =>
    movementAccounts.value.map((a) => ({
      label: `${a.code} - ${a.name}`,
      value: a.id,
    })),
  );

  const analysisConceptOptions = computed(() =>
    analysisConcepts.value.map((c) => ({
      label: `${c.code} - ${c.name}`,
      value: c.id,
    })),
  );

  const currencyOptions = computed(() =>
    currencies.value.length > 0
      ? currencies.value.map((c) => ({ label: `${c.code} - ${c.name}`, value: c.code }))
      : [
          { label: 'BOB - Bolivianos', value: 'BOB' },
          { label: 'USD - Dólares Americanos', value: 'USD' },
        ],
  );

  // --- Dialog 1: Movement Type ---
  const movDialogVisible = ref(false);
  const editingMovId = ref<string | null>(null);
  const movFormRef = ref<QForm | null>(null);
  const movForm = reactive<{
    category: CashMovementCategory;
    code: string;
    name: string;
    accountId: string;
    analysisConceptId: string | null;
    requiresInvoice: boolean;
    appliesItf: boolean;
    isActive: boolean;
  }>({
    category: 'INCOME',
    code: '',
    name: '',
    accountId: '',
    analysisConceptId: null,
    requiresInvoice: false,
    appliesItf: false,
    isActive: true,
  });

  // --- Dialog 2: Currency Param ---
  const currDialogVisible = ref(false);
  const editingCurrId = ref<string | null>(null);
  const currFormRef = ref<QForm | null>(null);
  const currForm = reactive<{
    currencyCode: string;
    cashAccountId: string;
    fxDiffAccountId: string;
    itfAccountId: string | null;
    shortageAccountId: string | null;
    overageAccountId: string | null;
    isActive: boolean;
  }>({
    currencyCode: 'BOB',
    cashAccountId: '',
    fxDiffAccountId: '',
    itfAccountId: null,
    shortageAccountId: null,
    overageAccountId: null,
    isActive: true,
  });

  // --- Dialog 3: Denomination ---
  const denomDialogVisible = ref(false);
  const editingDenomId = ref<string | null>(null);
  const denomFormRef = ref<QForm | null>(null);
  const denomForm = reactive<{
    currencyCode: string;
    denominationType: DenominationType;
    value: number;
    label: string;
    sortOrder: number;
    isActive: boolean;
  }>({
    currencyCode: 'BOB',
    denominationType: 'BILL',
    value: 100,
    label: '',
    sortOrder: 1,
    isActive: true,
  });

  async function loadCatalogs(): Promise<void> {
    try {
      const [accountsRes, typesRes, currenciesRes] = await Promise.all([
        accountingService.getAccounts({ accountType: 'MOVEMENT' }),
        accountingService.getAnalysisTypes(),
        accountingService.getCurrencies(),
      ]);
      movementAccounts.value = accountsRes.filter((a) => a.isActive);
      analysisConcepts.value = typesRes
        .flatMap((t) => t.concepts ?? [])
        .filter((c) => c.isActive);
      currencies.value = currenciesRes.filter((c) => c.isActive);
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function loadAll(): Promise<void> {
    loading.value = true;
    try {
      const [movs, currs, denoms] = await Promise.all([
        cashService.getMovementTypes(filterCategory.value || undefined),
        cashService.getCurrencyParams(),
        cashService.getDenominations(filterDenomCurrency.value || undefined),
      ]);
      movementTypes.value = movs;
      currencyParams.value = currs;
      denominations.value = denoms;
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  // Movement Type actions
  function openCreateMovementDialog(): void {
    editingMovId.value = null;
    movForm.category = filterCategory.value || 'INCOME';
    movForm.code = '';
    movForm.name = '';
    movForm.accountId = '';
    movForm.analysisConceptId = null;
    movForm.requiresInvoice = false;
    movForm.appliesItf = false;
    movForm.isActive = true;
    movDialogVisible.value = true;
  }

  function openEditMovementDialog(item: CashMovementType): void {
    editingMovId.value = item.id;
    movForm.category = item.category;
    movForm.code = item.code;
    movForm.name = item.name;
    movForm.accountId = item.accountId;
    movForm.analysisConceptId = item.analysisConceptId ?? null;
    movForm.requiresInvoice = item.requiresInvoice;
    movForm.appliesItf = item.appliesItf;
    movForm.isActive = item.isActive;
    movDialogVisible.value = true;
  }

  async function saveMovementType(): Promise<void> {
    const valid = await movFormRef.value?.validate();
    if (!valid) return;
    saving.value = true;
    try {
      const payload = {
        category: movForm.category,
        code: movForm.code.trim().toUpperCase(),
        name: movForm.name.trim(),
        accountId: movForm.accountId,
        analysisConceptId: movForm.analysisConceptId || null,
        requiresInvoice: movForm.requiresInvoice,
        appliesItf: movForm.appliesItf,
        isActive: movForm.isActive,
      };
      if (editingMovId.value) {
        await cashService.updateMovementType(editingMovId.value, payload);
        Notify.create({ type: 'positive', message: 'Tipo de movimiento actualizado.' });
      } else {
        await cashService.createMovementType(payload);
        Notify.create({ type: 'positive', message: 'Tipo de movimiento creado.' });
      }
      movDialogVisible.value = false;
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      saving.value = false;
    }
  }

  function confirmDeleteMovementType(item: CashMovementType): void {
    Dialog.create({
      title: 'Eliminar Tipo de Movimiento',
      message: `¿Desea eliminar "${item.code} - ${item.name}"?`,
      cancel: true,
      persistent: true,
    }).onOk(async () => {
      try {
        await cashService.deleteMovementType(item.id);
        Notify.create({ type: 'positive', message: 'Registro eliminado.' });
        await loadAll();
      } catch (error: unknown) {
        handleError(error);
      }
    });
  }

  // Currency Param actions
  function openCreateCurrencyParamDialog(): void {
    editingCurrId.value = null;
    currForm.currencyCode = 'BOB';
    currForm.cashAccountId = '';
    currForm.fxDiffAccountId = '';
    currForm.itfAccountId = null;
    currForm.shortageAccountId = null;
    currForm.overageAccountId = null;
    currForm.isActive = true;
    currDialogVisible.value = true;
  }

  function openEditCurrencyParamDialog(item: CashCurrencyParam): void {
    editingCurrId.value = item.id;
    currForm.currencyCode = item.currencyCode;
    currForm.cashAccountId = item.cashAccountId;
    currForm.fxDiffAccountId = item.fxDiffAccountId;
    currForm.itfAccountId = item.itfAccountId ?? null;
    currForm.shortageAccountId = item.shortageAccountId ?? null;
    currForm.overageAccountId = item.overageAccountId ?? null;
    currForm.isActive = item.isActive;
    currDialogVisible.value = true;
  }

  async function saveCurrencyParam(): Promise<void> {
    const valid = await currFormRef.value?.validate();
    if (!valid) return;
    saving.value = true;
    try {
      const payload = {
        currencyCode: currForm.currencyCode,
        cashAccountId: currForm.cashAccountId,
        fxDiffAccountId: currForm.fxDiffAccountId,
        itfAccountId: currForm.itfAccountId || null,
        shortageAccountId: currForm.shortageAccountId || null,
        overageAccountId: currForm.overageAccountId || null,
        isActive: currForm.isActive,
      };
      if (editingCurrId.value) {
        await cashService.updateCurrencyParam(editingCurrId.value, payload);
        Notify.create({ type: 'positive', message: 'Parámetro de moneda actualizado.' });
      } else {
        await cashService.createCurrencyParam(payload);
        Notify.create({ type: 'positive', message: 'Parámetro de moneda creado.' });
      }
      currDialogVisible.value = false;
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      saving.value = false;
    }
  }

  function confirmDeleteCurrencyParam(item: CashCurrencyParam): void {
    Dialog.create({
      title: 'Eliminar Parámetro de Moneda',
      message: `¿Desea eliminar la configuración contable de la moneda "${item.currencyCode}"?`,
      cancel: true,
      persistent: true,
    }).onOk(async () => {
      try {
        await cashService.deleteCurrencyParam(item.id);
        Notify.create({ type: 'positive', message: 'Parámetro eliminado.' });
        await loadAll();
      } catch (error: unknown) {
        handleError(error);
      }
    });
  }

  // Denomination actions
  function openCreateDenominationDialog(): void {
    editingDenomId.value = null;
    denomForm.currencyCode = filterDenomCurrency.value || 'BOB';
    denomForm.denominationType = 'BILL';
    denomForm.value = 100;
    denomForm.label = '';
    denomForm.sortOrder = 1;
    denomForm.isActive = true;
    denomDialogVisible.value = true;
  }

  function openEditDenominationDialog(item: CurrencyDenomination): void {
    editingDenomId.value = item.id;
    denomForm.currencyCode = item.currencyCode;
    denomForm.denominationType = item.denominationType;
    denomForm.value = Number(item.value);
    denomForm.label = item.label;
    denomForm.sortOrder = item.sortOrder;
    denomForm.isActive = item.isActive;
    denomDialogVisible.value = true;
  }

  async function saveDenomination(): Promise<void> {
    const valid = await denomFormRef.value?.validate();
    if (!valid) return;
    saving.value = true;
    try {
      const payload = {
        currencyCode: denomForm.currencyCode,
        denominationType: denomForm.denominationType,
        value: Number(denomForm.value),
        label: denomForm.label.trim(),
        sortOrder: Number(denomForm.sortOrder || 0),
        isActive: denomForm.isActive,
      };
      if (editingDenomId.value) {
        await cashService.updateDenomination(editingDenomId.value, payload);
        Notify.create({ type: 'positive', message: 'Corte actualizado.' });
      } else {
        await cashService.createDenomination(payload);
        Notify.create({ type: 'positive', message: 'Corte creado.' });
      }
      denomDialogVisible.value = false;
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      saving.value = false;
    }
  }

  function confirmDeleteDenomination(item: CurrencyDenomination): void {
    Dialog.create({
      title: 'Eliminar Corte',
      message: `¿Desea eliminar el corte "${item.label}"?`,
      cancel: true,
      persistent: true,
    }).onOk(async () => {
      try {
        await cashService.deleteDenomination(item.id);
        Notify.create({ type: 'positive', message: 'Corte eliminado.' });
        await loadAll();
      } catch (error: unknown) {
        handleError(error);
      }
    });
  }

  function categoryLabel(cat: CashMovementCategory): string {
    return categoryOptions.find((o) => o.value === cat)?.label || cat;
  }

  onMounted(() => {
    void loadCatalogs();
    void loadAll();
  });

  return {
    activeTab,
    loading,
    saving,
    movementTypes,
    currencyParams,
    denominations,
    filterCategory,
    filterDenomCurrency,
    categoryOptions,
    denominationTypeOptions,
    accountOptions,
    analysisConceptOptions,
    currencyOptions,
    movDialogVisible,
    editingMovId,
    movFormRef,
    movForm,
    currDialogVisible,
    editingCurrId,
    currFormRef,
    currForm,
    denomDialogVisible,
    editingDenomId,
    denomFormRef,
    denomForm,
    loadAll,
    openCreateMovementDialog,
    openEditMovementDialog,
    saveMovementType,
    confirmDeleteMovementType,
    openCreateCurrencyParamDialog,
    openEditCurrencyParamDialog,
    saveCurrencyParam,
    confirmDeleteCurrencyParam,
    openCreateDenominationDialog,
    openEditDenominationDialog,
    saveDenomination,
    confirmDeleteDenomination,
    categoryLabel,
  };
}
