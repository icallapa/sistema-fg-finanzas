import { ref, computed, watch, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import {
  ACCOUNT_LEVEL_LENGTHS,
  type Account,
  type AccountGroup,
  type AccountType,
  type AnalysisType,
  type CreateAccountPayload,
} from '@/models';
import { accountingService } from '../services/accounting.service';
import { handleError, notifySuccess } from '@/core/http/error-handler';

export function useAccountsView() {
  const $q = useQuasar();
  const accounts = ref<Account[]>([]);
  const analysisTypes = ref<AnalysisType[]>([]);
  const loading = ref(false);
  const saving = ref(false);
  const importing = ref(false);

  const search = ref('');
  const groupFilter = ref<AccountGroup | null>(null);
  const typeFilter = ref<AccountType | null>(null);

  const dialogOpen = ref(false);
  const isEditing = ref(false);
  const editingId = ref<string | null>(null);

  const form = ref<CreateAccountPayload>({
    code: '',
    name: '',
    accountType: 'MOVEMENT',
    currencyCode: 'BOB',
    requiresAnalysis: false,
    analysisTypeId: null,
    isRevaluable: false,
    isActive: true,
  });

  const groupOptions = [
    { label: '1 - Activo', value: 'ASSET' },
    { label: '2 - Pasivo', value: 'LIABILITY' },
    { label: '3 - Patrimonio', value: 'EQUITY' },
    { label: '4 - Gastos', value: 'EXPENSE' },
    { label: '5 - Ingresos', value: 'INCOME' },
    { label: '6 - Contingentes Deudoras', value: 'CONTINGENT_DEBIT' },
    { label: '7 - Contingentes Acreedoras', value: 'CONTINGENT_CREDIT' },
    { label: '8 - Orden Deudoras', value: 'ORDER_DEBIT' },
    { label: '9 - Orden Acreedoras', value: 'ORDER_CREDIT' },
  ];

  const typeOptions = [
    { label: 'Título / Agrupación', value: 'TITLE' },
    { label: 'Movimiento (Analítica)', value: 'MOVEMENT' },
  ];

  const dialogTitle = computed(() =>
    isEditing.value ? 'Editar Cuenta Contable' : 'Nueva Cuenta Contable',
  );

  async function loadAccounts(): Promise<void> {
    loading.value = true;
    try {
      accounts.value = await accountingService.getAccounts({
        search: search.value.trim() || undefined,
        accountGroup: groupFilter.value || undefined,
        accountType: typeFilter.value || undefined,
      });
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  async function loadAnalysisTypes(): Promise<void> {
    try {
      analysisTypes.value = await accountingService.getAnalysisTypes();
    } catch {
      analysisTypes.value = [];
    }
  }

  function suggestNextChildCode(parent: Account): string {
    const nextLevelIdx = parent.level; // level is 1-based, index of next level is parent.level
    if (nextLevelIdx >= ACCOUNT_LEVEL_LENGTHS.length) return parent.code;

    const targetLen = ACCOUNT_LEVEL_LENGTHS[nextLevelIdx];
    const segmentLen = targetLen - parent.code.length;

    const siblings = accounts.value
      .filter((a) => a.parentId === parent.id)
      .map((a) => Number(a.code.slice(parent.code.length)))
      .filter((n) => Number.isFinite(n));

    const nextNum = siblings.length > 0 ? Math.max(...siblings) + 1 : 1;
    return `${parent.code}${String(nextNum).padStart(segmentLen, '0')}`;
  }

  function openCreate(parent?: Account): void {
    isEditing.value = false;
    editingId.value = null;
    const suggestedCode = parent ? suggestNextChildCode(parent) : '';
    const isLeaf = suggestedCode.length === 7;
    form.value = {
      code: suggestedCode,
      name: '',
      accountType: isLeaf ? 'MOVEMENT' : 'TITLE',
      currencyCode: isLeaf ? 'BOB' : 'MULTI',
      requiresAnalysis: false,
      analysisTypeId: null,
      isRevaluable: false,
      isActive: true,
    };
    dialogOpen.value = true;
  }

  function openEdit(account: Account): void {
    isEditing.value = true;
    editingId.value = account.id;
    form.value = {
      code: account.code,
      name: account.name,
      accountType: account.accountType,
      currencyCode: account.currencyCode,
      requiresAnalysis: account.requiresAnalysis,
      analysisTypeId: account.analysisTypeId || null,
      isRevaluable: account.isRevaluable,
      isActive: account.isActive,
    };
    dialogOpen.value = true;
  }

  async function saveAccount(): Promise<void> {
    saving.value = true;
    try {
      if (isEditing.value && editingId.value) {
        await accountingService.updateAccount(editingId.value, {
          name: form.value.name,
          accountType: form.value.accountType,
          currencyCode: form.value.currencyCode,
          requiresAnalysis: form.value.requiresAnalysis,
          analysisTypeId: form.value.requiresAnalysis ? form.value.analysisTypeId : null,
          isRevaluable: form.value.isRevaluable,
          isActive: form.value.isActive,
        });
        notifySuccess('Cuenta contable actualizada correctamente');
      } else {
        await accountingService.createAccount(form.value);
        notifySuccess('Cuenta contable creada correctamente');
      }
      dialogOpen.value = false;
      await loadAccounts();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      saving.value = false;
    }
  }

  function confirmDelete(account: Account): void {
    $q.dialog({
      title: 'Eliminar cuenta contable',
      message: `¿Está seguro de eliminar la cuenta "${account.code} — ${account.name}"?`,
      cancel: { flat: true, color: 'grey-7' },
      ok: { unelevated: true, color: 'negative', label: 'Eliminar' },
      persistent: true,
    }).onOk(() => {
      void deleteAccount(account.id);
    });
  }

  async function deleteAccount(id: string): Promise<void> {
    try {
      await accountingService.deleteAccount(id);
      notifySuccess('Cuenta eliminada correctamente');
      await loadAccounts();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function exportExcel(): Promise<void> {
    try {
      const blob = await accountingService.exportAccountsExcel();
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'plan_de_cuentas.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function handleImportExcel(file: File | null): Promise<void> {
    if (!file) return;
    importing.value = true;
    try {
      const res = await accountingService.importAccountsExcel(file);
      notifySuccess(
        `Importación completada: ${res.created} creadas, ${res.updated} actualizadas${res.errors.length ? `, ${res.errors.length} errores` : ''}.`,
      );
      if (res.errors.length > 0) {
        $q.dialog({
          title: 'Observaciones de importación',
          message: res.errors.slice(0, 10).join('\n'),
        });
      }
      await loadAccounts();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      importing.value = false;
    }
  }

  watch([groupFilter, typeFilter], () => {
    void loadAccounts();
  });

  onMounted(() => {
    void loadAnalysisTypes();
    void loadAccounts();
  });

  return {
    accounts,
    analysisTypes,
    loading,
    saving,
    importing,
    search,
    groupFilter,
    typeFilter,
    groupOptions,
    typeOptions,
    dialogOpen,
    dialogTitle,
    isEditing,
    form,
    loadAccounts,
    openCreate,
    openEdit,
    saveAccount,
    confirmDelete,
    exportExcel,
    handleImportExcel,
  };
}
