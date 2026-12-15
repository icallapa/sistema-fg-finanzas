<script setup lang="ts">
import { ref } from 'vue';
import type { QForm } from 'quasar';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseInput from '@/components/base/BaseInput.vue';

defineProps<{
  modelValue: boolean;
  title: string;
  form: {
    code: string;
    name: string;
    city: string;
    address: string;
    phone: string;
    isHeadquarters: boolean;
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
        <div class="col-12 col-sm-4">
          <BaseInput
            v-model="form.code"
            label="Código"
            placeholder="ej. 002"
            :rules="requiredRule"
            lazy-rules
          />
        </div>
        <div class="col-12 col-sm-8">
          <BaseInput
            v-model="form.name"
            label="Nombre de Agencia"
            placeholder="ej. Agencia Norte"
            :rules="requiredRule"
            lazy-rules
          />
        </div>
      </div>

      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-6">
          <BaseInput
            v-model="form.city"
            label="Ciudad"
            placeholder="ej. Santa Cruz"
          />
        </div>
        <div class="col-12 col-sm-6">
          <BaseInput
            v-model="form.phone"
            label="Teléfono"
            placeholder="ej. 3-3456789"
          />
        </div>
      </div>

      <BaseInput
        v-model="form.address"
        label="Dirección"
        placeholder="Av. Principal #123"
      />

      <div class="row q-col-gutter-md q-pt-xs">
        <div class="col-12 col-sm-6">
          <q-toggle v-model="form.isHeadquarters" label="Oficina Central / Matriz" color="primary" />
        </div>
        <div class="col-12 col-sm-6">
          <q-toggle v-model="form.isActive" label="Agencia Activa" color="positive" />
        </div>
      </div>
    </q-form>

    <template #actions>
      <BaseButton label="Cancelar" color="grey-7" icon="close" @click="emit('cancel')" />
      <BaseButton label="Guardar" color="primary" icon="save" :loading="loading" @click="handleSave" />
    </template>
  </BaseDialog>
</template>
