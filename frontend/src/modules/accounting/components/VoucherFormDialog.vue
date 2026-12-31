<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseDateInput from '@/components/base/BaseDateInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import VoucherHelpDialog from './VoucherHelpDialog.vue';
import type {
  Account,
  AccountingVoucher,
  Branch,
  CreateVoucherPayload,
  VoucherType,
} from '@/models';

interface EditableLine {
  accountId: string;
  gloss: string;
  reference: string;
  debitBob: number;
  creditBob: number;
  debitUsd: number;
  creditUsd: number;
}

const props = defineProps<{
  modelValue: boolean;
  editingVoucher: AccountingVoucher | null;
  voucherTypes: VoucherType[];
  movementAccounts: Account[];
  branches: Branch[];
  defaultExchangeRate: number;
  loading: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'save', payload: CreateVoucherPayload): void;
}>();

const voucherTypeId = ref('');
const helpOpen = ref(false);
const branchId = ref<string | null>(null);
const accountingDate = ref(new Date().toISOString().slice(0, 10));
const exchangeRate = ref(6.96);
const beneficiary = ref('');
const referenceDocument = ref('');
const gloss = ref('');
const lines = ref<EditableLine[]>([]);

const voucherTypeOptions = computed(() =>
  props.voucherTypes.map((vt) => ({ label: `${vt.code} — ${vt.name}`, value: vt.id })),
);

const branchOptions = computed(() =>
  props.branches.map((b) => ({ label: `${b.code} — ${b.name}`, value: b.id })),
);

const accountOptions = computed(() =>
  props.movementAccounts.map((a) => ({
    label: `${a.code} — ${a.name} (${a.currencyCode})`,
    value: a.id,
  })),
);

const totalDebitBob = computed(() =>
  Number(lines.value.reduce((acc, l) => acc + Number(l.debitBob || 0), 0).toFixed(2)),
);
const totalCreditBob = computed(() =>
  Number(lines.value.reduce((acc, l) => acc + Number(l.creditBob || 0), 0).toFixed(2)),
);
const totalDebitUsd = computed(() =>
  Number(lines.value.reduce((acc, l) => acc + Number(l.debitUsd || 0), 0).toFixed(2)),
);
const totalCreditUsd = computed(() =>
  Number(lines.value.reduce((acc, l) => acc + Number(l.creditUsd || 0), 0).toFixed(2)),
);

const diffBob = computed(() => Number((totalDebitBob.value - totalCreditBob.value).toFixed(2)));
const diffUsd = computed(() => Number((totalDebitUsd.value - totalCreditUsd.value).toFixed(2)));
const isBalanced = computed(
  () => totalDebitBob.value > 0 && Math.abs(diffBob.value) < 0.01 && Math.abs(diffUsd.value) < 0.01,
);

function createEmptyLine(): EditableLine {
  return {
    accountId: '',
    gloss: '',
    reference: '',
    debitBob: 0,
    creditBob: 0,
    debitUsd: 0,
    creditUsd: 0,
  };
}

function addLine(): void {
  lines.value.push(createEmptyLine());
}

function removeLine(idx: number): void {
  if (lines.value.length <= 2) return;
  lines.value.splice(idx, 1);
}

function getTc(): number {
  const tc = Number(exchangeRate.value || 6.96);
  return tc > 0 ? tc : 6.96;
}

function onBobChange(line: EditableLine, side: 'debit' | 'credit'): void {
  const tc = getTc();
  if (side === 'debit') {
    const val = Number(line.debitBob || 0);
    if (val > 0) {
      line.creditBob = 0;
      line.creditUsd = 0;
      line.debitUsd = Number((val / tc).toFixed(2));
    } else {
      line.debitUsd = 0;
    }
  } else {
    const val = Number(line.creditBob || 0);
    if (val > 0) {
      line.debitBob = 0;
      line.debitUsd = 0;
      line.creditUsd = Number((val / tc).toFixed(2));
    } else {
      line.creditUsd = 0;
    }
  }
}

function onUsdChange(line: EditableLine, side: 'debit' | 'credit'): void {
  const tc = getTc();
  if (side === 'debit') {
    const val = Number(line.debitUsd || 0);
    if (val > 0) {
      line.creditUsd = 0;
      line.creditBob = 0;
      line.debitBob = Number((val * tc).toFixed(2));
    } else {
      line.debitBob = 0;
    }
  } else {
    const val = Number(line.creditUsd || 0);
    if (val > 0) {
      line.debitUsd = 0;
      line.debitBob = 0;
      line.creditBob = Number((val * tc).toFixed(2));
    } else {
      line.creditBob = 0;
    }
  }
}

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return;
    if (props.editingVoucher) {
      voucherTypeId.value = props.editingVoucher.voucherTypeId;
      branchId.value = props.editingVoucher.branchId || null;
      accountingDate.value = props.editingVoucher.accountingDate;
      exchangeRate.value = Number(props.editingVoucher.exchangeRate || props.defaultExchangeRate);
      beneficiary.value = props.editingVoucher.beneficiary || '';
      referenceDocument.value = props.editingVoucher.referenceDocument || '';
      gloss.value = props.editingVoucher.gloss;
      lines.value = (props.editingVoucher.lines || []).map((l) => ({
        accountId: l.accountId,
        gloss: l.gloss || '',
        reference: l.reference || '',
        debitBob: Number(l.debitBob),
        creditBob: Number(l.creditBob),
        debitUsd: Number(l.debitUsd),
        creditUsd: Number(l.creditUsd),
      }));
    } else {
      voucherTypeId.value = props.voucherTypes[0]?.id || '';
      branchId.value = props.branches[0]?.id || null;
      accountingDate.value = new Date().toISOString().slice(0, 10);
      exchangeRate.value = props.defaultExchangeRate || 6.96;
      beneficiary.value = '';
      referenceDocument.value = '';
      gloss.value = '';
      lines.value = [createEmptyLine(), createEmptyLine()];
    }
  },
);

function submit(postImmediately: boolean): void {
  if (!voucherTypeId.value || !gloss.value.trim()) return;
  const validLines = lines.value.filter(
    (l) => l.accountId && (Number(l.debitBob) > 0 || Number(l.creditBob) > 0),
  );
  if (validLines.length < 2) return;

  emit('save', {
    voucherTypeId: voucherTypeId.value,
    branchId: branchId.value || null,
    accountingDate: accountingDate.value,
    currencyCode: 'BOB',
    exchangeRate: Number(exchangeRate.value),
    beneficiary: beneficiary.value.trim() || null,
    referenceDocument: referenceDocument.value.trim() || null,
    gloss: gloss.value.trim(),
    postImmediately,
    lines: validLines.map((l) => ({
      accountId: l.accountId,
      gloss: l.gloss.trim() || gloss.value.trim(),
      reference: l.reference.trim() || null,
      debitBob: Number(l.debitBob || 0),
      creditBob: Number(l.creditBob || 0),
      debitUsd: Number(l.debitUsd || 0),
      creditUsd: Number(l.creditUsd || 0),
    })),
  });
}
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    :title="editingVoucher ? `Editar ${editingVoucher.voucherNumber}` : 'Nuevo Comprobante Contable'"
    persistent
    max-width="1320px"
    @update:model-value="emit('update:modelValue', $event)"
    @cancel="emit('update:modelValue', false)"
  >
    <template #header-actions>
      <q-btn
        icon="help_outline"
        flat
        round
        dense
        color="info"
        class="q-mr-xs"
        aria-label="Ayuda sobre tipos y estados de comprobantes"
        @click="helpOpen = true"
      >
        <q-tooltip>Ayuda: Tipos y estados</q-tooltip>
      </q-btn>
    </template>

    <div class="q-gutter-y-sm">
      <!-- Cabecera -->
      <div class="row q-col-gutter-sm">
        <div class="col-12 col-sm-3">
          <BaseSelect
            v-model="voucherTypeId"
            label="Tipo Comprobante"
            :options="voucherTypeOptions"
            emit-value
            map-options
            :disable="Boolean(editingVoucher)"
          />
        </div>
        <div class="col-12 col-sm-3">
          <BaseDateInput v-model="accountingDate" label="Fecha Contable" />
        </div>
        <div class="col-12 col-sm-3">
          <BaseSelect
            v-model="branchId"
            label="Agencia"
            :options="branchOptions"
            emit-value
            map-options
            clearable
          />
        </div>
        <div class="col-12 col-sm-3">
          <BaseInput
            v-model.number="exchangeRate"
            label="Tipo de Cambio ($us)"
            type="number"
            step="0.0001"
          />
        </div>
      </div>

      <div class="row q-col-gutter-sm">
        <div class="col-12 col-sm-6">
          <BaseInput v-model="beneficiary" label="Señores / Beneficiario" placeholder="Opcional" />
        </div>
        <div class="col-12 col-sm-6">
          <BaseInput v-model="referenceDocument" label="Documento / Referencia" placeholder="ej. FACT-001" />
        </div>
      </div>

      <BaseInput
        v-model="gloss"
        label="Glosa General (Por lo siguiente)"
        placeholder="Descripción clara del asiento contable"
      />

      <!-- Detalle de Líneas -->
      <div class="row items-center justify-between q-mt-md">
        <div class="text-subtitle2 text-weight-bold text-primary">Detalle de Movimientos</div>
        <BaseButton label="Agregar Línea" icon="add" color="primary" flat size="sm" @click="addLine" />
      </div>

      <q-markup-table flat bordered dense>
        <thead class="bg-grey-1">
          <tr>
            <th style="width: 28%">Cuenta Contable (Movimiento)</th>
            <th style="width: 20%">Glosa Línea</th>
            <th class="text-right" style="width: 12%">Debe Bs.</th>
            <th class="text-right" style="width: 12%">Haber Bs.</th>
            <th class="text-right" style="width: 12%">Debe $us</th>
            <th class="text-right" style="width: 12%">Haber $us</th>
            <th style="width: 4%"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(line, idx) in lines" :key="idx">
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
              <BaseInput v-model="line.gloss" placeholder="Glosa..." dense />
            </td>
            <td>
              <BaseInput
                v-model.number="line.debitBob"
                type="number"
                step="0.01"
                dense
                @update:model-value="onBobChange(line, 'debit')"
              />
            </td>
            <td>
              <BaseInput
                v-model.number="line.creditBob"
                type="number"
                step="0.01"
                dense
                @update:model-value="onBobChange(line, 'credit')"
              />
            </td>
            <td>
              <BaseInput
                v-model.number="line.debitUsd"
                type="number"
                step="0.01"
                dense
                @update:model-value="onUsdChange(line, 'debit')"
              />
            </td>
            <td>
              <BaseInput
                v-model.number="line.creditUsd"
                type="number"
                step="0.01"
                dense
                @update:model-value="onUsdChange(line, 'credit')"
              />
            </td>
            <td class="text-center">
              <q-btn
                icon="close"
                flat
                round
                dense
                size="xs"
                color="negative"
                :disable="lines.length <= 2"
                @click="removeLine(idx)"
              />
            </td>
          </tr>
        </tbody>
        <tfoot class="bg-grey-2 text-weight-bold">
          <tr>
            <td colspan="2" class="text-right">
              TOTALES
              <q-badge
                class="q-ml-sm"
                :color="isBalanced ? 'positive' : 'negative'"
              >
                {{ isBalanced ? 'CUADRADO' : `DESCUADRADO (${diffBob.toFixed(2)} Bs. / ${diffUsd.toFixed(2)} $us)` }}
              </q-badge>
            </td>
            <td class="text-right">{{ totalDebitBob.toFixed(2) }}</td>
            <td class="text-right">{{ totalCreditBob.toFixed(2) }}</td>
            <td class="text-right">{{ totalDebitUsd.toFixed(2) }}</td>
            <td class="text-right">{{ totalCreditUsd.toFixed(2) }}</td>
            <td></td>
          </tr>
        </tfoot>
      </q-markup-table>
    </div>

    <template #actions>
      <BaseButton label="Cancelar" color="grey-7" icon="close" @click="emit('update:modelValue', false)" />
      <BaseButton
        label="Guardar Borrador"
        color="indigo"
        icon="save"
        outline
        :loading="loading"
        :disable="!gloss.trim()"
        @click="submit(false)"
      />
      <BaseButton
        v-can="'contabilidad:post_voucher'"
        label="Guardar y Contabilizar"
        color="primary"
        icon="check_circle"
        unelevated
        :flat="false"
        :loading="loading"
        :disable="!isBalanced || !gloss.trim()"
        @click="submit(true)"
      />
    </template>
  </BaseDialog>

  <VoucherHelpDialog v-model="helpOpen" />
</template>
