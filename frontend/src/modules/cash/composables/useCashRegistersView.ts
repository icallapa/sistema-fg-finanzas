import { computed, onMounted, reactive, ref } from 'vue';
import { Dialog, Notify, type QForm } from 'quasar';
import type {
  Branch,
  CashRegister,
  CashRegisterStatus,
  CashRegisterType,
  Currency,
  User,
  UserCurrencyLimit,
} from '@/models';
import { cashService } from '../services/cash.service';
import { branchService } from '@/modules/administration/branches/services/branch.service';
import { userService } from '@/modules/authentication/users/services/user.service';
import { accountingService } from '@/modules/accounting/services/accounting.service';
import { handleError } from '@/core/http/error-handler';

export function useCashRegistersView() {
  const activeTab = ref<'registers' | 'limits'>('registers');
  const loading = ref(false);
  const saving = ref(false);

  const registers = ref<CashRegister[]>([]);
  const userLimits = ref<UserCurrencyLimit[]>([]);
  const branches = ref<Branch[]>([]);
  const users = ref<User[]>([]);
  const currencies = ref<Currency[]>([]);
  const filterBranchId = ref<string | null>(null);

  const registerTypeOptions: Array<{ label: string; value: CashRegisterType }> = [
    { label: 'Ventanilla / Cajero', value: 'TELLER' },
    { label: 'Bóveda de Agencia', value: 'VAULT' },
  ];

  const branchOptions = computed(() =>
    branches.value.map((b) => ({ label: `${b.code} - ${b.name}`, value: b.id })),
  );

  const userOptions = computed(() =>
    users.value.map((u) => ({
      label: `${u.firstName} ${u.lastName} (${u.email})`,
      value: u.id,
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

  // Dialog: Cash Register
  const regDialogVisible = ref(false);
  const editingRegId = ref<string | null>(null);
  const regFormRef = ref<QForm | null>(null);
  const regForm = reactive<{
    code: string;
    name: string;
    registerType: CashRegisterType;
    branchId: string;
    assignedUserId: string | null;
    minLimitBob: number;
    maxLimitBob: number;
    minLimitUsd: number;
    maxLimitUsd: number;
    isActive: boolean;
  }>({
    code: '',
    name: '',
    registerType: 'TELLER',
    branchId: '',
    assignedUserId: null,
    minLimitBob: 0,
    maxLimitBob: 100000,
    minLimitUsd: 0,
    maxLimitUsd: 15000,
    isActive: true,
  });

  // Dialog: User Currency Limit
  const limitDialogVisible = ref(false);
  const editingLimitId = ref<string | null>(null);
  const limitFormRef = ref<QForm | null>(null);
  const limitForm = reactive<{
    userId: string;
    currencyCode: string;
    minAmount: number;
    maxAmount: number;
    isActive: boolean;
  }>({
    userId: '',
    currencyCode: 'BOB',
    minAmount: 1,
    maxAmount: 50000,
    isActive: true,
  });

  async function loadCatalogs(): Promise<void> {
    try {
      const [brRes, usersRes, currRes] = await Promise.all([
        branchService.getActive(),
        userService.getAll({ page: 1, limit: 200 }),
        accountingService.getCurrencies(),
      ]);
      branches.value = brRes;
      users.value = usersRes.data;
      currencies.value = currRes.filter((c) => c.isActive);
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function loadAll(): Promise<void> {
    loading.value = true;
    try {
      const [regs, lims] = await Promise.all([
        cashService.getRegisters(filterBranchId.value || undefined),
        cashService.getUserLimits(),
      ]);
      registers.value = regs;
      userLimits.value = lims;
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  function openCreateRegisterDialog(): void {
    editingRegId.value = null;
    regForm.code = '';
    regForm.name = '';
    regForm.registerType = 'TELLER';
    regForm.branchId = filterBranchId.value || branches.value[0]?.id || '';
    regForm.assignedUserId = null;
    regForm.minLimitBob = 0;
    regForm.maxLimitBob = 100000;
    regForm.minLimitUsd = 0;
    regForm.maxLimitUsd = 15000;
    regForm.isActive = true;
    regDialogVisible.value = true;
  }

  function openEditRegisterDialog(item: CashRegister): void {
    editingRegId.value = item.id;
    regForm.code = item.code;
    regForm.name = item.name;
    regForm.registerType = item.registerType;
    regForm.branchId = item.branchId;
    regForm.assignedUserId = item.assignedUserId ?? null;
    regForm.minLimitBob = Number(item.minLimitBob);
    regForm.maxLimitBob = Number(item.maxLimitBob);
    regForm.minLimitUsd = Number(item.minLimitUsd);
    regForm.maxLimitUsd = Number(item.maxLimitUsd);
    regForm.isActive = item.isActive;
    regDialogVisible.value = true;
  }

  async function saveRegister(): Promise<void> {
    const valid = await regFormRef.value?.validate();
    if (!valid) return;
    saving.value = true;
    try {
      const payload = {
        code: regForm.code.trim().toUpperCase(),
        name: regForm.name.trim(),
        registerType: regForm.registerType,
        branchId: regForm.branchId,
        assignedUserId: regForm.assignedUserId || null,
        minLimitBob: Number(regForm.minLimitBob || 0),
        maxLimitBob: Number(regForm.maxLimitBob || 0),
        minLimitUsd: Number(regForm.minLimitUsd || 0),
        maxLimitUsd: Number(regForm.maxLimitUsd || 0),
        isActive: regForm.isActive,
      };
      if (editingRegId.value) {
        await cashService.updateRegister(editingRegId.value, payload);
        Notify.create({ type: 'positive', message: 'Caja actualizada correctamente.' });
      } else {
        await cashService.createRegister(payload);
        Notify.create({ type: 'positive', message: 'Caja creada e inicializada en BOB y USD.' });
      }
      regDialogVisible.value = false;
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      saving.value = false;
    }
  }

  async function changeRegisterStatus(
    item: CashRegister,
    status: CashRegisterStatus,
  ): Promise<void> {
    try {
      await cashService.updateRegisterStatus(item.id, status);
      Notify.create({ type: 'positive', message: `Caja ${item.code} actualizada a ${status}.` });
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  function confirmDeleteRegister(item: CashRegister): void {
    Dialog.create({
      title: 'Eliminar Caja',
      message: `¿Desea eliminar la caja "${item.code} - ${item.name}"?`,
      cancel: true,
      persistent: true,
    }).onOk(async () => {
      try {
        await cashService.deleteRegister(item.id);
        Notify.create({ type: 'positive', message: 'Caja eliminada.' });
        await loadAll();
      } catch (error: unknown) {
        handleError(error);
      }
    });
  }

  // User Limits actions
  function openCreateLimitDialog(): void {
    editingLimitId.value = null;
    limitForm.userId = '';
    limitForm.currencyCode = 'BOB';
    limitForm.minAmount = 1;
    limitForm.maxAmount = 50000;
    limitForm.isActive = true;
    limitDialogVisible.value = true;
  }

  function openEditLimitDialog(item: UserCurrencyLimit): void {
    editingLimitId.value = item.id;
    limitForm.userId = item.userId;
    limitForm.currencyCode = item.currencyCode;
    limitForm.minAmount = Number(item.minAmount);
    limitForm.maxAmount = Number(item.maxAmount);
    limitForm.isActive = item.isActive;
    limitDialogVisible.value = true;
  }

  async function saveUserLimit(): Promise<void> {
    const valid = await limitFormRef.value?.validate();
    if (!valid) return;
    saving.value = true;
    try {
      const payload = {
        userId: limitForm.userId,
        currencyCode: limitForm.currencyCode,
        minAmount: Number(limitForm.minAmount || 0),
        maxAmount: Number(limitForm.maxAmount || 0),
        isActive: limitForm.isActive,
      };
      if (editingLimitId.value) {
        await cashService.updateUserLimit(editingLimitId.value, payload);
        Notify.create({ type: 'positive', message: 'Límite de usuario actualizado.' });
      } else {
        await cashService.createUserLimit(payload);
        Notify.create({ type: 'positive', message: 'Límite asignado al usuario.' });
      }
      limitDialogVisible.value = false;
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      saving.value = false;
    }
  }

  function confirmDeleteUserLimit(item: UserCurrencyLimit): void {
    Dialog.create({
      title: 'Eliminar Límite',
      message: `¿Desea eliminar el límite de ${item.user?.email || item.userId} en ${item.currencyCode}?`,
      cancel: true,
      persistent: true,
    }).onOk(async () => {
      try {
        await cashService.deleteUserLimit(item.id);
        Notify.create({ type: 'positive', message: 'Límite eliminado.' });
        await loadAll();
      } catch (error: unknown) {
        handleError(error);
      }
    });
  }

  function getBalance(register: CashRegister, currencyCode: string): number {
    const found = register.balances?.find((b) => b.currencyCode === currencyCode);
    return Number(found?.currentBalance ?? 0);
  }

  function formatMoney(value: number): string {
    return Number(value || 0).toLocaleString('es-BO', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function statusColor(status: CashRegisterStatus): string {
    if (status === 'OPEN') return 'positive';
    if (status === 'SUSPENDED') return 'warning';
    return 'grey-7';
  }

  onMounted(() => {
    void loadCatalogs();
    void loadAll();
  });

  return {
    activeTab,
    loading,
    saving,
    registers,
    userLimits,
    filterBranchId,
    registerTypeOptions,
    branchOptions,
    userOptions,
    currencyOptions,
    regDialogVisible,
    editingRegId,
    regFormRef,
    regForm,
    limitDialogVisible,
    editingLimitId,
    limitFormRef,
    limitForm,
    loadAll,
    openCreateRegisterDialog,
    openEditRegisterDialog,
    saveRegister,
    changeRegisterStatus,
    confirmDeleteRegister,
    openCreateLimitDialog,
    openEditLimitDialog,
    saveUserLimit,
    confirmDeleteUserLimit,
    getBalance,
    formatMoney,
    statusColor,
  };
}
