import { ref, onMounted } from 'vue';
import type {
  Account,
  Branch,
  JournalBookResponse,
  LedgerBookResponse,
  VoucherType,
} from '@/models';
import { accountingService } from '../services/accounting.service';
import { branchService } from '@/modules/administration/branches/services/branch.service';
import { handleError } from '@/core/http/error-handler';

export function useAccountingBooksView() {
  const activeTab = ref<'journal' | 'ledger'>('journal');
  const loading = ref(false);

  const year = new Date().getFullYear();
  const dateFrom = ref(`${year}-01-01`);
  const dateTo = ref(`${year}-12-31`);
  const currency = ref<'BOB' | 'USD'>('BOB');
  const branchId = ref<string | null>(null);
  const voucherTypeId = ref<string | null>(null);
  const accountId = ref<string | null>(null);

  const branches = ref<Branch[]>([]);
  const voucherTypes = ref<VoucherType[]>([]);
  const movementAccounts = ref<Account[]>([]);

  const journalData = ref<JournalBookResponse | null>(null);
  const ledgerData = ref<LedgerBookResponse | null>(null);

  async function loadCatalogs(): Promise<void> {
    try {
      const [brs, vts, accs] = await Promise.all([
        branchService.getActive(),
        accountingService.getVoucherTypes(),
        accountingService.getAccounts({ accountType: 'MOVEMENT' }),
      ]);
      branches.value = brs;
      voucherTypes.value = vts;
      movementAccounts.value = accs;
    } catch {
      // Silencioso
    }
  }

  async function generateReport(): Promise<void> {
    loading.value = true;
    try {
      const params = {
        dateFrom: dateFrom.value || undefined,
        dateTo: dateTo.value || undefined,
        currency: currency.value,
        branchId: branchId.value || undefined,
        voucherTypeId: voucherTypeId.value || undefined,
        accountId: accountId.value || undefined,
      };
      if (activeTab.value === 'journal') {
        journalData.value = await accountingService.getJournalBook(params);
      } else {
        ledgerData.value = await accountingService.getLedgerBook(params);
      }
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  async function exportJournalExcel(): Promise<void> {
    try {
      const blob = await accountingService.exportReportExcel('journal', {
        dateFrom: dateFrom.value || undefined,
        dateTo: dateTo.value || undefined,
        currency: currency.value,
        branchId: branchId.value || undefined,
        voucherTypeId: voucherTypeId.value || undefined,
      });
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `libro_diario_${dateFrom.value}_${dateTo.value}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  onMounted(async () => {
    await loadCatalogs();
    await generateReport();
  });

  return {
    activeTab,
    loading,
    dateFrom,
    dateTo,
    currency,
    branchId,
    voucherTypeId,
    accountId,
    branches,
    voucherTypes,
    movementAccounts,
    journalData,
    ledgerData,
    generateReport,
    exportJournalExcel,
  };
}
