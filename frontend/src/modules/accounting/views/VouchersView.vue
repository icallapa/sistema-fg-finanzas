<script setup lang="ts">
import { computed } from 'vue';
import BasePage from '@/components/base/BasePage.vue';
import BaseTable from '@/components/base/BaseTable.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseDateInput from '@/components/base/BaseDateInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import BaseDialog from '@/components/base/BaseDialog.vue';
import VoucherFormDialog from '../components/VoucherFormDialog.vue';
import VoucherDetailDialog from '../components/VoucherDetailDialog.vue';
import { useVouchersView } from '../composables/useVouchersView';
import type { AccountingVoucher } from '@/models';

const {
  vouchers,
  total,
  pagination,
  loading,
  statusFilter,
  voucherTypeFilter,
  dateFrom,
  dateTo,
  statusOptions,
  voucherTypes,
  movementAccounts,
  branches,
  defaultExchangeRate,
  columns,
  formDialogOpen,
  editingVoucher,
  detailDialogOpen,
  selectedVoucher,
  correlativityDialogOpen,
  correlativityItems,
  saving,
  loadVouchers,
  openCreate,
  openEdit,
  openDetail,
  handleSave,
  postVoucher,
  confirmVoid,
  openCorrelativity,
  clearFilters,
} = useVouchersView();

const voucherTypeOptions = computed(() =>
  voucherTypes.value.map((vt) => ({ label: `${vt.code} — ${vt.name}`, value: vt.id })),
);

function statusMeta(status: string): { color: string; label: string } {
  if (status === 'POSTED') return { color: 'positive', label: 'Contabilizado' };
  if (status === 'PENDING_APPROVAL') return { color: 'warning', label: 'Pend. Supervisor' };
  if (status === 'VOIDED') return { color: 'negative', label: 'Anulado' };
  return { color: 'grey-7', label: 'Borrador' };
}
</script>

<template>
  <BasePage
    title="Comprobantes Contables"
    subtitle="Registro bimoneda (Bs / $us) con partida doble, control de períodos cerrados y Maker-Checker"
  >
    <!-- Filtros -->
    <q-card flat bordered class="shadow-1 rounded-borders">
      <q-card-section>
        <div class="row q-col-gutter-sm items-center">
          <div class="col-12 col-sm-3">
            <BaseSelect
              v-model="statusFilter"
              label="Estado"
              :options="statusOptions"
              emit-value
              map-options
              clearable
            />
          </div>
          <div class="col-12 col-sm-3">
            <BaseSelect
              v-model="voucherTypeFilter"
              label="Tipo Comprobante"
              :options="voucherTypeOptions"
              emit-value
              map-options
              clearable
            />
          </div>
          <div class="col-6 col-sm-2">
            <BaseDateInput v-model="dateFrom" label="Desde" clearable />
          </div>
          <div class="col-6 col-sm-2">
            <BaseDateInput v-model="dateTo" label="Hasta" clearable />
          </div>
          <div class="col-12 col-sm-2 text-right">
            <BaseButton label="Limpiar" icon="filter_alt_off" color="grey-7" flat @click="clearFilters" />
          </div>
        </div>
      </q-card-section>
    </q-card>

    <q-card class="app-card" flat>
      <BaseTable
        :columns="columns"
        :rows="(vouchers as unknown as Record<string, unknown>[])"
        :loading="loading"
        :total-rows="total"
        :current-page="pagination.page"
        :rows-per-page="pagination.limit"
        :show-edit="false"
        :show-delete="false"
        :show-export-pdf="false"
        :show-export-excel="false"
        add-permission="contabilidad:create_voucher"
        flat
        @request="loadVouchers"
        @add="openCreate"
      >
        <template #top-buttons>
          <BaseButton
            label="Control Correlatividad"
            icon="fact_check"
            color="indigo"
            outline
            @click="openCorrelativity"
          />
        </template>

        <template #body-cell-voucherNumber="slotProps">
          <q-td :props="slotProps">
            <span class="text-weight-bold text-primary" style="font-family: monospace">
              {{ (slotProps.row as unknown as AccountingVoucher).voucherNumber }}
            </span>
          </q-td>
        </template>

        <template #body-cell-gloss="slotProps">
          <q-td :props="slotProps">
            <div class="text-body2">{{ (slotProps.row as unknown as AccountingVoucher).gloss }}</div>
            <div class="text-caption text-grey-6">
              {{ (slotProps.row as unknown as AccountingVoucher).beneficiary || 'Sin beneficiario' }}
              · {{ (slotProps.row as unknown as AccountingVoucher).branch?.name || 'Central' }}
            </div>
          </q-td>
        </template>

        <template #body-cell-totalDebitBob="slotProps">
          <q-td :props="slotProps" class="text-right text-weight-bold">
            {{ Number((slotProps.row as unknown as AccountingVoucher).totalDebitBob).toLocaleString('es-BO', { minimumFractionDigits: 2 }) }}
          </q-td>
        </template>

        <template #body-cell-totalDebitUsd="slotProps">
          <q-td :props="slotProps" class="text-right">
            {{ Number((slotProps.row as unknown as AccountingVoucher).totalDebitUsd).toLocaleString('es-BO', { minimumFractionDigits: 2 }) }}
          </q-td>
        </template>

        <template #body-cell-status="slotProps">
          <q-td :props="slotProps">
            <q-chip
              :color="`${statusMeta((slotProps.row as unknown as AccountingVoucher).status).color}-1`"
              :text-color="statusMeta((slotProps.row as unknown as AccountingVoucher).status).color"
              size="sm"
              class="text-weight-bold"
            >
              {{ statusMeta((slotProps.row as unknown as AccountingVoucher).status).label }}
            </q-chip>
          </q-td>
        </template>

        <template #actions="slotProps">
          <BaseButton
            round
            icon="visibility"
            color="teal"
            size="sm"
            @click.stop="openDetail(slotProps.row as unknown as AccountingVoucher)"
          >
            <q-tooltip>Ver detalle</q-tooltip>
          </BaseButton>
          <BaseButton
            v-if="(slotProps.row as unknown as AccountingVoucher).status === 'DRAFT'"
            v-can="'contabilidad:create_voucher'"
            round
            icon="edit"
            color="info"
            size="sm"
            @click.stop="openEdit(slotProps.row as unknown as AccountingVoucher)"
          >
            <q-tooltip>Editar borrador</q-tooltip>
          </BaseButton>
          <BaseButton
            v-if="['DRAFT', 'PENDING_APPROVAL'].includes((slotProps.row as unknown as AccountingVoucher).status)"
            v-can="'contabilidad:post_voucher'"
            round
            icon="check_circle"
            color="positive"
            size="sm"
            @click.stop="postVoucher(slotProps.row as unknown as AccountingVoucher)"
          >
            <q-tooltip>Contabilizar</q-tooltip>
          </BaseButton>
          <BaseButton
            v-if="(slotProps.row as unknown as AccountingVoucher).status !== 'VOIDED'"
            v-can="'contabilidad:void_voucher'"
            round
            icon="cancel"
            color="negative"
            size="sm"
            @click.stop="confirmVoid(slotProps.row as unknown as AccountingVoucher)"
          >
            <q-tooltip>Anular / Revertir</q-tooltip>
          </BaseButton>
        </template>
      </BaseTable>
    </q-card>

    <VoucherFormDialog
      v-model="formDialogOpen"
      :editing-voucher="editingVoucher"
      :voucher-types="voucherTypes"
      :movement-accounts="movementAccounts"
      :branches="branches"
      :default-exchange-rate="defaultExchangeRate"
      :loading="saving"
      @save="handleSave"
    />

    <VoucherDetailDialog v-model="detailDialogOpen" :voucher="selectedVoucher" />

    <BaseDialog
      v-model="correlativityDialogOpen"
      title="Control de Correlatividad de Comprobantes"
      max-width="760px"
    >
      <q-markup-table flat bordered dense>
        <thead>
          <tr>
            <th class="text-left">Tipo</th>
            <th class="text-left">Período</th>
            <th class="text-center">Cantidad</th>
            <th class="text-center">Rango</th>
            <th class="text-center">Estado</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="correlativityItems.length === 0">
            <td colspan="5" class="text-center text-grey-6 q-pa-md">
              Aún no hay comprobantes registrados.
            </td>
          </tr>
          <tr v-for="(item, i) in correlativityItems" :key="i">
            <td class="text-weight-bold">{{ item.voucherTypeCode }} — {{ item.voucherTypeName }}</td>
            <td>{{ item.periodName }}</td>
            <td class="text-center">{{ item.count }}</td>
            <td class="text-center">{{ item.minSequence }} .. {{ item.maxSequence }}</td>
            <td class="text-center">
              <q-badge :color="item.isCorrelative ? 'positive' : 'negative'">
                {{ item.isCorrelative ? 'Correlativo OK' : `Faltan: ${item.missingSequences.join(', ')}` }}
              </q-badge>
            </td>
          </tr>
        </tbody>
      </q-markup-table>
    </BaseDialog>
  </BasePage>
</template>
