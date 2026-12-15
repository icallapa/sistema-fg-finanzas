<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-col-gutter-md q-mb-md">
      <div class="col-12 col-md-6">
        <div class="text-h5 text-weight-bold">Ventanilla de Órdenes (Créditos / Servicios / Ahorros)</div>
        <div class="text-caption text-grey-7">
          Desembolsos y cobros en efectivo ordenados desde módulos operativos hacia ventanilla de caja
        </div>
      </div>
      <div class="col-12 col-md-6 row items-center justify-end q-col-gutter-sm">
        <div class="col-12 col-sm-6">
          <BaseSelect
            v-model="selectedRegisterId"
            :options="registerOptions"
            emit-value
            map-options
            label="Caja Operativa Activa"
          />
        </div>
        <div class="col-auto">
          <q-btn
            v-can="'cajas:operate'"
            color="primary"
            icon="add"
            label="Nueva Orden"
            @click="createDialogVisible = true"
          />
        </div>
      </div>
    </div>

    <q-card flat bordered>
      <q-card-section class="row q-col-gutter-md items-center">
        <div class="col-12 col-md-3">
          <BaseSelect
            v-model="filterModule"
            :options="moduleOptions"
            emit-value
            map-options
            clearable
            label="Módulo Origen"
            @update:model-value="loadOrders"
          />
        </div>
        <div class="col-12 col-md-3">
          <BaseSelect
            v-model="filterStatus"
            :options="statusOptions"
            emit-value
            map-options
            clearable
            label="Estado"
            @update:model-value="loadOrders"
          />
        </div>
        <div class="col-auto">
          <q-btn outline color="primary" icon="refresh" label="Actualizar" :loading="loading" @click="loadOrders" />
        </div>
      </q-card-section>

      <q-separator />

      <q-markup-table flat separator="cell">
        <thead>
          <tr class="bg-grey-2">
            <th class="text-left">Nro. Orden</th>
            <th class="text-center">Módulo</th>
            <th class="text-center">Tipo</th>
            <th class="text-left">Referencia</th>
            <th class="text-left">Cliente</th>
            <th class="text-right">Monto</th>
            <th class="text-left">Glosa</th>
            <th class="text-center">Estado</th>
            <th class="text-center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="orders.length === 0">
            <td colspan="9" class="text-center text-grey-6 q-pa-md">
              No existen órdenes de ventanilla con los filtros seleccionados.
            </td>
          </tr>
          <tr v-for="ord in orders" :key="ord.id">
            <td class="text-weight-bold">{{ ord.orderNumber }}</td>
            <td class="text-center">
              <q-badge color="primary" outline>{{ ord.sourceModule }}</q-badge>
            </td>
            <td class="text-center">
              <q-badge :color="ord.orderType === 'CASH_IN' ? 'positive' : 'negative'">
                {{ ord.orderType === 'CASH_IN' ? 'COBRO' : 'DESEMBOLSO' }}
              </q-badge>
            </td>
            <td class="text-weight-medium">{{ ord.referenceCode }}</td>
            <td>{{ ord.clientName }}</td>
            <td class="text-right text-weight-bold">
              {{ ord.currencyCode }} {{ formatMoney(ord.amount) }}
            </td>
            <td>{{ ord.gloss }}</td>
            <td class="text-center">
              <q-badge
                :color="
                  ord.status === 'COMPLETED'
                    ? 'positive'
                    : ord.status === 'CANCELLED'
                      ? 'grey'
                      : 'warning'
                "
              >
                {{ ord.status }}
              </q-badge>
            </td>
            <td class="text-center">
              <template v-if="ord.status === 'PENDING'">
                <q-btn
                  v-can="'cajas:operate'"
                  flat
                  round
                  dense
                  color="positive"
                  icon="point_of_sale"
                  @click="settleOrder(ord)"
                >
                  <q-tooltip>Ejecutar en Ventanilla</q-tooltip>
                </q-btn>
                <q-btn
                  v-can="'cajas:authorize'"
                  flat
                  round
                  dense
                  color="negative"
                  icon="cancel"
                  @click="cancelOrder(ord)"
                >
                  <q-tooltip>Cancelar Orden</q-tooltip>
                </q-btn>
              </template>
              <span v-else class="text-caption text-grey-6">
                {{ ord.cashTransaction?.transactionNumber || '—' }}
              </span>
            </td>
          </tr>
        </tbody>
      </q-markup-table>
    </q-card>

    <!-- DIALOG: NUEVA ORDEN DE VENTANILLA -->
    <BaseDialog v-model="createDialogVisible" title="Emitir Orden de Ventanilla" max-width="640px">
      <q-form ref="createFormRef" class="row q-col-gutter-md" @submit.prevent="submitCreateOrder">
        <div class="col-12 col-md-6">
          <BaseSelect
            v-model="createForm.sourceModule"
            :options="moduleOptions"
            emit-value
            map-options
            label="Módulo Origen *"
          />
        </div>
        <div class="col-12 col-md-6">
          <BaseSelect
            v-model="createForm.orderType"
            :options="orderTypeOptions"
            emit-value
            map-options
            label="Tipo de Operación *"
          />
        </div>
        <div class="col-12 col-md-6">
          <BaseSelect
            v-model="createForm.branchId"
            :options="branchOptions"
            emit-value
            map-options
            label="Agencia *"
            :rules="[(v: string) => !!v || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-md-6">
          <BaseInput
            v-model="createForm.referenceCode"
            label="Código Referencia (Nro. Préstamo / Giro / DPF) *"
            placeholder="PREST-10027655"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-md-8">
          <BaseInput
            v-model="createForm.clientName"
            label="Nombre del Cliente *"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-md-4">
          <BaseInput v-model="createForm.clientDoc" label="CI / Documento" />
        </div>
        <div class="col-12 col-md-4">
          <BaseSelect
            v-model="createForm.currencyCode"
            :options="currencyOptions"
            emit-value
            map-options
            label="Moneda *"
          />
        </div>
        <div class="col-12 col-md-8">
          <BaseInput
            v-model.number="createForm.amount"
            type="number"
            step="0.01"
            label="Monto *"
            :rules="[(v: number) => v > 0 || 'Mayor a 0']"
          />
        </div>
        <div class="col-12">
          <BaseInput
            v-model="createForm.gloss"
            label="Glosa / Detalle *"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12 row justify-end q-gutter-sm">
          <q-btn flat label="Cancelar" @click="createDialogVisible = false" />
          <q-btn type="submit" color="primary" label="Emitir Orden" :loading="saving" />
        </div>
      </q-form>
    </BaseDialog>
  </q-page>
</template>

<script setup lang="ts">
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import { useCashOrdersView } from '../composables/useCashOrdersView';

const {
  loading,
  saving,
  orders,
  selectedRegisterId,
  filterStatus,
  filterModule,
  registerOptions,
  branchOptions,
  moduleOptions,
  orderTypeOptions,
  statusOptions,
  currencyOptions,
  createDialogVisible,
  createFormRef,
  createForm,
  loadOrders,
  submitCreateOrder,
  settleOrder,
  cancelOrder,
  formatMoney,
} = useCashOrdersView();

void createFormRef;
</script>
