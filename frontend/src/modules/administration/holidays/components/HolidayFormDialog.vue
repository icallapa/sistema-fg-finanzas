<script setup lang="ts">
import { ref, computed } from 'vue';
import type { QForm } from 'quasar';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import type { Branch, HolidayScope } from '@/models';

const props = defineProps<{
  modelValue: boolean;
  title: string;
  branches: Branch[];
  form: {
    holidayDate: string;
    name: string;
    description: string;
    scope: HolidayScope;
    branchId: string | null;
    isRecurring: boolean;
    isActive: boolean;
  };
  loading: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'save'): void;
  (e: 'cancel'): void;
}>();

const formRef = ref<QForm | null>(null);

const scopeOptions = [
  { label: 'Nacional (todas las agencias)', value: 'NATIONAL' },
  { label: 'Por Agencia / Departamental', value: 'BRANCH' },
];

const branchOptions = computed(() =>
  props.branches.map((b) => ({
    label: `${b.code} — ${b.name}`,
    value: b.id,
  })),
);

const requiredRule = [(val: string) => (!!val && val.trim().length > 0) || 'Campo requerido'];

async function handleSave(): Promise<void> {
  const valid = await formRef.value?.validate();
  if (!valid) return;
  emit('save');
}
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    :title="title"
    persistent
    @update:model-value="emit('update:modelValue', $event)"
    @cancel="emit('cancel')"
  >
    <q-form ref="formRef" greedy class="q-gutter-y-sm">
      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-5">
          <BaseInput
            v-model="form.holidayDate"
            label="Fecha"
            type="date"
            :rules="requiredRule"
            lazy-rules
          />
        </div>
        <div class="col-12 col-sm-7">
          <BaseInput
            v-model="form.name"
            label="Nombre del Feriado"
            placeholder="ej. Efeméride Departamental"
            :rules="requiredRule"
            lazy-rules
          />
        </div>
      </div>

      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-6">
          <BaseSelect
            v-model="form.scope"
            label="Alcance"
            :options="scopeOptions"
            emit-value
            map-options
          />
        </div>
        <div v-if="form.scope === 'BRANCH'" class="col-12 col-sm-6">
          <BaseSelect
            v-model="form.branchId"
            label="Agencia"
            :options="branchOptions"
            emit-value
            map-options
          />
        </div>
      </div>

      <BaseInput
        v-model="form.description"
        label="Descripción / Observación"
        type="textarea"
        autogrow
      />

      <div class="row q-col-gutter-md q-pt-xs">
        <div class="col-12 col-sm-6">
          <q-toggle v-model="form.isRecurring" label="Feriado fijo anual" color="primary" />
        </div>
        <div class="col-12 col-sm-6">
          <q-toggle v-model="form.isActive" label="Activo" color="positive" />
        </div>
      </div>
    </q-form>

    <template #actions>
      <BaseButton label="Cancelar" color="grey-7" icon="close" @click="emit('cancel')" />
      <BaseButton label="Guardar" color="primary" icon="save" :loading="loading" @click="handleSave" />
    </template>
  </BaseDialog>
</template>
