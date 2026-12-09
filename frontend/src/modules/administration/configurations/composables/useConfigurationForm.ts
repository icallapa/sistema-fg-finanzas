import { ref, reactive } from 'vue';
import type { QForm } from 'quasar';
import type {
  ConfigurationCategory,
  ConfigurationValueType,
  CreateConfigurationPayload,
} from '@/models';

export interface ConfigurationFormState {
  key: string;
  label: string;
  category: ConfigurationCategory;
  valueType: ConfigurationValueType;
  value: string;
  description: string;
  isPublic: boolean;
  displayOrder: number;
}

export function useConfigurationForm() {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const formRef = ref<QForm | null>(null);

  const form = reactive<ConfigurationFormState>({
    key: '',
    label: '',
    category: 'GENERAL',
    valueType: 'STRING',
    value: '',
    description: '',
    isPublic: false,
    displayOrder: 10,
  });

  const categoryOptions: Array<{ label: string; value: ConfigurationCategory }> = [
    { label: 'General', value: 'GENERAL' },
    { label: 'Seguridad / Autenticación', value: 'SECURITY' },
    { label: 'Apariencia', value: 'APPEARANCE' },
  ];

  const valueTypeOptions: Array<{ label: string; value: ConfigurationValueType }> = [
    { label: 'Texto (STRING)', value: 'STRING' },
    { label: 'Correo (EMAIL)', value: 'EMAIL' },
    { label: 'Numérico (NUMBER)', value: 'NUMBER' },
    { label: 'Booleano (BOOLEAN)', value: 'BOOLEAN' },
    { label: 'Color Hex (COLOR)', value: 'COLOR' },
    { label: 'Objeto JSON (JSON)', value: 'JSON' },
  ];

  const keyRules = [
    (val: string): true | string => (Boolean(val && val.trim()) ? true : 'La clave es obligatoria'),
    (val: string): true | string =>
      /^[a-z0-9_]+(\.[a-z0-9_]+)*$/.test(val)
        ? true
        : 'Use minúsculas, números, guiones bajos y puntos (ej. corp.website)',
  ];

  const labelRules = [
    (val: string): true | string => (Boolean(val && val.trim()) ? true : 'La etiqueta es obligatoria'),
  ];

  function resetForm(defaultCategory: ConfigurationCategory = 'GENERAL'): void {
    form.key = '';
    form.label = '';
    form.category = defaultCategory;
    form.valueType = 'STRING';
    form.value = '';
    form.description = '';
    form.isPublic = false;
    form.displayOrder = 10;
  }

  function handleTypeChange(nextType: ConfigurationValueType): void {
    form.valueType = nextType;
    if (nextType === 'BOOLEAN') {
      form.value = 'false';
    } else if (nextType === 'COLOR') {
      form.value = '#1976D2';
    } else if (nextType === 'JSON') {
      form.value = '{}';
    } else {
      form.value = '';
    }
  }

  async function buildValidatedPayload(): Promise<CreateConfigurationPayload | null> {
    const valid = await formRef.value?.validate();
    if (!valid) {
      return null;
    }

    return {
      key: form.key.trim(),
      label: form.label.trim(),
      category: form.category,
      valueType: form.valueType,
      value: form.value !== '' ? form.value : null,
      description: form.description.trim() || null,
      isPublic: form.isPublic,
      isEditable: true,
      displayOrder: Number(form.displayOrder) || 0,
    };
  }

  return {
    formRef,
    form,
    categoryOptions,
    valueTypeOptions,
    keyRules,
    labelRules,
    resetForm,
    handleTypeChange,
    buildValidatedPayload,
  };
}
