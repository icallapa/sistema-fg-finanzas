import { ref, watch, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import type {
  Account,
  AccountingVoucher,
  Branch,
  CorrelativityReportItem,
  CreateVoucherPayload,
  PaginationParams,
  VoucherStatus,
  VoucherType,
} from '@/models';
import { createDefaultPagination } from '@/models';
import { accountingService } from '../services/accounting.service';
import { branchService } from '@/modules/administration/branches/services/branch.service';
import { handleError, notifySuccess } from '@/core/http/error-handler';
import { FormatUtils } from '@/core/utils/format.utils';

export function useVouchersView() {
  const $q = useQuasar();
  const vouchers = ref<AccountingVoucher[]>([]);
  const total = ref(0);
  const pagination = ref<PaginationParams>(createDefaultPagination());
  const loading = ref(false);

  const statusFilter = ref<VoucherStatus | null>(null);
  const voucherTypeFilter = ref<string | null>(null);
  const dateFrom = ref('');
  const dateTo = ref('');

  const voucherTypes = ref<VoucherType[]>([]);
  const movementAccounts = ref<Account[]>([]);
  const branches = ref<Branch[]>([]);
  const defaultExchangeRate = ref(6.96);

  const formDialogOpen = ref(false);
  const editingVoucher = ref<AccountingVoucher | null>(null);
  const detailDialogOpen = ref(false);
  const selectedVoucher = ref<AccountingVoucher | null>(null);
  const correlativityDialogOpen = ref(false);
  const correlativityItems = ref<CorrelativityReportItem[]>([]);
  const saving = ref(false);

  const statusOptions = [
    { label: 'Borrador', value: 'DRAFT' },
    { label: 'Pendiente Aprobación', value: 'PENDING_APPROVAL' },
    { label: 'Contabilizado', value: 'POSTED' },
    { label: 'Anulado', value: 'VOIDED' },
  ];

  const columns = [
    { name: 'actions', label: 'Acciones', field: 'actions', align: 'center' as const },
    { name: 'voucherNumber', label: 'Nro. Comprobante', field: 'voucherNumber', align: 'left' as const },
    {
      name: 'accountingDate',
      label: 'Fecha',
      field: 'accountingDate',
      align: 'left' as const,
      format: (val: string) => FormatUtils.formatDate(val),
    },
    { name: 'gloss', label: 'Glosa / Beneficiario', field: 'gloss', align: 'left' as const },
    { name: 'totalDebitBob', label: 'Importe Bs.', field: 'totalDebitBob', align: 'right' as const },
    { name: 'totalDebitUsd', label: 'Importe $us', field: 'totalDebitUsd', align: 'right' as const },
    { name: 'status', label: 'Estado', field: 'status', align: 'center' as const },
  ];

  async function loadVouchers(params?: PaginationParams): Promise<void> {
    loading.value = true;
    try {
      if (params) pagination.value = params;
      const res = await accountingService.getVouchers({
        ...pagination.value,
        search: pagination.value.search?.trim() || undefined,
        status: statusFilter.value || undefined,
        voucherTypeId: voucherTypeFilter.value || undefined,
        dateFrom: dateFrom.value || undefined,
        dateTo: dateTo.value || undefined,
      });
      vouchers.value = res.data;
      total.value = res.total;
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  async function loadCatalogs(): Promise<void> {
    try {
      const [vts, accs, brs, rates] = await Promise.all([
        accountingService.getVoucherTypes(),
        accountingService.getAccounts({ accountType: 'MOVEMENT' }),
        branchService.getActive(),
        accountingService.getExchangeRates(),
      ]);
      voucherTypes.value = vts;
      movementAccounts.value = accs.filter((a) => a.isActive);
      branches.value = brs;
      const usdRate = rates.find((r) => r.currency?.code === 'USD');
      if (usdRate) defaultExchangeRate.value = Number(usdRate.officialRate);
    } catch {
      // Silencioso si falla algún catálogo auxiliar
    }
  }

  function openCreate(): void {
    editingVoucher.value = null;
    formDialogOpen.value = true;
  }

  async function openEdit(voucher: AccountingVoucher): Promise<void> {
    try {
      editingVoucher.value = await accountingService.getVoucherById(voucher.id);
      formDialogOpen.value = true;
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function openDetail(voucher: AccountingVoucher): Promise<void> {
    try {
      selectedVoucher.value = await accountingService.getVoucherById(voucher.id);
      detailDialogOpen.value = true;
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function handleSave(payload: CreateVoucherPayload): Promise<void> {
    saving.value = true;
    try {
      if (editingVoucher.value) {
        await accountingService.updateVoucher(editingVoucher.value.id, payload);
        if (payload.postImmediately) {
          const posted = await accountingService.postVoucher(editingVoucher.value.id);
          notifySuccess(
            posted.status === 'PENDING_APPROVAL'
              ? 'Comprobante enviado a aprobación de Supervisor (Maker-Checker)'
              : `Comprobante ${posted.voucherNumber} contabilizado`,
          );
        } else {
          notifySuccess('Borrador actualizado correctamente');
        }
      } else {
        const created = await accountingService.createVoucher(payload);
        notifySuccess(
          created.status === 'PENDING_APPROVAL'
            ? `Comprobante ${created.voucherNumber} enviado a aprobación de Supervisor (Maker-Checker)`
            : created.status === 'POSTED'
              ? `Comprobante ${created.voucherNumber} contabilizado`
              : `Borrador ${created.voucherNumber} guardado`,
        );
      }
      formDialogOpen.value = false;
      await loadVouchers();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      saving.value = false;
    }
  }

  async function postVoucher(voucher: AccountingVoucher): Promise<void> {
    try {
      const updated = await accountingService.postVoucher(voucher.id);
      notifySuccess(
        updated.status === 'PENDING_APPROVAL'
          ? `Comprobante ${updated.voucherNumber} requiere aprobación de Supervisor (enviado a /authorizations)`
          : `Comprobante ${updated.voucherNumber} contabilizado correctamente`,
      );
      await loadVouchers();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  function confirmVoid(voucher: AccountingVoucher): void {
    $q.dialog({
      title: `Anular / Revertir ${voucher.voucherNumber}`,
      message:
        voucher.status === 'POSTED'
          ? 'El comprobante ya está contabilizado; al anularlo se generará automáticamente un contra-asiento de reversión. Ingrese el motivo:'
          : 'Ingrese el motivo de anulación del comprobante:',
      prompt: {
        model: '',
        type: 'text',
        isValid: (val: string) => val.trim().length >= 5,
      },
      cancel: { flat: true, color: 'grey-7' },
      ok: { unelevated: true, color: 'negative', label: 'Anular' },
      persistent: true,
    }).onOk((reason: string) => {
      void voidVoucher(voucher.id, reason);
    });
  }

  async function voidVoucher(id: string, reason: string): Promise<void> {
    try {
      await accountingService.voidVoucher(id, reason);
      notifySuccess('Comprobante anulado correctamente');
      await loadVouchers();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function openCorrelativity(): Promise<void> {
    try {
      correlativityItems.value = await accountingService.getCorrelativityCheck();
      correlativityDialogOpen.value = true;
    } catch (error: unknown) {
      handleError(error);
    }
  }

  function clearFilters(): void {
    statusFilter.value = null;
    voucherTypeFilter.value = null;
    dateFrom.value = '';
    dateTo.value = '';
  }

  watch([statusFilter, voucherTypeFilter, dateFrom, dateTo], () => {
    pagination.value.page = 1;
    void loadVouchers();
  });

  onMounted(() => {
    void loadCatalogs();
    void loadVouchers();
  });

  return {
    vouchers,
    total,
    pagination,
    loading,
    statusFilter,
    voucherTypeFilter,
    dateFrom,
    dateTo,
    statusOptions,
    voucherTypes,
    movementAccounts,
    branches,
    defaultExchangeRate,
    columns,
    formDialogOpen,
    editingVoucher,
    detailDialogOpen,
    selectedVoucher,
    correlativityDialogOpen,
    correlativityItems,
    saving,
    loadVouchers,
    openCreate,
    openEdit,
    openDetail,
    handleSave,
    postVoucher,
    confirmVoid,
    openCorrelativity,
    clearFilters,
  };
}
