import { ref, computed, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import type { Account, AccountingOperationTemplate, VoucherType } from '@/models';
import { accountingService } from '../services/accounting.service';
import { apiClient } from '@/core/http/api.client';
import { handleError, notifySuccess } from '@/core/http/error-handler';
import type {
  EditableTemplateLine,
  TemplateFormState,
} from '../components/OperationTemplateFormDialog.vue';

export interface OperationTemplateLineItem {
  id: string;
  lineNumber: number;
  side: 'DEBIT' | 'CREDIT';
  accountId: string;
  accountCode: string;
  accountName: string;
  accountCurrency: string;
  amountConcept: string;
  percentage: number;
  analysisConceptId: string | null;
  lineGloss: string | null;
}

export interface OperationTemplateFull extends AccountingOperationTemplate {
  currencyCode?: 'BOB' | 'USD';
  lines?: OperationTemplateLineItem[];
}

function createDefaultLines(): EditableTemplateLine[] {
  return [
    { side: 'DEBIT', accountId: '', amountConcept: 'TOTAL', percentage: 100, lineGloss: '' },
    { side: 'CREDIT', accountId: '', amountConcept: 'TOTAL', percentage: 100, lineGloss: '' },
  ];
}

export function useOperationTemplatesView() {
  const $q = useQuasar();
  const templates = ref<OperationTemplateFull[]>([]);
  const voucherTypes = ref<VoucherType[]>([]);
  const movementAccounts = ref<Account[]>([]);
  const loading = ref(false);
  const saving = ref(false);
  const dialogOpen = ref(false);
  const editingId = ref<string | null>(null);
  const search = ref('');
  const moduleFilter = ref<string | null>(null);

  const form = ref<TemplateFormState>({
    code: '',
    name: '',
    sourceModule: 'CAJA',
    currencyCode: 'BOB',
    voucherTypeId: '',
    defaultGloss: '',
    isActive: true,
    lines: createDefaultLines(),
  });

  const moduleOptions = [
    { label: 'Caja', value: 'CAJA' },
    { label: 'Créditos', value: 'CREDITOS' },
    { label: 'Ahorros', value: 'AHORROS' },
    { label: 'DPF', value: 'DPF' },
    { label: 'Tesorería', value: 'TESORERIA' },
    { label: 'Contabilidad', value: 'CONTABILIDAD' },
  ];

  const filteredTemplates = computed(() => {
    const q = search.value.trim().toLowerCase();
    return templates.value.filter((tpl) => {
      if (moduleFilter.value && tpl.sourceModule !== moduleFilter.value) return false;
      if (!q) return true;
      return (
        tpl.code.toLowerCase().includes(q) ||
        tpl.name.toLowerCase().includes(q) ||
        (tpl.defaultGloss || '').toLowerCase().includes(q)
      );
    });
  });

  async function loadAll(): Promise<void> {
    loading.value = true;
    try {
      const [tplsRes, vts, accs] = await Promise.all([
        apiClient.get<OperationTemplateFull[]>('/accounting/operation-templates'),
        accountingService.getVoucherTypes(),
        accountingService.getAccounts({ accountType: 'MOVEMENT' }),
      ]);
      templates.value = tplsRes.data;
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
      currencyCode: 'BOB',
      voucherTypeId: voucherTypes.value[0]?.id || '',
      defaultGloss: '',
      isActive: true,
      lines: createDefaultLines(),
    };
    dialogOpen.value = true;
  }

  function openEdit(tpl: OperationTemplateFull): void {
    editingId.value = tpl.id;
    const mappedLines: EditableTemplateLine[] =
      tpl.lines && tpl.lines.length >= 2
        ? tpl.lines.map((l) => ({
            side: l.side,
            accountId: l.accountId,
            amountConcept: l.amountConcept || 'TOTAL',
            percentage: Number(l.percentage ?? 100),
            lineGloss: l.lineGloss || '',
          }))
        : [
            {
              side: 'DEBIT',
              accountId: tpl.debitAccountId,
              amountConcept: 'TOTAL',
              percentage: 100,
              lineGloss: '',
            },
            {
              side: 'CREDIT',
              accountId: tpl.creditAccountId,
              amountConcept: 'TOTAL',
              percentage: 100,
              lineGloss: '',
            },
          ];

    form.value = {
      code: tpl.code,
      name: tpl.name,
      sourceModule: tpl.sourceModule,
      currencyCode: tpl.currencyCode || 'BOB',
      voucherTypeId: tpl.voucherTypeId,
      defaultGloss: tpl.defaultGloss || '',
      isActive: tpl.isActive,
      lines: mappedLines,
    };
    dialogOpen.value = true;
  }

  function addLine(): void {
    form.value.lines.push({
      side: 'CREDIT',
      accountId: '',
      amountConcept: 'TOTAL',
      percentage: 100,
      lineGloss: '',
    });
  }

  function removeLine(index: number): void {
    if (form.value.lines.length <= 2) return;
    form.value.lines.splice(index, 1);
  }

  async function saveTemplate(): Promise<void> {
    const validLines = form.value.lines.filter((l) => l.accountId);
    if (!form.value.code.trim() || !form.value.name.trim() || validLines.length < 2) {
      return;
    }

    const payload = {
      code: form.value.code.trim().toUpperCase(),
      name: form.value.name.trim(),
      sourceModule: form.value.sourceModule,
      currencyCode: form.value.currencyCode,
      voucherTypeId: form.value.voucherTypeId,
      defaultGloss: form.value.defaultGloss.trim() || null,
      isActive: form.value.isActive,
      lines: validLines.map((l) => ({
        side: l.side,
        accountId: l.accountId,
        amountConcept: l.amountConcept,
        percentage: Number(l.percentage || 100),
        lineGloss: l.lineGloss.trim() || null,
      })),
    };

    saving.value = true;
    try {
      if (editingId.value) {
        await apiClient.patch(`/accounting/operation-templates/${editingId.value}`, payload);
        notifySuccess('Plantilla actualizada correctamente');
      } else {
        await apiClient.post('/accounting/operation-templates', payload);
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

  function confirmDelete(tpl: OperationTemplateFull): void {
    $q.dialog({
      title: 'Eliminar plantilla',
      message: `¿Está seguro de eliminar la plantilla "${tpl.code} — ${tpl.name}"?`,
      cancel: { flat: true, color: 'grey-7' },
      ok: { unelevated: true, color: 'negative', label: 'Eliminar' },
      persistent: true,
    }).onOk(() => {
      void deleteTemplate(tpl.id);
    });
  }

  async function deleteTemplate(id: string): Promise<void> {
    try {
      await apiClient.delete(`/accounting/operation-templates/${id}`);
      notifySuccess('Plantilla eliminada correctamente');
      await loadAll();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  onMounted(() => {
    void loadAll();
  });

  return {
    templates,
    filteredTemplates,
    voucherTypes,
    movementAccounts,
    loading,
    saving,
    dialogOpen,
    editingId,
    search,
    moduleFilter,
    form,
    moduleOptions,
    openCreate,
    openEdit,
    addLine,
    removeLine,
    saveTemplate,
    confirmDelete,
  };
}
