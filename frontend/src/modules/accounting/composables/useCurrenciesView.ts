import { ref, computed, onMounted } from 'vue';
import type { Currency, ExchangeRate } from '@/models';
import { accountingService } from '../services/accounting.service';
import { handleError, notifySuccess } from '@/core/http/error-handler';

export function useCurrenciesView() {
  const currencies = ref<Currency[]>([]);
  const rates = ref<ExchangeRate[]>([]);
  const loading = ref(false);
  const savingRate = ref(false);
  const savingCurrency = ref(false);

  const currencyForm = ref({ code: '', name: '', symbol: '' });
  const rateForm = ref({
    currencyId: '' as string,
    rateDate: new Date().toISOString().slice(0, 10),
    officialRate: 6.96,
    buyRate: 6.86 as number | null,
    sellRate: 6.96 as number | null,
  });

  const nonBaseCurrencyOptions = computed(() =>
    currencies.value
      .filter((c) => !c.isBase && c.isActive)
      .map((c) => ({ label: `${c.code} — ${c.name} (${c.symbol})`, value: c.id })),
  );

  async function loadData(): Promise<void> {
    loading.value = true;
    try {
      const [currs, rts] = await Promise.all([
        accountingService.getCurrencies(),
        accountingService.getExchangeRates(),
      ]);
      currencies.value = currs;
      rates.value = rts;
      if (!rateForm.value.currencyId) {
        const usd = currs.find((c) => c.code === 'USD') || currs.find((c) => !c.isBase);
        if (usd) rateForm.value.currencyId = usd.id;
      }
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  async function createCurrency(): Promise<void> {
    if (!currencyForm.value.code.trim() || !currencyForm.value.name.trim()) return;
    savingCurrency.value = true;
    try {
      await accountingService.createCurrency({
        code: currencyForm.value.code.trim().toUpperCase(),
        name: currencyForm.value.name.trim(),
        symbol: currencyForm.value.symbol.trim() || currencyForm.value.code.trim().toUpperCase(),
      });
      notifySuccess('Moneda registrada correctamente');
      currencyForm.value = { code: '', name: '', symbol: '' };
      await loadData();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      savingCurrency.value = false;
    }
  }

  async function saveRate(): Promise<void> {
    if (!rateForm.value.currencyId || !rateForm.value.rateDate) return;
    savingRate.value = true;
    try {
      await accountingService.upsertExchangeRate({
        currencyId: rateForm.value.currencyId,
        rateDate: rateForm.value.rateDate,
        officialRate: Number(rateForm.value.officialRate),
        buyRate: rateForm.value.buyRate !== null ? Number(rateForm.value.buyRate) : null,
        sellRate: rateForm.value.sellRate !== null ? Number(rateForm.value.sellRate) : null,
      });
      notifySuccess('Cotización de tipo de cambio guardada');
      await loadData();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      savingRate.value = false;
    }
  }

  onMounted(() => {
    void loadData();
  });

  return {
    currencies,
    rates,
    loading,
    savingRate,
    savingCurrency,
    currencyForm,
    rateForm,
    nonBaseCurrencyOptions,
    createCurrency,
    saveRate,
  };
}
