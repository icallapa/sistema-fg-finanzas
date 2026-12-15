<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold">Arqueo por Cortes y Cuadre de Cajas</div>
        <div class="text-caption text-grey-7">
          Registro de efectivo físico por billete/moneda y comparativa Saldo Día vs Saldo Cajero (Sobrante / Faltante)
        </div>
      </div>
    </div>

    <q-card flat bordered>
      <q-tabs
        v-model="activeTab"
        dense
        class="text-grey-8"
        active-color="primary"
        indicator-color="primary"
        align="left"
      >
        <q-tab name="count" icon="calculate" label="Ingreso de Saldos por Corte (Cajero)" />
        <q-tab name="reconciliation" icon="fact_check" label="Cuadre de Cajas (Supervisor)" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="activeTab" animated>
        <!-- TAB 1: ARQUEO POR CORTES -->
        <q-tab-panel name="count">
          <div class="row q-col-gutter-md q-mb-md">
            <div class="col-12 col-md-3">
              <BaseInput v-model="countDate" type="date" label="Fecha de Arqueo" />
            </div>
            <div class="col-12 col-md-5">
              <BaseSelect
                v-model="selectedRegisterId"
                :options="registerOptions"
                emit-value
                map-options
                label="Caja / Bóveda"
              />
            </div>
            <div class="col-12 col-md-4">
              <BaseSelect
                v-model="selectedCurrency"
                :options="currencyOptions"
                emit-value
                map-options
                label="Moneda a Arquear"
              />
            </div>
          </div>

          <q-markup-table flat bordered separator="cell" class="q-mb-md">
            <thead>
              <tr class="bg-grey-2">
                <th class="text-left">Corte</th>
                <th class="text-center">Tipo</th>
                <th class="text-right">Valor Unitario</th>
                <th class="text-center" style="width: 180px">Cantidad</th>
                <th class="text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="denom in filteredDenominations" :key="denom.id">
                <td class="text-weight-medium">{{ denom.label }}</td>
                <td class="text-center">
                  <q-badge :color="denom.denominationType === 'BILL' ? 'teal' : 'amber-9'">
                    {{ denom.denominationType === 'BILL' ? 'Billete' : 'Moneda' }}
                  </q-badge>
                </td>
                <td class="text-right">{{ formatMoney(denom.value) }}</td>
                <td class="text-center">
                  <q-input
                    v-model.number="quantities[denom.id]"
                    type="number"
                    min="0"
                    dense
                    outlined
                    input-class="text-right"
                  />
                </td>
                <td class="text-right text-weight-bold">
                  {{ formatMoney(Number(denom.value) * Number(quantities[denom.id] || 0)) }}
                </td>
              </tr>
              <tr class="bg-teal-1">
                <td colspan="4" class="text-right text-subtitle1 text-weight-bold">
                  TOTAL EFECTIVO DECLARADO ({{ selectedCurrency }}):
                </td>
                <td class="text-right text-h6 text-weight-bold text-primary">
                  {{ formatMoney(totalCounted) }}
                </td>
              </tr>
            </tbody>
          </q-markup-table>

          <div class="row q-col-gutter-md items-center">
            <div class="col-12 col-md-8">
              <BaseInput v-model="notes" label="Observaciones del Arqueo (Opcional)" />
            </div>
            <div class="col-12 col-md-4 row justify-end">
              <q-btn
                v-can="'cajas:operate'"
                color="primary"
                icon="save"
                label="Guardar Arqueo por Cortes"
                :loading="saving"
                @click="submitCount"
              />
            </div>
          </div>
        </q-tab-panel>

        <!-- TAB 2: CUADRE DE CAJAS (SUPERVISOR) -->
        <q-tab-panel name="reconciliation">
          <div class="row q-col-gutter-md items-center q-mb-md">
            <div class="col-12 col-md-3">
              <BaseInput
                v-model="reconDate"
                type="date"
                label="Fecha de Cuadre"
                @update:model-value="loadReconciliation"
              />
            </div>
            <div class="col-12 col-md-4">
              <BaseSelect
                v-model="filterBranchId"
                :options="branchOptions"
                emit-value
                map-options
                clearable
                label="Agencia (Todas si vacío)"
                @update:model-value="loadReconciliation"
              />
            </div>
            <div class="col-auto">
              <q-btn
                outline
                color="primary"
                icon="refresh"
                label="Consultar Cuadre"
                :loading="loading"
                @click="loadReconciliation"
              />
            </div>
          </div>

          <q-markup-table flat bordered separator="cell">
            <thead>
              <tr class="bg-grey-2">
                <th class="text-left">Caja</th>
                <th class="text-center">Moneda</th>
                <th class="text-right">Saldo Día (Sistema)</th>
                <th class="text-right">Saldo Cajero (Contado)</th>
                <th class="text-right">Sobrante (+) / Faltante (-)</th>
                <th class="text-center">Estado Arqueo</th>
                <th class="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="reconciliationRows.length === 0">
                <td colspan="7" class="text-center text-grey-6 q-pa-md">
                  No existen cajas activas para mostrar.
                </td>
              </tr>
              <tr
                v-for="row in reconciliationRows"
                :key="`${row.cashRegisterId}-${row.currencyCode}`"
              >
                <td class="text-weight-medium">
                  {{ row.registerCode }} - {{ row.registerName }}
                </td>
                <td class="text-center text-weight-bold">{{ row.currencyCode }}</td>
                <td class="text-right">{{ formatMoney(row.systemBalance) }}</td>
                <td class="text-right">
                  {{ row.countedBalance !== null ? formatMoney(row.countedBalance) : 'Pendiente' }}
                </td>
                <td
                  class="text-right text-weight-bold"
                  :class="
                    row.difference === null
                      ? 'text-grey-6'
                      : Math.abs(row.difference) < 0.01
                        ? 'text-positive'
                        : 'text-negative'
                  "
                >
                  {{ row.difference !== null ? formatMoney(row.difference) : '—' }}
                </td>
                <td class="text-center">
                  <q-badge
                    :color="
                      row.countStatus === 'APPROVED'
                        ? 'positive'
                        : row.countStatus === 'SUBMITTED'
                          ? 'primary'
                          : 'grey'
                    "
                  >
                    {{ row.countStatus }}
                  </q-badge>
                </td>
                <td class="text-center">
                  <q-btn
                    v-if="row.countId && row.countStatus === 'SUBMITTED'"
                    v-can="'cajas:close_day'"
                    flat
                    round
                    dense
                    color="positive"
                    icon="verified"
                    @click="approveCount(row)"
                  >
                    <q-tooltip>Aprobar Cuadre</q-tooltip>
                  </q-btn>
                  <span v-else class="text-grey-5">—</span>
                </td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import { useCashReconciliationView } from '../composables/useCashReconciliationView';

const {
  activeTab,
  loading,
  saving,
  countDate,
  selectedRegisterId,
  selectedCurrency,
  notes,
  currencyOptions,
  registerOptions,
  branchOptions,
  filteredDenominations,
  quantities,
  totalCounted,
  filterBranchId,
  reconDate,
  reconciliationRows,
  loadReconciliation,
  submitCount,
  approveCount,
  formatMoney,
} = useCashReconciliationView();
</script>
