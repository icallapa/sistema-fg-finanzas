<script setup lang="ts">
import { ref } from 'vue';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import { FormatUtils } from '@/core/utils/format.utils';
import { handleError } from '@/core/http/error-handler';
import { apiClient } from '@/core/http/api.client';
import type { AccountingVoucher } from '@/models';

const props = defineProps<{
  modelValue: boolean;
  voucher: AccountingVoucher | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
}>();

const printing = ref(false);

async function printPdf(): Promise<void> {
  if (!props.voucher) return;
  printing.value = true;
  try {
    const res = await apiClient.get(`/accounting/vouchers/${props.voucher.id}/pdf`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([res.data as Blob], { type: 'application/pdf' }));
    window.open(url, '_blank');
    setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
  } catch (error: unknown) {
    handleError(error);
  } finally {
    printing.value = false;
  }
}

function statusMeta(status: string): { color: string; label: string } {
  if (status === 'POSTED') return { color: 'positive', label: 'Contabilizado' };
  if (status === 'PENDING_APPROVAL') return { color: 'warning', label: 'Pend. Supervisor' };
  if (status === 'VOIDED') return { color: 'negative', label: 'Anulado' };
  return { color: 'grey-7', label: 'Borrador' };
}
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
            <div class="text-weight-bold">{{ FormatUtils.formatDate(voucher.accountingDate) }}</div>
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
            <q-badge
              :color="`${statusMeta(voucher.status).color}-1`"
              :text-color="statusMeta(voucher.status).color"
              class="text-weight-bold q-pa-xs"
            >
              {{ statusMeta(voucher.status).label }}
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
      <BaseButton
        v-if="voucher?.status === 'POSTED'"
        label="Imprimir PDF"
        icon="picture_as_pdf"
        color="primary"
        unelevated
        :flat="false"
        :loading="printing"
        @click="printPdf"
      />
      <BaseButton label="Cerrar" color="grey-8" flat @click="emit('update:modelValue', false)" />
    </template>
  </BaseDialog>
</template>
