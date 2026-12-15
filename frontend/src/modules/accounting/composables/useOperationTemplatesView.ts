import { ref, onMounted } from 'vue';
import type {
  Account,
  AccountingOperationTemplate,
  CreateOperationTemplatePayload,
  VoucherType,
} from '@/models';
import { accountingService } from '../services/accounting.service';
import { handleError, notifySuccess } from '@/core/http/error-handler';

export function useOperationTemplatesView() {
  const templates = ref<AccountingOperationTemplate[]>([]);
  const voucherTypes = ref<VoucherType[]>([]);
  const movementAccounts = ref<Account[]>([]);
  const loading = ref(false);
  const saving = ref(false);
  const dialogOpen = ref(false);
  const editingId = ref<string | null>(null);

  const form = ref<CreateOperationTemplatePayload>({
    code: '',
    name: '',
    sourceModule: 'CAJA',
    voucherTypeId: '',
    debitAccountId: '',
    creditAccountId: '',
    defaultGloss: '',
    isActive: true,
  });

  const moduleOptions = [
    { label: 'Caja', value: 'CAJA' },
    { label: 'Créditos', value: 'CREDITOS' },
    { label: 'Ahorros', value: 'AHORROS' },
    { label: 'DPF', value: 'DPF' },
    { label: 'Tesorería', value: 'TESORERIA' },
    { label: 'Contabilidad', value: 'CONTABILIDAD' },
  ];

  async function loadAll(): Promise<void> {
    loading.value = true;
    try {
      const [tpls, vts, accs] = await Promise.all([
        accountingService.getOperationTemplates(),
        accountingService.getVoucherTypes(),
        accountingService.getAccounts({ accountType: 'MOVEMENT' }),
      ]);
      templates.value = tpls;
      voucherTypes.value = vts;
      movementAccounts.value = accs.filter((a) => a.isActive);
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  function openCreate(): void {
    editingId.value = null;
    form.value = {
      code: '',
      name: '',
      sourceModule: 'CAJA',
      voucherTypeId: voucherTypes.value[0]?.id || '',
      debitAccountId: '',
      creditAccountId: '',
      defaultGloss: '',
      isActive: true,
    };
    dialogOpen.value = true;
  }

  function openEdit(tpl: AccountingOperationTemplate): void {
    editingId.value = tpl.id;
    form.value = {
      code: tpl.code,
      name: tpl.name,
      sourceModule: tpl.sourceModule,
      voucherTypeId: tpl.voucherTypeId,
      debitAccountId: tpl.debitAccountId,
      creditAccountId: tpl.creditAccountId,
      defaultGloss: tpl.defaultGloss || '',
      isActive: tpl.isActive,
    };
    dialogOpen.value = true;
  }

  async function saveTemplate(): Promise<void> {
    if (!form.value.code.trim() || !form.value.name.trim() || !form.value.debitAccountId || !form.value.creditAccountId) {
      return;
    }
    saving.value = true;
    try {
      if (editingId.value) {
        await accountingService.updateOperationTemplate(editingId.value, form.value);
        notifySuccess('Plantilla actualizada correctamente');
      } else {
        await accountingService.createOperationTemplate(form.value);
        notifySuccess('Plantilla automática creada correctamente');
      }
      dialogOpen.value = false;
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      saving.value = false;
    }
  }

  onMounted(() => {
    void loadAll();
  });

  return {
    templates,
    voucherTypes,
    movementAccounts,
    loading,
    saving,
    dialogOpen,
    editingId,
    form,
    moduleOptions,
    openCreate,
    openEdit,
    saveTemplate,
  };
}
