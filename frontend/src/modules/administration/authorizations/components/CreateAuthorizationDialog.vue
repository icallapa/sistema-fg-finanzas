<script setup lang="ts">
import { ref, computed } from 'vue';
import type { QForm } from 'quasar';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import type {
  AuthorizationModule,
  AuthorizationUserSummary,
  Branch,
  CreateAuthorizationPayload,
} from '@/models';

const props = defineProps<{
  modelValue: boolean;
  loading: boolean;
  branches: Branch[];
  supervisors: AuthorizationUserSummary[];
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'submit', payload: CreateAuthorizationPayload): void;
}>();

const formRef = ref<QForm | null>(null);
const form = ref<CreateAuthorizationPayload>({
  module: 'CONTABILIDAD',
  operationType: 'ASIENTO_MAYOR',
  operationReference: '',
  title: '',
  description: '',
  clientReference: '',
  currency: 'BOB',
  amount: 0,
  branchId: undefined,
  assignedAuthorizerId: undefined,
});

const moduleOptions: Array<{ label: string; value: AuthorizationModule }> = [
  { label: 'Contabilidad', value: 'CONTABILIDAD' },
  { label: 'Caja', value: 'CAJA' },
  { label: 'Créditos', value: 'CREDITOS' },
  { label: 'Ahorros', value: 'AHORROS' },
  { label: 'DPF', value: 'DPF' },
  { label: 'Tesorería', value: 'TESORERIA' },
  { label: 'Administración', value: 'ADMINISTRACION' },
];

const currencyOptions = [
  { label: 'BOB — Bolivianos', value: 'BOB' },
  { label: 'USD — Dólares', value: 'USD' },
];

const branchOptions = computed(() =>
  props.branches.map((b) => ({ label: `${b.code} — ${b.name}`, value: b.id })),
);

const supervisorOptions = computed(() =>
  props.supervisors.map((s) => ({
    label: `${s.firstName} ${s.lastName} (${s.userType})`,
    value: s.id,
  })),
);

const requiredRule = [(val: string) => (!!val && val.trim().length > 0) || 'Campo requerido'];

async function handleSubmit(): Promise<void> {
  const valid = await formRef.value?.validate();
  if (!valid) return;
  emit('submit', { ...form.value, amount: Number(form.value.amount) });
}
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    title="Nueva Solicitud de Autorización"
    persistent
    @update:model-value="emit('update:modelValue', $event)"
    @cancel="emit('update:modelValue', false)"
  >
    <q-form ref="formRef" greedy class="q-gutter-y-sm">
      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-6">
          <BaseSelect
            v-model="form.module"
            label="Módulo"
            :options="moduleOptions"
            emit-value
            map-options
          />
        </div>
        <div class="col-12 col-sm-6">
          <BaseInput
            v-model="form.operationType"
            label="Tipo de Operación"
            placeholder="ej. ASIENTO_MAYOR"
            :rules="requiredRule"
            lazy-rules
          />
        </div>
      </div>

      <BaseInput
        v-model="form.title"
        label="Título / Concepto"
        placeholder="ej. Aprobación de asiento contable por ajuste"
        :rules="requiredRule"
        lazy-rules
      />

      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-6">
          <BaseInput
            v-model="form.operationReference"
            label="Nro. Operación / Comprobante"
            placeholder="ej. CBTE-2026-001"
          />
        </div>
        <div class="col-12 col-sm-6">
          <BaseInput
            v-model="form.clientReference"
            label="Cliente / Cuenta"
            placeholder="Opcional"
          />
        </div>
      </div>

      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-4">
          <BaseSelect
            v-model="form.currency"
            label="Moneda"
            :options="currencyOptions"
            emit-value
            map-options
          />
        </div>
        <div class="col-12 col-sm-8">
          <BaseInput
            v-model.number="form.amount"
            label="Importe"
            type="number"
          />
        </div>
      </div>

      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-6">
          <BaseSelect
            v-model="form.branchId"
            label="Agencia"
            :options="branchOptions"
            emit-value
            map-options
            clearable
          />
        </div>
        <div class="col-12 col-sm-6">
          <BaseSelect
            v-model="form.assignedAuthorizerId"
            label="Supervisor Asignado (Opcional)"
            :options="supervisorOptions"
            emit-value
            map-options
            clearable
          />
        </div>
      </div>

      <BaseInput
        v-model="form.description"
        label="Glosa / Justificación"
        type="textarea"
        autogrow
      />
    </q-form>

    <template #actions>
      <BaseButton label="Cancelar" color="grey-7" icon="close" @click="emit('update:modelValue', false)" />
      <BaseButton label="Enviar Solicitud" color="primary" icon="send" :loading="loading" @click="handleSubmit" />
    </template>
  </BaseDialog>
</template>
