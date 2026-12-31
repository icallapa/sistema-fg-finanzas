<script setup lang="ts">
import { ref, computed } from 'vue';
import type { QForm } from 'quasar';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import AccountHelpDialog from './AccountHelpDialog.vue';
import {
  ACCOUNT_LEVEL_LENGTHS,
  type AccountStructureLevel,
  type AnalysisType,
  type CreateAccountPayload,
} from '@/models';

const props = defineProps<{
  modelValue: boolean;
  title: string;
  isEditing: boolean;
  loading: boolean;
  form: CreateAccountPayload;
  analysisTypes: AnalysisType[];
  structureLevels?: AccountStructureLevel[];
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'save'): void;
  (e: 'cancel'): void;
}>();

const formRef = ref<QForm | null>(null);
const helpOpen = ref(false);

const activeLengths = computed(() =>
  props.structureLevels && props.structureLevels.length > 0
    ? props.structureLevels.map((l) => l.cumulativeLength)
    : [...ACCOUNT_LEVEL_LENGTHS],
);

const structurePattern = computed(() =>
  props.structureLevels && props.structureLevels.length > 0
    ? props.structureLevels.map((l) => l.segmentDigits).join('-')
    : '1-1-1-2-2',
);

const detectedLevel = computed(() => {
  const len = (props.form.code || '').trim().length;
  const idx = activeLengths.value.indexOf(len);
  return idx === -1 ? null : idx + 1;
});

const typeOptions = [
  { label: 'Título / Agrupación', value: 'TITLE' },
  { label: 'Movimiento (Analítica)', value: 'MOVEMENT' },
];

const currencyOptions = [
  { label: 'BOB — Moneda Nacional (Bs.)', value: 'BOB' },
  { label: 'USD — Moneda Extranjera ($us)', value: 'USD' },
  { label: 'UFV — Unidad de Fomento', value: 'UFV' },
  { label: 'MULTI — Multimoneda (Títulos)', value: 'MULTI' },
];

const analysisOptions = computed(() =>
  props.analysisTypes.map((t) => ({ label: `${t.code} — ${t.name}`, value: t.id })),
);

const codeRules = [
  (val: string) => (!!val && /^\d+$/.test(val.trim())) || 'Solo dígitos numéricos',
  (val: string) =>
    activeLengths.value.includes(val.trim().length) ||
    `Estructura ${structurePattern.value}: debe tener ${activeLengths.value.join(', ')} dígitos`,
];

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
    <template #header-actions>
      <q-btn
        icon="help_outline"
        flat
        round
        dense
        color="info"
        class="q-mr-xs"
        aria-label="Ayuda sobre los campos"
        @click="helpOpen = true"
      >
        <q-tooltip>Ayuda sobre los campos</q-tooltip>
      </q-btn>
    </template>

    <q-form ref="formRef" greedy class="q-gutter-y-sm">
      <div class="row q-col-gutter-md items-center">
        <div class="col-12 col-sm-5">
          <BaseInput
            v-model="form.code"
            label="Código de Cuenta"
            placeholder="ej. 1110101"
            :disable="isEditing"
            :rules="codeRules"
            lazy-rules
          />
        </div>
        <div class="col-12 col-sm-7">
          <q-badge
            v-if="detectedLevel"
            color="teal-1"
            text-color="primary"
            class="q-pa-sm text-weight-bold"
          >
            Nivel {{ detectedLevel }} de {{ activeLengths.length }} (Estructura {{ structurePattern }})
          </q-badge>
          <div v-else class="text-caption text-grey-6">
            Niveles válidos ({{ structurePattern }}): {{ activeLengths.join(', ') }} dígitos
          </div>
        </div>
      </div>

      <BaseInput
        v-model="form.name"
        label="Nombre / Descripción de la Cuenta"
        placeholder="ej. Caja Moneda Nacional"
        :rules="requiredRule"
        lazy-rules
      />

      <div class="row q-col-gutter-md q-pb-md">
        <div class="col-12 col-sm-6">
          <BaseSelect
            v-model="form.accountType"
            label="Tipo de Cuenta"
            :options="typeOptions"
            emit-value
            map-options
          />
        </div>
        <div class="col-12 col-sm-6">
          <BaseSelect
            v-model="form.currencyCode"
            label="Moneda"
            :options="currencyOptions"
            emit-value
            map-options
          />
        </div>
      </div>

      <div class="row q-col-gutter-md q-pt-md">
        <div class="col-12 col-sm-4">
          <q-toggle v-model="form.isRevaluable" label="Revaluable (TC/UFV)" color="primary" />
        </div>
        <div class="col-12 col-sm-4">
          <q-toggle v-model="form.requiresAnalysis" label="Análisis Adicional" color="indigo" />
        </div>
        <div class="col-12 col-sm-4">
          <q-toggle v-model="form.isActive" label="Cuenta Activa" color="positive" />
        </div>
      </div>

      <BaseSelect
        v-if="form.requiresAnalysis"
        v-model="form.analysisTypeId"
        label="Tipo de Análisis Adicional"
        :options="analysisOptions"
        emit-value
        map-options
        clearable
      />
    </q-form>

    <template #actions>
      <BaseButton label="Cancelar" color="grey-7" icon="close" @click="emit('cancel')" />
      <BaseButton label="Guardar" color="primary" icon="save" :loading="loading" @click="handleSave" />
    </template>
  </BaseDialog>

  <AccountHelpDialog v-model="helpOpen" />
</template>
