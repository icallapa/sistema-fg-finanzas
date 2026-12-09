<script setup lang="ts">
import { watch } from 'vue';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import type {
  ConfigurationCategory,
  ConfigurationValueType,
  CreateConfigurationPayload,
} from '@/models';
import { useConfigurationForm } from '../composables/useConfigurationForm';

const props = defineProps<{
  modelValue: boolean;
  defaultCategory: ConfigurationCategory;
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'submit', payload: CreateConfigurationPayload): void;
}>();

const {
  formRef,
  form,
  categoryOptions,
  valueTypeOptions,
  keyRules,
  labelRules,
  resetForm,
  handleTypeChange,
  buildValidatedPayload,
} = useConfigurationForm();

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      resetForm(props.defaultCategory);
    }
  },
);

async function onSave(): Promise<void> {
  const payload = await buildValidatedPayload();
  if (!payload) return;
  emit('submit', payload);
}
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    title="Nuevo Parámetro de Configuración"
    max-width="560px"
    confirm-label="Crear Parámetro"
    persistent
    @update:model-value="emit('update:modelValue', $event)"
    @save="onSave"
  >
    <q-form
      :ref="(el) => { formRef = el as never }"
      class="q-gutter-y-md"
      @submit.prevent="onSave"
    >
      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-6">
          <BaseInput
            v-model="form.key"
            label="Clave única (key) *"
            placeholder="ej. corp.website"
            :rules="keyRules"
            lazy-rules
          />
        </div>

        <div class="col-12 col-sm-6">
          <BaseInput
            v-model="form.label"
            label="Etiqueta visible *"
            placeholder="ej. Sitio Web Oficial"
            :rules="labelRules"
            lazy-rules
          />
        </div>

        <div class="col-12 col-sm-6">
          <BaseSelect
            v-model="form.category"
            :options="categoryOptions"
            label="Categoría"
            emit-value
            map-options
          />
        </div>

        <div class="col-12 col-sm-6">
          <BaseSelect
            :model-value="form.valueType"
            :options="valueTypeOptions"
            label="Tipo de Dato"
            emit-value
            map-options
            @update:model-value="(val: ConfigurationValueType) => handleTypeChange(val)"
          />
        </div>

        <div class="col-12 col-sm-8">
          <q-toggle
            v-if="form.valueType === 'BOOLEAN'"
            :model-value="form.value === 'true'"
            label="Valor inicial activo"
            color="primary"
            @update:model-value="(val: boolean) => { form.value = val ? 'true' : 'false'; }"
          />
          <BaseInput
            v-else
            v-model="form.value"
            label="Valor inicial"
            placeholder="Valor del parámetro"
          />
        </div>

        <div class="col-12 col-sm-4">
          <BaseInput
            v-model="form.displayOrder"
            type="number"
            label="Orden visual"
          />
        </div>

        <div class="col-12">
          <BaseInput
            v-model="form.description"
            type="textarea"
            autogrow
            label="Descripción"
            placeholder="Explica brevemente el uso de este parámetro"
          />
        </div>

        <div class="col-12">
          <q-toggle
            v-model="form.isPublic"
            color="teal"
            label="Exponer públicamente antes de iniciar sesión (Login / Branding)"
          />
        </div>
      </div>
    </q-form>
  </BaseDialog>
</template>
