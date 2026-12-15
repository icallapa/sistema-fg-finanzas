<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold">Consultas y Reportes de Cajas</div>
        <div class="text-caption text-grey-7">
          Transacciones, reversiones, saldos por caja/institución y reporte de parámetros con exportación Excel
        </div>
      </div>
      <div class="row q-gutter-sm">
        <q-btn
          outline
          color="positive"
          icon="file_download"
          label="Exportar Excel"
          @click="exportExcel"
        />
      </div>
    </div>

    <q-card flat bordered class="q-mb-md">
      <q-card-section class="row q-col-gutter-md items-center">
        <div class="col-12 col-md-3">
          <BaseInput v-model="dateFrom" type="date" label="Desde" />
        </div>
        <div class="col-12 col-md-3">
          <BaseInput v-model="dateTo" type="date" label="Hasta" />
        </div>
        <div class="col-12 col-md-4">
          <BaseSelect
            v-model="branchId"
            :options="branchOptions"
            emit-value
            map-options
            clearable
            label="Agencia (Consolidado si vacío)"
          />
        </div>
        <div class="col-12 col-md-2">
          <q-btn
            color="primary"
            icon="search"
            label="Consultar"
            class="full-width"
            :loading="loading"
            @click="loadReport"
          />
        </div>
      </q-card-section>
    </q-card>

    <q-card flat bordered>
      <q-tabs
        v-model="activeTab"
        dense
        class="text-grey-8"
        active-color="primary"
        indicator-color="primary"
        align="left"
        @update:model-value="loadReport"
      >
        <q-tab name="transactions" icon="receipt_long" label="Consulta de Transacciones" />
        <q-tab name="reversals" icon="undo" label="Consulta de Reversiones" />
        <q-tab name="balances" icon="account_balance_wallet" label="Saldos por Caja e Institución" />
        <q-tab name="parameters" icon="tune" label="Reporte de Parámetros" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="activeTab" animated>
        <!-- TAB 1: TRANSACCIONES -->
        <q-tab-panel name="transactions">
          <q-markup-table flat bordered separator="cell">
            <thead>
              <tr class="bg-grey-2">
                <th class="text-left">Nro. Trans.</th>
                <th class="text-center">Fecha</th>
                <th class="text-left">Agencia / Caja</th>
                <th class="text-left">Operación</th>
                <th class="text-left">Contraparte</th>
                <th class="text-right">Total</th>
                <th class="text-left">Glosa</th>
                <th class="text-center">Estado</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="transactions.length === 0">
                <td colspan="8" class="text-center text-grey-6 q-pa-md">
                  Sin resultados en el rango indicado.
                </td>
              </tr>
              <tr v-for="tx in transactions" :key="tx.id">
                <td class="text-weight-bold">{{ tx.transactionNumber }}</td>
                <td class="text-center">{{ tx.transactionDate }}</td>
                <td>{{ tx.branch?.code }} / {{ tx.cashRegister?.code }}</td>
                <td>{{ tx.operationType }}</td>
                <td>{{ tx.counterpartyName || '—' }}</td>
                <td class="text-right text-weight-medium">
                  {{ tx.currencyCode }} {{ formatMoney(tx.totalAmount) }}
                </td>
                <td>{{ tx.gloss }}</td>
                <td class="text-center">
                  <q-badge :color="tx.status === 'POSTED' ? 'positive' : 'negative'">
                    {{ tx.status }}
                  </q-badge>
                </td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>

        <!-- TAB 2: REVERSIONES -->
        <q-tab-panel name="reversals">
          <q-markup-table flat bordered separator="cell">
            <thead>
              <tr class="bg-grey-2">
                <th class="text-left">Nro. Trans.</th>
                <th class="text-center">Fecha</th>
                <th class="text-left">Caja</th>
                <th class="text-left">Operación</th>
                <th class="text-right">Monto</th>
                <th class="text-left">Revertido Por</th>
                <th class="text-left">Motivo de Reversión</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="reversals.length === 0">
                <td colspan="7" class="text-center text-grey-6 q-pa-md">
                  No existen reversiones registradas en este rango.
                </td>
              </tr>
              <tr v-for="tx in reversals" :key="tx.id">
                <td class="text-weight-bold">{{ tx.transactionNumber }}</td>
                <td class="text-center">{{ tx.transactionDate }}</td>
                <td>{{ tx.cashRegister?.code }}</td>
                <td>{{ tx.operationType }}</td>
                <td class="text-right text-negative text-weight-bold">
                  {{ tx.currencyCode }} {{ formatMoney(tx.totalAmount) }}
                </td>
                <td>{{ tx.reversedBy || '—' }}</td>
                <td>{{ tx.reversalReason || '—' }}</td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>

        <!-- TAB 3: SALDOS POR CAJA E INSTITUCION -->
        <q-tab-panel name="balances">
          <div v-if="balances" class="row q-col-gutter-md q-mb-md">
            <div class="col-12 col-md-4">
              <q-card flat bordered class="bg-teal-1">
                <q-card-section>
                  <div class="text-caption text-teal-9">SALDO CONSOLIDADO INSTITUCIÓN (BOB)</div>
                  <div class="text-h5 text-weight-bold text-teal-10">
                    Bs {{ formatMoney(balances.institutionTotals.totalBob) }}
                  </div>
                </q-card-section>
              </q-card>
            </div>
            <div class="col-12 col-md-4">
              <q-card flat bordered class="bg-blue-1">
                <q-card-section>
                  <div class="text-caption text-blue-9">SALDO CONSOLIDADO INSTITUCIÓN (USD)</div>
                  <div class="text-h5 text-weight-bold text-blue-10">
                    $us {{ formatMoney(balances.institutionTotals.totalUsd) }}
                  </div>
                </q-card-section>
              </q-card>
            </div>
            <div class="col-12 col-md-4">
              <q-card flat bordered class="bg-grey-2">
                <q-card-section>
                  <div class="text-caption text-grey-8">CAJAS ABIERTAS / TOTAL</div>
                  <div class="text-h5 text-weight-bold">
                    {{ balances.institutionTotals.openRegistersCount }} /
                    {{ balances.institutionTotals.totalRegistersCount }}
                  </div>
                </q-card-section>
              </q-card>
            </div>
          </div>

          <q-markup-table flat bordered separator="cell">
            <thead>
              <tr class="bg-grey-2">
                <th class="text-left">Código</th>
                <th class="text-left">Caja / Bóveda</th>
                <th class="text-center">Tipo</th>
                <th class="text-left">Agencia</th>
                <th class="text-center">Estado</th>
                <th class="text-right">Saldo BOB</th>
                <th class="text-right">Saldo USD</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in balances?.registers || []" :key="r.id">
                <td class="text-weight-bold">{{ r.code }}</td>
                <td>{{ r.name }}</td>
                <td class="text-center">{{ r.registerType }}</td>
                <td>{{ r.branchName }}</td>
                <td class="text-center">
                  <q-badge :color="r.status === 'OPEN' ? 'positive' : 'grey-7'">
                    {{ r.status }}
                  </q-badge>
                </td>
                <td class="text-right text-weight-medium">Bs {{ formatMoney(r.balanceBob) }}</td>
                <td class="text-right text-weight-medium">$us {{ formatMoney(r.balanceUsd) }}</td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>

        <!-- TAB 4: REPORTE DE PARAMETROS -->
        <q-tab-panel name="parameters">
          <div class="text-subtitle1 text-weight-medium q-mb-sm">
            Listado de Tipos de Movimiento ({{ movementTypes.length }})
          </div>
          <q-markup-table flat bordered separator="cell" class="q-mb-lg">
            <thead>
              <tr class="bg-grey-2">
                <th class="text-left">Categoría</th>
                <th class="text-left">Código</th>
                <th class="text-left">Descripción</th>
                <th class="text-left">Cuenta Contable</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="m in movementTypes" :key="m.id">
                <td>{{ m.category }}</td>
                <td class="text-weight-bold">{{ m.code }}</td>
                <td>{{ m.name }}</td>
                <td>{{ m.account ? `${m.account.code} - ${m.account.name}` : '—' }}</td>
              </tr>
            </tbody>
          </q-markup-table>

          <div class="text-subtitle1 text-weight-medium q-mb-sm">
            Parámetros Contables por Moneda ({{ currencyParams.length }})
          </div>
          <q-markup-table flat bordered separator="cell">
            <thead>
              <tr class="bg-grey-2">
                <th class="text-center">Moneda</th>
                <th class="text-left">Cuenta Caja</th>
                <th class="text-left">Cuenta Dif. Cambio</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in currencyParams" :key="c.id">
                <td class="text-center text-weight-bold">{{ c.currencyCode }}</td>
                <td>{{ c.cashAccount ? `${c.cashAccount.code} - ${c.cashAccount.name}` : '—' }}</td>
                <td>{{ c.fxDiffAccount ? `${c.fxDiffAccount.code} - ${c.fxDiffAccount.name}` : '—' }}</td>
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
import { useCashReportsView } from '../composables/useCashReportsView';

const {
  activeTab,
  loading,
  dateFrom,
  dateTo,
  branchId,
  branchOptions,
  transactions,
  reversals,
  balances,
  movementTypes,
  currencyParams,
  loadReport,
  exportExcel,
  formatMoney,
} = useCashReportsView();
</script>
