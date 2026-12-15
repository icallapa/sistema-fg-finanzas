import { ref, reactive, computed, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import type {
  ConfigurationCategory,
  ConfigurationItem,
  CreateConfigurationPayload,
} from '@/models';
import { configurationService } from '../services/configuration.service';
import { useConfigurationStore } from '@/core/store/configuration.store';
import { handleError } from '@/core/http/error-handler';
import { usePermissions } from '@/core/composables/usePermissions';

export function useConfigurationsView() {
  const $q = useQuasar();
  const configStore = useConfigurationStore();
  const { can } = usePermissions();

  const activeTab = ref<ConfigurationCategory>('GENERAL');
  const rows = ref<ConfigurationItem[]>([]);
  const draftValues = reactive<Record<string, string | null>>({});
  const loading = ref(false);
  const saving = ref(false);
  const creating = ref(false);
  const showCreateDialog = ref(false);

  const canUpdate = computed(() => can('configuracion:update'));

  const logoItem = computed(() => rows.value.find((item) => item.key === 'corp.logo_url') ?? null);
  const draftLogoUrl = computed(() => draftValues['corp.logo_url'] ?? null);
  const draftCorpName = computed(() => draftValues['corp.name'] || 'Mi Empresa');
  const draftSystemName = computed(() => draftValues['system.name'] || 'ERP Corporativo');
  const draftPrimaryColor = computed(() => draftValues['ui.primary_color'] || '#029686');
  const draftSecondaryColor = computed(() => draftValues['ui.secondary_color'] || '#26A69A');

  const generalRows = computed(() =>
    rows.value.filter((item) => item.category === 'GENERAL' && item.key !== 'corp.logo_url'),
  );
  const securityRows = computed(() =>
    rows.value.filter((item) => item.category === 'SECURITY'),
  );
  const appearanceRows = computed(() =>
    rows.value.filter((item) => item.category === 'APPEARANCE'),
  );
  const mailRows = computed(() =>
    rows.value.filter((item) => item.category === 'MAIL'),
  );
  const testingMail = ref(false);

  const hasChanges = computed(() =>
    rows.value.some((item) => (draftValues[item.key] ?? null) !== (item.value ?? null)),
  );

  function syncDrafts(items: ConfigurationItem[]): void {
    for (const item of items) {
      draftValues[item.key] = item.value;
    }
  }

  async function loadData(): Promise<void> {
    loading.value = true;
    try {
      const data = await configurationService.getAllRows();
      rows.value = data;
      syncDrafts(data);
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  function updateDraftValue(item: ConfigurationItem, nextValue: string | null): void {
    draftValues[item.key] = nextValue;

    if (
      item.valueType === 'BOOLEAN' &&
      nextValue === 'true' &&
      item.metadata?.exclusiveGroup
    ) {
      const group = item.metadata.exclusiveGroup;
      for (const peer of rows.value) {
        if (peer.key !== item.key && peer.metadata?.exclusiveGroup === group) {
          draftValues[peer.key] = 'false';
        }
      }
    }
  }

  function handleLogoChange(base64DataUrl: string | null): void {
    draftValues['corp.logo_url'] = base64DataUrl;
  }

  async function saveChanges(): Promise<void> {
    const changedItems = rows.value
      .filter((item) => (draftValues[item.key] ?? null) !== (item.value ?? null))
      .map((item) => ({
        key: item.key,
        value: draftValues[item.key] ?? null,
      }));

    if (changedItems.length === 0) {
      $q.notify({
        type: 'info',
        message: 'No hay cambios pendientes por guardar',
      });
      return;
    }

    saving.value = true;
    try {
      const updated = await configurationService.bulkUpdateRows({ items: changedItems });
      rows.value = updated;
      syncDrafts(updated);
      await configStore.loadConfiguration(true);

      $q.notify({
        type: 'positive',
        message: 'Parámetros de configuración actualizados correctamente',
      });
    } catch (error: unknown) {
      handleError(error);
    } finally {
      saving.value = false;
    }
  }

  function openCreateDialog(): void {
    showCreateDialog.value = true;
  }

  async function handleCreateParameter(payload: CreateConfigurationPayload): Promise<void> {
    creating.value = true;
    try {
      await configurationService.createRow(payload);
      showCreateDialog.value = false;
      await loadData();
      await configStore.loadConfiguration(true);

      $q.notify({
        type: 'positive',
        message: `Parámetro '${payload.key}' registrado correctamente`,
      });
    } catch (error: unknown) {
      handleError(error);
    } finally {
      creating.value = false;
    }
  }

  function confirmDeleteRow(item: ConfigurationItem): void {
    $q.dialog({
      title: 'Eliminar parámetro',
      message: `¿Deseas eliminar el parámetro "${item.label}" (${item.key})?`,
      cancel: { label: 'Cancelar', flat: true, color: 'grey-7' },
      ok: { label: 'Eliminar', unelevated: true, color: 'negative' },
      persistent: true,
    }).onOk(() => {
      void deleteRow(item.id);
    });
  }

  async function deleteRow(id: string): Promise<void> {
    saving.value = true;
    try {
      await configurationService.delete(id);
      await loadData();
      await configStore.loadConfiguration(true);

      $q.notify({
        type: 'positive',
        message: 'Parámetro eliminado correctamente',
      });
    } catch (error: unknown) {
      handleError(error);
    } finally {
      saving.value = false;
    }
  }

  function promptTestMail(): void {
    $q.dialog({
      title: 'Probar configuración SMTP',
      message: 'Ingrese el correo electrónico de destino para enviar un mensaje de prueba (asegúrese de haber guardado los cambios primero):',
      prompt: {
        model: '',
        type: 'email',
        isValid: (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      },
      cancel: { label: 'Cancelar', flat: true, color: 'grey-7' },
      ok: { label: 'Enviar prueba', unelevated: true, color: 'primary' },
      persistent: true,
    }).onOk((toEmail: string) => {
      void sendTestMail(toEmail);
    });
  }

  async function sendTestMail(toEmail: string): Promise<void> {
    testingMail.value = true;
    try {
      const res = await configurationService.sendTestMail(toEmail);
      $q.notify({
        type: 'positive',
        message: res.message || 'Correo de prueba enviado correctamente',
      });
    } catch (error: unknown) {
      handleError(error);
    } finally {
      testingMail.value = false;
    }
  }

  onMounted(() => {
    void loadData();
  });

  return {
    activeTab,
    rows,
    draftValues,
    loading,
    saving,
    creating,
    showCreateDialog,
    canUpdate,
    logoItem,
    draftLogoUrl,
    draftCorpName,
    draftSystemName,
    draftPrimaryColor,
    draftSecondaryColor,
    generalRows,
    securityRows,
    appearanceRows,
    mailRows,
    testingMail,
    hasChanges,
    loadData,
    updateDraftValue,
    handleLogoChange,
    saveChanges,
    openCreateDialog,
    handleCreateParameter,
    confirmDeleteRow,
    promptTestMail,
  };
}
