import { ref, computed, reactive, onMounted } from 'vue';
import { useQuasar, type QForm } from 'quasar';
import type { Currency, ExchangeRate } from '@/models';
import { accountingService } from '../services/accounting.service';
import { handleError, notifySuccess } from '@/core/http/error-handler';

export function useCurrenciesView() {
  const $q = useQuasar();
  const activeTab = ref<'currencies' | 'rates'>('rates');

  const currencies = ref<Currency[]>([]);
  const rates = ref<ExchangeRate[]>([]);
  const loading = ref(false);
  const savingCurrency = ref(false);
  const savingRate = ref(false);

  const filterCurrencyId = ref<string | null>(null);

  // Modal Moneda (Crear / Editar)
  const currencyDialogOpen = ref(false);
  const editingCurrencyId = ref<string | null>(null);
  const currencyFormRef = ref<QForm | null>(null);
  const currencyForm = reactive({
    code: '',
    name: '',
    symbol: '',
    isBase: false,
    isActive: true,
  });

  // Modal Tipo de Cambio (Crear / Editar)
  const rateDialogOpen = ref(false);
  const editingRateId = ref<string | null>(null);
  const rateFormRef = ref<QForm | null>(null);
  const rateForm = reactive({
    currencyId: '',
    rateDate: toDisplayDate(new Date().toISOString().slice(0, 10)),
    officialRate: 6.96,
    buyRate: 6.86 as number | null,
    sellRate: 6.96 as number | null,
  });

  function toDisplayDate(iso: string): string {
    if (!iso) return '';
    const clean = iso.slice(0, 10);
    const parts = clean.split('-');
    if (parts.length !== 3) return iso;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function toIsoDate(display: string): string {
    const parts = display.trim().split('/');
    if (parts.length !== 3) return display;
    const [dd, mm, yyyy] = parts;
    return `${yyyy}-${mm}-${dd}`;
  }

  function isValidDisplayDate(val: string): boolean {
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(val)) return false;
    const [dd, mm, yyyy] = val.split('/').map(Number);
    if (!dd || !mm || !yyyy || mm < 1 || mm > 12 || dd < 1 || dd > 31) return false;
    const d = new Date(yyyy, mm - 1, dd);
    return d.getFullYear() === yyyy && d.getMonth() === mm - 1 && d.getDate() === dd;
  }

  const nonBaseCurrencyOptions = computed(() =>
    currencies.value
      .filter((c) => !c.isBase && c.isActive)
      .map((c) => ({ label: `${c.code} — ${c.name} (${c.symbol})`, value: c.id })),
  );

  const isSelectedCurrencyUfv = computed(
    () => currencies.value.find((c) => c.id === rateForm.currencyId)?.code === 'UFV',
  );

  function formatRate(value: number | null | undefined, currencyCode?: string): string {
    if (value === null || value === undefined) return '—';
    const decimals = currencyCode === 'UFV' ? 5 : 2;
    return Number(value).toFixed(decimals);
  }

  const filteredRates = computed(() => {
    if (!filterCurrencyId.value) return rates.value;
    return rates.value.filter((r) => r.currencyId === filterCurrencyId.value);
  });

  const currencyColumns = [
    { name: 'code', label: 'Código', field: 'code', align: 'left', sortable: true },
    { name: 'name', label: 'Nombre', field: 'name', align: 'left', sortable: true },
    { name: 'symbol', label: 'Símbolo', field: 'symbol', align: 'center' },
    { name: 'isBase', label: 'Base', field: 'isBase', align: 'center' },
    { name: 'isActive', label: 'Estado', field: 'isActive', align: 'center' },
    { name: 'actions', label: 'Acciones', field: 'actions', align: 'center' },
  ];

  const rateColumns = [
    { name: 'rateDate', label: 'Fecha', field: 'rateDate', align: 'left', sortable: true },
    {
      name: 'currency',
      label: 'Moneda',
      field: (row: ExchangeRate) => row.currency?.code || '',
      align: 'left',
      sortable: true,
    },
    {
      name: 'officialRate',
      label: 'T/C Oficial / UFV',
      field: 'officialRate',
      align: 'right',
      sortable: true,
    },
    { name: 'buyRate', label: 'T/C Compra', field: 'buyRate', align: 'right' },
    { name: 'sellRate', label: 'T/C Venta', field: 'sellRate', align: 'right' },
    { name: 'actions', label: 'Acciones', field: 'actions', align: 'center' },
  ];

  async function loadData(): Promise<void> {
    loading.value = true;
    try {
      const [currs, rts] = await Promise.all([
        accountingService.getCurrencies(),
        accountingService.getExchangeRates(),
      ]);
      currencies.value = currs;
      rates.value = rts;
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  // --- CRUD Monedas ---
  function openCreateCurrency(): void {
    editingCurrencyId.value = null;
    currencyForm.code = '';
    currencyForm.name = '';
    currencyForm.symbol = '';
    currencyForm.isBase = false;
    currencyForm.isActive = true;
    currencyDialogOpen.value = true;
  }

  function openEditCurrency(item: Currency): void {
    editingCurrencyId.value = item.id;
    currencyForm.code = item.code;
    currencyForm.name = item.name;
    currencyForm.symbol = item.symbol;
    currencyForm.isBase = item.isBase;
    currencyForm.isActive = item.isActive;
    currencyDialogOpen.value = true;
  }

  async function saveCurrency(): Promise<void> {
    const valid = await currencyFormRef.value?.validate();
    if (!valid) return;
    savingCurrency.value = true;
    try {
      if (editingCurrencyId.value) {
        await accountingService.updateCurrency(editingCurrencyId.value, {
          name: currencyForm.name.trim(),
          symbol: currencyForm.symbol.trim(),
          isActive: currencyForm.isActive,
        });
        notifySuccess('Moneda actualizada correctamente');
      } else {
        await accountingService.createCurrency({
          code: currencyForm.code.trim().toUpperCase(),
          name: currencyForm.name.trim(),
          symbol: currencyForm.symbol.trim() || currencyForm.code.trim().toUpperCase(),
          isBase: currencyForm.isBase,
          isActive: currencyForm.isActive,
        });
        notifySuccess('Moneda registrada correctamente');
      }
      currencyDialogOpen.value = false;
      await loadData();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      savingCurrency.value = false;
    }
  }

  function confirmDeleteCurrency(item: Currency): void {
    $q.dialog({
      title: 'Eliminar Moneda',
      message: `¿Está seguro de eliminar la moneda "${item.code} — ${item.name}"?`,
      cancel: { flat: true, color: 'grey-7' },
      ok: { unelevated: true, color: 'negative', label: 'Eliminar' },
      persistent: true,
    }).onOk(() => {
      void (async () => {
        try {
          await accountingService.deleteCurrency(item.id);
          notifySuccess('Moneda eliminada correctamente');
          await loadData();
        } catch (error: unknown) {
          handleError(error);
        }
      })();
    });
  }

  // --- CRUD Tipos de Cambio ---
  function openCreateRate(): void {
    editingRateId.value = null;
    const defaultCurr =
      currencies.value.find((c) => c.code === 'USD') ||
      currencies.value.find((c) => !c.isBase && c.isActive);
    rateForm.currencyId = filterCurrencyId.value || defaultCurr?.id || '';
    rateForm.rateDate = toDisplayDate(new Date().toISOString().slice(0, 10));
    rateForm.officialRate = 6.96;
    rateForm.buyRate = 6.86;
    rateForm.sellRate = 6.96;
    rateDialogOpen.value = true;
  }

  function openEditRate(item: ExchangeRate): void {
    const decimals = item.currency?.code === 'UFV' ? 5 : 2;
    editingRateId.value = item.id;
    rateForm.currencyId = item.currencyId;
    rateForm.rateDate = toDisplayDate(item.rateDate);
    rateForm.officialRate = Number(Number(item.officialRate).toFixed(decimals));
    rateForm.buyRate = item.buyRate != null ? Number(Number(item.buyRate).toFixed(decimals)) : null;
    rateForm.sellRate =
      item.sellRate != null ? Number(Number(item.sellRate).toFixed(decimals)) : null;
    rateDialogOpen.value = true;
  }

  async function saveRate(): Promise<void> {
    const valid = await rateFormRef.value?.validate();
    if (!valid) return;
    const decimals = isSelectedCurrencyUfv.value ? 5 : 2;
    savingRate.value = true;
    try {
      await accountingService.upsertExchangeRate({
        currencyId: rateForm.currencyId,
        rateDate: toIsoDate(rateForm.rateDate),
        officialRate: Number(Number(rateForm.officialRate).toFixed(decimals)),
        buyRate:
          rateForm.buyRate !== null && rateForm.buyRate !== undefined
            ? Number(Number(rateForm.buyRate).toFixed(decimals))
            : null,
        sellRate:
          rateForm.sellRate !== null && rateForm.sellRate !== undefined
            ? Number(Number(rateForm.sellRate).toFixed(decimals))
            : null,
      });
      notifySuccess(
        editingRateId.value
          ? 'Cotización actualizada correctamente'
          : 'Cotización de tipo de cambio guardada',
      );
      rateDialogOpen.value = false;
      await loadData();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      savingRate.value = false;
    }
  }

  function confirmDeleteRate(item: ExchangeRate): void {
    $q.dialog({
      title: 'Eliminar Cotización',
      message: `¿Está seguro de eliminar el tipo de cambio de ${item.currency?.code || ''} del ${toDisplayDate(item.rateDate)}?`,
      cancel: { flat: true, color: 'grey-7' },
      ok: { unelevated: true, color: 'negative', label: 'Eliminar' },
      persistent: true,
    }).onOk(() => {
      void (async () => {
        try {
          await accountingService.deleteExchangeRate(item.id);
          notifySuccess('Cotización eliminada correctamente');
          await loadData();
        } catch (error: unknown) {
          handleError(error);
        }
      })();
    });
  }

  onMounted(() => {
    void loadData();
  });

  return {
    activeTab,
    currencies,
    filteredRates,
    loading,
    savingCurrency,
    savingRate,
    filterCurrencyId,
    nonBaseCurrencyOptions,
    currencyColumns,
    rateColumns,
    currencyDialogOpen,
    editingCurrencyId,
    currencyFormRef,
    currencyForm,
    rateDialogOpen,
    editingRateId,
    rateFormRef,
    rateForm,
    loadData,
    openCreateCurrency,
    openEditCurrency,
    saveCurrency,
    confirmDeleteCurrency,
    openCreateRate,
    openEditRate,
    saveRate,
    confirmDeleteRate,
    toDisplayDate,
    isValidDisplayDate,
    isSelectedCurrencyUfv,
    formatRate,
  };
}
