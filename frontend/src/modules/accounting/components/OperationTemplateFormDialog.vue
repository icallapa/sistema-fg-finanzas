<script setup lang="ts">
import { ref, computed } from 'vue';
import type { QForm } from 'quasar';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import OperationTemplateHelpDialog from './OperationTemplateHelpDialog.vue';
import type { Account, VoucherType } from '@/models';

export interface EditableTemplateLine {
  side: 'DEBIT' | 'CREDIT';
  accountId: string;
  amountConcept: string;
  percentage: number;
  lineGloss: string;
}

export interface TemplateFormState {
  code: string;
  name: string;
  sourceModule: string;
  currencyCode: 'BOB' | 'USD';
  voucherTypeId: string;
  defaultGloss: string;
  isActive: boolean;
  lines: EditableTemplateLine[];
}

const props = defineProps<{
  modelValue: boolean;
  editingId: string | null;
  loading: boolean;
  form: TemplateFormState;
  voucherTypes: VoucherType[];
  movementAccounts: Account[];
  moduleOptions: { label: string; value: string }[];
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'save'): void;
  (e: 'add-line'): void;
  (e: 'remove-line', index: number): void;
}>();

const formRef = ref<QForm | null>(null);
const helpOpen = ref(false);

const currencyOptions = [
  { label: 'BOB — Bolivianos', value: 'BOB' },
  { label: 'USD — Dólares', value: 'USD' },
];

const sideOptions = [
  { label: 'DEBE', value: 'DEBIT' },
  { label: 'HABER', value: 'CREDIT' },
];

const conceptOptions = [
  { label: 'TOTAL', value: 'TOTAL' },
  { label: 'CAPITAL', value: 'CAPITAL' },
  { label: 'INTERES', value: 'INTERES' },
  { label: 'MORA', value: 'MORA' },
  { label: 'COMISION', value: 'COMISION' },
  { label: 'SEGURO', value: 'SEGURO' },
  { label: 'IMPUESTO', value: 'IMPUESTO' },
  { label: 'OTRO', value: 'OTRO' },
];

const voucherTypeOptions = computed(() =>
  props.voucherTypes.map((vt) => ({ label: `${vt.code} — ${vt.name}`, value: vt.id })),
);

const accountOptions = computed(() =>
  props.movementAccounts.map((a) => ({
    label: `${a.code} — ${a.name} (${a.currencyCode})`,
    value: a.id,
  })),
);

const hasDebitAndCredit = computed(() => {
  const hasDebit = props.form.lines.some((l) => l.side === 'DEBIT' && Boolean(l.accountId));
  const hasCredit = props.form.lines.some((l) => l.side === 'CREDIT' && Boolean(l.accountId));
  return hasDebit && hasCredit;
});

const requiredRule = [(val: string) => (!!val && val.trim().length > 0) || 'Campo requerido'];

async function handleSave(): Promise<void> {
  const valid = await formRef.value?.validate();
  if (!valid || !hasDebitAndCredit.value) return;
  emit('save');
}
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    :title="editingId ? 'Editar Plantilla Automática' : 'Nueva Plantilla Automática'"
    persistent
    max-width="1150px"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <template #header-actions>
      <q-btn
        icon="help_outline"
        flat
        round
        dense
        color="info"
        class="q-mr-xs"
        aria-label="Ayuda sobre plantillas"
        @click="helpOpen = true"
      >
        <q-tooltip>Ayuda: Conceptos y reglas</q-tooltip>
      </q-btn>
    </template>

    <q-form ref="formRef" greedy class="q-gutter-y-sm">
      <div class="row q-col-gutter-sm">
        <div class="col-12 col-sm-3">
          <BaseInput
            v-model="form.code"
            label="Código"
            placeholder="CAJA_DEPOSITO_MN"
            :disable="Boolean(editingId)"
            :rules="requiredRule"
            lazy-rules
          />
        </div>
        <div class="col-12 col-sm-3">
          <BaseSelect
            v-model="form.sourceModule"
            label="Módulo Origen"
            :options="moduleOptions"
            emit-value
            map-options
          />
        </div>
        <div class="col-12 col-sm-4">
          <BaseSelect
            v-model="form.voucherTypeId"
            label="Tipo de Comprobante"
            :options="voucherTypeOptions"
            emit-value
            map-options
          />
        </div>
        <div class="col-12 col-sm-2">
          <BaseSelect
            v-model="form.currencyCode"
            label="Moneda"
            :options="currencyOptions"
            emit-value
            map-options
          />
        </div>
      </div>

      <div class="row q-col-gutter-sm">
        <div class="col-12 col-sm-6">
          <BaseInput
            v-model="form.name"
            label="Nombre de la Operación"
            placeholder="ej. Pago de Cuota de Crédito M/N"
            :rules="requiredRule"
            lazy-rules
          />
        </div>
        <div class="col-12 col-sm-6">
          <BaseInput
            v-model="form.defaultGloss"
            label="Glosa por Defecto"
            placeholder="ej. Contabilización automática de cuota"
          />
        </div>
      </div>

      <div class="row items-center justify-between q-mt-md">
        <div class="text-subtitle2 text-weight-bold text-primary">
          Reglas de Imputación (Debe / Haber)
        </div>
        <BaseButton
          label="Agregar Línea"
          icon="add"
          color="primary"
          flat
          size="sm"
          @click="emit('add-line')"
        />
      </div>

      <q-markup-table flat bordered dense>
        <thead class="bg-grey-1">
          <tr>
            <th style="width: 12%">Lado</th>
            <th style="width: 38%">Cuenta Contable (Movimiento)</th>
            <th style="width: 15%">Concepto Importe</th>
            <th class="text-right" style="width: 10%">%</th>
            <th style="width: 21%">Glosa de Línea</th>
            <th style="width: 4%"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(line, idx) in form.lines" :key="idx">
            <td>
              <BaseSelect
                v-model="line.side"
                :options="sideOptions"
                emit-value
                map-options
                dense
              />
            </td>
            <td>
              <BaseSelect
                v-model="line.accountId"
                :options="accountOptions"
                emit-value
                map-options
                dense
              />
            </td>
            <td>
              <BaseSelect
                v-model="line.amountConcept"
                :options="conceptOptions"
                emit-value
                map-options
                dense
              />
            </td>
            <td>
              <BaseInput
                v-model.number="line.percentage"
                type="number"
                step="0.01"
                dense
              />
            </td>
            <td>
              <BaseInput v-model="line.lineGloss" placeholder="Opcional..." dense />
            </td>
            <td class="text-center">
              <q-btn
                icon="close"
                flat
                round
                dense
                size="xs"
                color="negative"
                :disable="form.lines.length <= 2"
                @click="emit('remove-line', idx)"
              />
            </td>
          </tr>
        </tbody>
      </q-markup-table>

      <div class="row items-center justify-between q-pt-xs">
        <q-toggle v-model="form.isActive" label="Plantilla Activa" color="positive" />
        <div v-if="!hasDebitAndCredit" class="text-caption text-negative">
          Debe asignar al menos una cuenta en DEBE y una cuenta en HABER.
        </div>
      </div>
    </q-form>

    <template #actions>
      <BaseButton label="Cancelar" color="grey-7" icon="close" @click="emit('update:modelValue', false)" />
      <BaseButton
        label="Guardar"
        color="primary"
        icon="save"
        unelevated
        :flat="false"
        :loading="loading"
        :disable="!hasDebitAndCredit"
        @click="handleSave"
      />
    </template>
  </BaseDialog>

  <OperationTemplateHelpDialog v-model="helpOpen" />
</template>
