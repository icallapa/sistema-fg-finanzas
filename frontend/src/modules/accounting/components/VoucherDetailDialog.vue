<script setup lang="ts">
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import type { AccountingVoucher } from '@/models';

defineProps<{
  modelValue: boolean;
  voucher: AccountingVoucher | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
}>();
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    :title="voucher ? `Comprobante ${voucher.voucherNumber}` : 'Detalle de Comprobante'"
    max-width="920px"
    @update:model-value="emit('update:modelValue', $event)"
    @cancel="emit('update:modelValue', false)"
  >
    <div v-if="voucher" class="q-gutter-y-md">
      <q-card flat bordered class="bg-grey-1 q-pa-md">
        <div class="row q-col-gutter-sm">
          <div class="col-6 col-sm-3">
            <div class="text-caption text-grey-7">Fecha</div>
            <div class="text-weight-bold">{{ voucher.accountingDate }}</div>
          </div>
          <div class="col-6 col-sm-3">
            <div class="text-caption text-grey-7">Tipo / Agencia</div>
            <div class="text-weight-bold">
              {{ voucher.voucherType?.code }} · {{ voucher.branch?.name || 'Central' }}
            </div>
          </div>
          <div class="col-6 col-sm-3">
            <div class="text-caption text-grey-7">Tipo de Cambio</div>
            <div class="text-weight-bold">{{ Number(voucher.exchangeRate).toFixed(4) }}</div>
          </div>
          <div class="col-6 col-sm-3">
            <div class="text-caption text-grey-7">Estado</div>
            <q-badge color="teal-1" text-color="primary" class="text-weight-bold">
              {{ voucher.status }}
            </q-badge>
          </div>
          <div class="col-12">
            <div class="text-caption text-grey-7">Glosa</div>
            <div class="text-body2">{{ voucher.gloss }}</div>
          </div>
          <div v-if="voucher.voidReason" class="col-12">
            <div class="text-caption text-negative">Motivo de Anulación</div>
            <div class="text-body2 text-negative">{{ voucher.voidReason }}</div>
          </div>
        </div>
      </q-card>

      <q-markup-table flat bordered dense>
        <thead class="bg-grey-2">
          <tr>
            <th class="text-left">Cuenta</th>
            <th class="text-left">Glosa</th>
            <th class="text-right">Debe Bs.</th>
            <th class="text-right">Haber Bs.</th>
            <th class="text-right">Debe $us</th>
            <th class="text-right">Haber $us</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="line in voucher.lines || []" :key="line.id">
            <td>
              <span class="text-weight-bold" style="font-family: monospace">{{ line.account?.code }}</span>
              — {{ line.account?.name }}
            </td>
            <td>{{ line.gloss }}</td>
            <td class="text-right">{{ Number(line.debitBob).toFixed(2) }}</td>
            <td class="text-right">{{ Number(line.creditBob).toFixed(2) }}</td>
            <td class="text-right">{{ Number(line.debitUsd).toFixed(2) }}</td>
            <td class="text-right">{{ Number(line.creditUsd).toFixed(2) }}</td>
          </tr>
        </tbody>
        <tfoot class="bg-grey-1 text-weight-bold">
          <tr>
            <td colspan="2" class="text-right">TOTALES</td>
            <td class="text-right">{{ Number(voucher.totalDebitBob).toFixed(2) }}</td>
            <td class="text-right">{{ Number(voucher.totalCreditBob).toFixed(2) }}</td>
            <td class="text-right">{{ Number(voucher.totalDebitUsd).toFixed(2) }}</td>
            <td class="text-right">{{ Number(voucher.totalCreditUsd).toFixed(2) }}</td>
          </tr>
        </tfoot>
      </q-markup-table>
    </div>

    <template #actions>
      <BaseButton label="Cerrar" color="grey-8" flat @click="emit('update:modelValue', false)" />
    </template>
  </BaseDialog>
</template>
