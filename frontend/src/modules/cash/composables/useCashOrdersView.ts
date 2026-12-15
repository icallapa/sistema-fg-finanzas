import { computed, onMounted, reactive, ref } from 'vue';
import { Dialog, Notify, type QForm } from 'quasar';
import type {
  Branch,
  CashRegister,
  TellerOrder,
  TellerOrderSourceModule,
  TellerOrderStatus,
  TellerOrderType,
} from '@/models';
import { cashService } from '../services/cash.service';
import { branchService } from '@/modules/administration/branches/services/branch.service';
import { handleError } from '@/core/http/error-handler';

export function useCashOrdersView() {
  const loading = ref(false);
  const saving = ref(false);

  const orders = ref<TellerOrder[]>([]);
  const registers = ref<CashRegister[]>([]);
  const branches = ref<Branch[]>([]);

  const selectedRegisterId = ref('');
  const filterStatus = ref<TellerOrderStatus | null>('PENDING');
  const filterModule = ref<TellerOrderSourceModule | null>(null);

  const openRegisters = computed(() =>
    registers.value.filter((r) => r.isActive && r.status === 'OPEN'),
  );

  const registerOptions = computed(() =>
    openRegisters.value.map((r) => ({
      label: `${r.code} - ${r.name}`,
      value: r.id,
    })),
  );

  const branchOptions = computed(() =>
    branches.value.map((b) => ({ label: `${b.code} - ${b.name}`, value: b.id })),
  );

  const moduleOptions: Array<{ label: string; value: TellerOrderSourceModule }> = [
    { label: 'CRÉDITOS (Préstamos)', value: 'CREDITOS' },
    { label: 'CAJA DE AHORRO', value: 'AHORROS' },
    { label: 'DPF', value: 'DPF' },
    { label: 'GIROS', value: 'GIROS' },
    { label: 'SERVICIOS A INSTITUCIONES', value: 'SERVICIOS' },
  ];

  const orderTypeOptions: Array<{ label: string; value: TellerOrderType }> = [
    { label: 'COBRO / INGRESO EN EFECTIVO', value: 'CASH_IN' },
    { label: 'DESEMBOLSO / PAGO EN EFECTIVO', value: 'CASH_OUT' },
  ];

  const statusOptions: Array<{ label: string; value: TellerOrderStatus }> = [
    { label: 'PENDIENTE', value: 'PENDING' },
    { label: 'EJECUTADA', value: 'COMPLETED' },
    { label: 'CANCELADA', value: 'CANCELLED' },
  ];

  const currencyOptions = [
    { label: 'BOB - Bolivianos', value: 'BOB' },
    { label: 'USD - Dólares Americanos', value: 'USD' },
  ];

  const createDialogVisible = ref(false);
  const createFormRef = ref<QForm | null>(null);
  const createForm = reactive<{
    sourceModule: TellerOrderSourceModule;
    orderType: TellerOrderType;
    branchId: string;
    referenceCode: string;
    clientName: string;
    clientDoc: string;
    currencyCode: string;
    amount: number;
    gloss: string;
  }>({
    sourceModule: 'CREDITOS',
    orderType: 'CASH_OUT',
    branchId: '',
    referenceCode: '',
    clientName: '',
    clientDoc: '',
    currencyCode: 'BOB',
    amount: 0,
    gloss: '',
  });

  async function loadCatalogs(): Promise<void> {
    try {
      const [regs, brs] = await Promise.all([
        cashService.getRegisters(),
        branchService.getActive(),
      ]);
      registers.value = regs;
      branches.value = brs;
      if (!selectedRegisterId.value && openRegisters.value.length > 0) {
        selectedRegisterId.value = openRegisters.value[0]!.id;
      }
      if (!createForm.branchId && brs.length > 0) {
        createForm.branchId = brs[0]!.id;
      }
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function loadOrders(): Promise<void> {
    loading.value = true;
    try {
      orders.value = await cashService.getOrders({
        status: filterStatus.value || undefined,
        sourceModule: filterModule.value || undefined,
      });
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  async function submitCreateOrder(): Promise<void> {
    const valid = await createFormRef.value?.validate();
    if (!valid) return;
    saving.value = true;
    try {
      const created = await cashService.createOrder({
        sourceModule: createForm.sourceModule,
        orderType: createForm.orderType,
        branchId: createForm.branchId,
        referenceCode: createForm.referenceCode.trim(),
        clientName: createForm.clientName.trim(),
        clientDoc: createForm.clientDoc.trim() || undefined,
        currencyCode: createForm.currencyCode,
        amount: Number(createForm.amount),
        gloss: createForm.gloss.trim(),
      });
      Notify.create({ type: 'positive', message: `Orden emitida: ${created.orderNumber}` });
      createDialogVisible.value = false;
      createForm.referenceCode = '';
      createForm.clientName = '';
      createForm.clientDoc = '';
      createForm.amount = 0;
      createForm.gloss = '';
      await loadOrders();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      saving.value = false;
    }
  }

  function settleOrder(order: TellerOrder): void {
    if (!selectedRegisterId.value) {
      Notify.create({ type: 'warning', message: 'Seleccione una caja abierta para operar.' });
      return;
    }
    const actionLabel = order.orderType === 'CASH_IN' ? 'COBRO EN EFECTIVO' : 'DESEMBOLSO EN EFECTIVO';
    Dialog.create({
      title: `Confirmar ${actionLabel}`,
      message: `Orden ${order.orderNumber} (${order.sourceModule} - ${order.referenceCode}) a favor de ${order.clientName}. Digite el monto exacto (${Number(order.amount).toFixed(2)} ${order.currencyCode}) para confirmar:`,
      prompt: {
        model: '',
        type: 'number',
        isValid: (val: string) => Math.abs(Number(val) - Number(order.amount)) < 0.01,
      },
      cancel: true,
      persistent: true,
    }).onOk(async () => {
      try {
        await cashService.settleOrder(order.id, {
          cashRegisterId: selectedRegisterId.value,
          exchangeRate: order.currencyCode === 'BOB' ? 1 : 6.96,
        });
        Notify.create({
          type: 'positive',
          message: `Orden ${order.orderNumber} liquidada en ventanilla.`,
        });
        await Promise.all([loadCatalogs(), loadOrders()]);
      } catch (error: unknown) {
        handleError(error);
      }
    });
  }

  function cancelOrder(order: TellerOrder): void {
    Dialog.create({
      title: 'Cancelar Orden de Ventanilla',
      message: `Indique el motivo para cancelar la orden ${order.orderNumber}:`,
      prompt: { model: '', type: 'text', isValid: (val: string) => val.trim().length > 3 },
      cancel: true,
      persistent: true,
    }).onOk(async (reason: string) => {
      try {
        await cashService.cancelOrder(order.id, reason);
        Notify.create({ type: 'warning', message: `Orden ${order.orderNumber} cancelada.` });
        await loadOrders();
      } catch (error: unknown) {
        handleError(error);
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
    void loadOrders();
  });

  return {
    loading,
    saving,
    orders,
    selectedRegisterId,
    filterStatus,
    filterModule,
    registerOptions,
    branchOptions,
    moduleOptions,
    orderTypeOptions,
    statusOptions,
    currencyOptions,
    createDialogVisible,
    createFormRef,
    createForm,
    loadOrders,
    submitCreateOrder,
    settleOrder,
    cancelOrder,
    formatMoney,
  };
}
