import { computed, onMounted, reactive, ref } from 'vue';
import { Dialog, Notify, type QForm } from 'quasar';
import type {
  CashMovementType,
  CashOperationType,
  CashRegister,
  CashTransaction,
  CashTransfer,
  FxAuthorization,
} from '@/models';
import { cashService } from '../services/cash.service';
import { handleError } from '@/core/http/error-handler';

export function useCashOperationsView() {
  const activeTab = ref<'income' | 'expense' | 'fx' | 'transfers' | 'history'>('income');
  const loading = ref(false);
  const submitting = ref(false);

  const registers = ref<CashRegister[]>([]);
  const movementTypes = ref<CashMovementType[]>([]);
  const fxAuthorizations = ref<FxAuthorization[]>([]);
  const transfers = ref<CashTransfer[]>([]);
  const transactions = ref<CashTransaction[]>([]);

  const selectedRegisterId = ref<string>('');

  const openRegisters = computed(() =>
    registers.value.filter((r) => r.isActive && r.status === 'OPEN'),
  );

  const activeRegister = computed(
    () => openRegisters.value.find((r) => r.id === selectedRegisterId.value) ?? null,
  );

  const registerOptions = computed(() =>
    openRegisters.value.map((r) => ({
      label: `${r.code} - ${r.name} (${r.registerType === 'VAULT' ? 'Bóveda' : 'Ventanilla'})`,
      value: r.id,
    })),
  );

  const incomeMovementOptions = computed(() =>
    movementTypes.value
      .filter((m) => m.isActive && (m.category === 'INCOME' || m.category === 'INVOICE'))
      .map((m) => ({ label: `${m.code} - ${m.name}`, value: m.id })),
  );

  const expenseMovementOptions = computed(() =>
    movementTypes.value
      .filter((m) => m.isActive && m.category === 'EXPENSE')
      .map((m) => ({ label: `${m.code} - ${m.name}`, value: m.id })),
  );

  const approvedFxAuthOptions = computed(() =>
    fxAuthorizations.value
      .filter((a) => a.status === 'APPROVED')
      .map((a) => ({
        label: `${a.authCode} - ${a.clientName} (${a.receivedAmount} ${a.receivedCurrency} -> ${a.deliveredCurrency} @ ${a.preferredRate})`,
        value: a.id,
      })),
  );

  const currencyOptions = [
    { label: 'BOB - Bolivianos', value: 'BOB' },
    { label: 'USD - Dólares Americanos', value: 'USD' },
  ];

  // --- Form 1: Income ---
  const incomeFormRef = ref<QForm | null>(null);
  const incomeForm = reactive({
    movementTypeId: '',
    currencyCode: 'BOB',
    amount: 0,
    confirmAmount: 0,
    itfAmount: 0,
    exchangeRate: 6.96,
    requiresInvoice: false,
    counterpartyName: '',
    counterpartyDoc: '',
    counterpartyNit: '',
    referenceDoc: '',
    gloss: '',
  });

  // --- Form 2: Expense ---
  const expenseFormRef = ref<QForm | null>(null);
  const expenseForm = reactive({
    movementTypeId: '',
    currencyCode: 'BOB',
    amount: 0,
    confirmAmount: 0,
    itfAmount: 0,
    exchangeRate: 6.96,
    counterpartyName: '',
    counterpartyDoc: '',
    referenceDoc: '',
    gloss: '',
  });

  // --- Form 3: FX Exchange ---
  const fxFormRef = ref<QForm | null>(null);
  const fxForm = reactive<{
    fxAuthorizationId: string | null;
    receivedCurrency: string;
    receivedAmount: number;
    confirmReceivedAmount: number;
    deliveredCurrency: string;
    exchangeRate: number;
    officialRate: number;
    counterpartyName: string;
    counterpartyDoc: string;
    counterpartyNit: string;
    referenceDoc: string;
    gloss: string;
  }>({
    fxAuthorizationId: null,
    receivedCurrency: 'USD',
    receivedAmount: 0,
    confirmReceivedAmount: 0,
    deliveredCurrency: 'BOB',
    exchangeRate: 6.86,
    officialRate: 6.96,
    counterpartyName: '',
    counterpartyDoc: '',
    counterpartyNit: '',
    referenceDoc: '',
    gloss: '',
  });

  const fxComputedDelivered = computed(() => {
    const amt = Number(fxForm.receivedAmount || 0);
    const rate = Number(fxForm.exchangeRate || 0);
    if (amt <= 0 || rate <= 0) return 0;
    if (fxForm.receivedCurrency === 'USD' && fxForm.deliveredCurrency === 'BOB') {
      return Math.round(amt * rate * 100) / 100;
    }
    if (fxForm.receivedCurrency === 'BOB' && fxForm.deliveredCurrency === 'USD') {
      return Math.round((amt / rate) * 100) / 100;
    }
    return 0;
  });

  // --- Form 4: Transfer ---
  const transferFormRef = ref<QForm | null>(null);
  const transferForm = reactive({
    toRegisterId: '',
    currencyCode: 'BOB',
    amount: 0,
    confirmAmount: 0,
    exchangeRate: 6.96,
    referenceDoc: '',
    gloss: '',
  });

  // --- Dialog: Create FX Authorization ---
  const fxAuthDialogVisible = ref(false);
  const fxAuthFormRef = ref<QForm | null>(null);
  const fxAuthForm = reactive({
    clientName: '',
    clientDoc: '',
    receivedCurrency: 'USD',
    receivedAmount: 1000,
    deliveredCurrency: 'BOB',
    preferredRate: 6.9,
    officialRate: 6.96,
    concept: 'Autorización tipo de cambio preferencial',
  });

  async function loadAll(): Promise<void> {
    loading.value = true;
    try {
      const today = new Date().toISOString().slice(0, 10);
      const [regs, movs, fxAuths, trfs, txs] = await Promise.all([
        cashService.getRegisters(),
        cashService.getMovementTypes(),
        cashService.getFxAuthorizations(),
        cashService.getTransfers(),
        cashService.getTransactions({ dateFrom: today, dateTo: today }),
      ]);
      registers.value = regs;
      movementTypes.value = movs;
      fxAuthorizations.value = fxAuths;
      transfers.value = trfs;
      transactions.value = txs;

      if (!selectedRegisterId.value && openRegisters.value.length > 0) {
        selectedRegisterId.value = openRegisters.value[0]!.id;
      }
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  function onSelectFxAuthorization(authId: string | null): void {
    if (!authId) return;
    const found = fxAuthorizations.value.find((a) => a.id === authId);
    if (!found) return;
    fxForm.receivedCurrency = found.receivedCurrency;
    fxForm.receivedAmount = Number(found.receivedAmount);
    fxForm.confirmReceivedAmount = Number(found.receivedAmount);
    fxForm.deliveredCurrency = found.deliveredCurrency;
    fxForm.exchangeRate = Number(found.preferredRate);
    fxForm.officialRate = Number(found.officialRate);
    fxForm.counterpartyName = found.clientName;
    fxForm.counterpartyDoc = found.clientDoc || '';
    fxForm.gloss = found.concept || `Cambio de divisas con autorización ${found.authCode}`;
  }

  async function submitIncome(): Promise<void> {
    if (!selectedRegisterId.value) {
      Notify.create({ type: 'warning', message: 'Seleccione una caja abierta.' });
      return;
    }
    const valid = await incomeFormRef.value?.validate();
    if (!valid) return;
    submitting.value = true;
    try {
      const tx = await cashService.registerIncome({
        cashRegisterId: selectedRegisterId.value,
        movementTypeId: incomeForm.movementTypeId,
        currencyCode: incomeForm.currencyCode,
        amount: Number(incomeForm.amount),
        itfAmount: Number(incomeForm.itfAmount || 0),
        exchangeRate: incomeForm.currencyCode === 'BOB' ? 1 : Number(incomeForm.exchangeRate),
        requiresInvoice: incomeForm.requiresInvoice,
        counterpartyName: incomeForm.counterpartyName.trim(),
        counterpartyDoc: incomeForm.counterpartyDoc.trim() || undefined,
        counterpartyNit: incomeForm.counterpartyNit.trim() || undefined,
        referenceDoc: incomeForm.referenceDoc.trim() || undefined,
        gloss: incomeForm.gloss.trim(),
      });
      Notify.create({
        type: 'positive',
        message: `Ingreso registrado: ${tx.transactionNumber}`,
      });
      incomeForm.amount = 0;
      incomeForm.confirmAmount = 0;
      incomeForm.itfAmount = 0;
      incomeForm.counterpartyName = '';
      incomeForm.counterpartyDoc = '';
      incomeForm.counterpartyNit = '';
      incomeForm.referenceDoc = '';
      incomeForm.gloss = '';
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      submitting.value = false;
    }
  }

  async function submitExpense(): Promise<void> {
    if (!selectedRegisterId.value) {
      Notify.create({ type: 'warning', message: 'Seleccione una caja abierta.' });
      return;
    }
    const valid = await expenseFormRef.value?.validate();
    if (!valid) return;
    submitting.value = true;
    try {
      const tx = await cashService.registerExpense({
        cashRegisterId: selectedRegisterId.value,
        movementTypeId: expenseForm.movementTypeId,
        currencyCode: expenseForm.currencyCode,
        amount: Number(expenseForm.amount),
        itfAmount: Number(expenseForm.itfAmount || 0),
        exchangeRate: expenseForm.currencyCode === 'BOB' ? 1 : Number(expenseForm.exchangeRate),
        counterpartyName: expenseForm.counterpartyName.trim(),
        counterpartyDoc: expenseForm.counterpartyDoc.trim() || undefined,
        referenceDoc: expenseForm.referenceDoc.trim() || undefined,
        gloss: expenseForm.gloss.trim(),
      });
      Notify.create({
        type: 'positive',
        message: `Egreso registrado: ${tx.transactionNumber}`,
      });
      expenseForm.amount = 0;
      expenseForm.confirmAmount = 0;
      expenseForm.itfAmount = 0;
      expenseForm.counterpartyName = '';
      expenseForm.counterpartyDoc = '';
      expenseForm.referenceDoc = '';
      expenseForm.gloss = '';
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      submitting.value = false;
    }
  }

  async function submitFxExchange(): Promise<void> {
    if (!selectedRegisterId.value) {
      Notify.create({ type: 'warning', message: 'Seleccione una caja abierta.' });
      return;
    }
    const valid = await fxFormRef.value?.validate();
    if (!valid) return;
    submitting.value = true;
    try {
      const tx = await cashService.executeFxExchange({
        cashRegisterId: selectedRegisterId.value,
        fxAuthorizationId: fxForm.fxAuthorizationId || undefined,
        receivedCurrency: fxForm.receivedCurrency,
        receivedAmount: Number(fxForm.receivedAmount),
        deliveredCurrency: fxForm.deliveredCurrency,
        exchangeRate: Number(fxForm.exchangeRate),
        officialRate: Number(fxForm.officialRate),
        counterpartyName: fxForm.counterpartyName.trim(),
        counterpartyDoc: fxForm.counterpartyDoc.trim() || undefined,
        counterpartyNit: fxForm.counterpartyNit.trim() || undefined,
        referenceDoc: fxForm.referenceDoc.trim() || undefined,
        gloss: fxForm.gloss.trim(),
      });
      Notify.create({
        type: 'positive',
        message: `Cambio de divisas registrado: ${tx.transactionNumber}`,
      });
      fxForm.fxAuthorizationId = null;
      fxForm.receivedAmount = 0;
      fxForm.confirmReceivedAmount = 0;
      fxForm.counterpartyName = '';
      fxForm.counterpartyDoc = '';
      fxForm.counterpartyNit = '';
      fxForm.referenceDoc = '';
      fxForm.gloss = '';
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      submitting.value = false;
    }
  }

  async function submitTransfer(): Promise<void> {
    if (!selectedRegisterId.value) {
      Notify.create({ type: 'warning', message: 'Seleccione una caja origen abierta.' });
      return;
    }
    const valid = await transferFormRef.value?.validate();
    if (!valid) return;
    submitting.value = true;
    try {
      const trf = await cashService.initiateTransfer({
        fromRegisterId: selectedRegisterId.value,
        toRegisterId: transferForm.toRegisterId,
        currencyCode: transferForm.currencyCode,
        amount: Number(transferForm.amount),
        exchangeRate: transferForm.currencyCode === 'BOB' ? 1 : Number(transferForm.exchangeRate),
        referenceDoc: transferForm.referenceDoc.trim() || undefined,
        gloss: transferForm.gloss.trim(),
      });
      Notify.create({
        type: 'positive',
        message: `Traspaso ${trf.transferNumber} enviado. Pendiente de aceptación en caja destino.`,
      });
      transferForm.amount = 0;
      transferForm.confirmAmount = 0;
      transferForm.referenceDoc = '';
      transferForm.gloss = '';
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      submitting.value = false;
    }
  }

  async function acceptTransfer(transfer: CashTransfer): Promise<void> {
    Dialog.create({
      title: 'Aceptar Traspaso de Efectivo',
      message: `¿Confirma la recepción física de ${formatMoney(transfer.amount)} ${transfer.currencyCode} del traspaso ${transfer.transferNumber}?`,
      cancel: true,
      persistent: true,
    }).onOk(async () => {
      try {
        await cashService.acceptTransfer(transfer.id);
        Notify.create({ type: 'positive', message: `Traspaso ${transfer.transferNumber} aceptado.` });
        await loadAll();
      } catch (error: unknown) {
        handleError(error);
      }
    });
  }

  function rejectTransfer(transfer: CashTransfer): void {
    Dialog.create({
      title: 'Rechazar Traspaso',
      message: `Indique el motivo de rechazo del traspaso ${transfer.transferNumber}:`,
      prompt: { model: '', type: 'text', isValid: (val: string) => val.trim().length > 3 },
      cancel: true,
      persistent: true,
    }).onOk(async (reason: string) => {
      try {
        await cashService.rejectTransfer(transfer.id, reason);
        Notify.create({ type: 'warning', message: `Traspaso ${transfer.transferNumber} rechazado y devuelto a origen.` });
        await loadAll();
      } catch (error: unknown) {
        handleError(error);
      }
    });
  }

  async function saveFxAuthorization(): Promise<void> {
    const valid = await fxAuthFormRef.value?.validate();
    if (!valid) return;
    submitting.value = true;
    try {
      const auth = await cashService.createFxAuthorization({
        clientName: fxAuthForm.clientName.trim(),
        clientDoc: fxAuthForm.clientDoc.trim() || undefined,
        receivedCurrency: fxAuthForm.receivedCurrency,
        receivedAmount: Number(fxAuthForm.receivedAmount),
        deliveredCurrency: fxAuthForm.deliveredCurrency,
        preferredRate: Number(fxAuthForm.preferredRate),
        officialRate: Number(fxAuthForm.officialRate),
        concept: fxAuthForm.concept.trim() || undefined,
      });
      Notify.create({
        type: 'positive',
        message: `Autorización T/C emitida: ${auth.authCode}`,
      });
      fxAuthDialogVisible.value = false;
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      submitting.value = false;
    }
  }

  function confirmReverseTransaction(tx: CashTransaction): void {
    Dialog.create({
      title: 'Revertir Transacción de Caja',
      message: `Indique el motivo para revertir la transacción ${tx.transactionNumber} (${formatMoney(tx.totalAmount)} ${tx.currencyCode}):`,
      prompt: { model: '', type: 'text', isValid: (val: string) => val.trim().length > 3 },
      cancel: true,
      persistent: true,
      ok: { label: 'Revertir', color: 'negative' },
    }).onOk(async (reason: string) => {
      try {
        await cashService.reverseTransaction(tx.id, reason);
        Notify.create({ type: 'positive', message: `Transacción ${tx.transactionNumber} revertida.` });
        await loadAll();
      } catch (error: unknown) {
        handleError(error);
      }
    });
  }

  function getRegisterBalance(reg: CashRegister | null, currencyCode: string): number {
    if (!reg?.balances) return 0;
    const found = reg.balances.find((b) => b.currencyCode === currencyCode);
    return Number(found?.currentBalance ?? 0);
  }

  function formatMoney(value: number): string {
    return Number(value || 0).toLocaleString('es-BO', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function operationLabel(op: CashOperationType): string {
    const map: Record<CashOperationType, string> = {
      INCOME: 'Ingreso Varios',
      INCOME_INVOICE: 'Ingreso Facturado',
      EXPENSE: 'Egreso Varios',
      TRANSFER_OUT: 'Traspaso Enviado',
      TRANSFER_IN: 'Traspaso Recibido',
      FX_EXCHANGE: 'Cambio Divisas',
      ORDER_SETTLEMENT: 'Orden Ventanilla',
    };
    return map[op] || op;
  }

  onMounted(() => {
    void loadAll();
  });

  return {
    activeTab,
    loading,
    submitting,
    selectedRegisterId,
    activeRegister,
    registerOptions,
    incomeMovementOptions,
    expenseMovementOptions,
    approvedFxAuthOptions,
    currencyOptions,
    fxAuthorizations,
    transfers,
    transactions,
    incomeFormRef,
    incomeForm,
    expenseFormRef,
    expenseForm,
    fxFormRef,
    fxForm,
    fxComputedDelivered,
    transferFormRef,
    transferForm,
    fxAuthDialogVisible,
    fxAuthFormRef,
    fxAuthForm,
    loadAll,
    onSelectFxAuthorization,
    submitIncome,
    submitExpense,
    submitFxExchange,
    submitTransfer,
    acceptTransfer,
    rejectTransfer,
    saveFxAuthorization,
    confirmReverseTransaction,
    getRegisterBalance,
    formatMoney,
    operationLabel,
  };
}
