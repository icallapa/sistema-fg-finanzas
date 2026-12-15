<script setup lang="ts">
import { computed } from 'vue';
import BasePage from '@/components/base/BasePage.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import { useFinancialStatementsView } from '../composables/useFinancialStatementsView';

const {
  activeTab,
  loading,
  dateFrom,
  dateTo,
  currency,
  branchId,
  maxLevel,
  branches,
  trialBalance,
  statementData,
  generateStatement,
  exportExcel,
} = useFinancialStatementsView();

const currencyOptions = [
  { label: 'BOB (Bs.)', value: 'BOB' },
  { label: 'USD ($us)', value: 'USD' },
];

const levelOptions = [
  { label: 'Nivel 1 (Grupos)', value: 1 },
  { label: 'Nivel 2 (Rubros)', value: 2 },
  { label: 'Nivel 3 (Subrubros)', value: 3 },
  { label: 'Nivel 4 (Cuentas Mayor)', value: 4 },
  { label: 'Nivel 5 (Analíticas)', value: 5 },
];

const branchOptions = computed(() =>
  branches.value.map((b) => ({ label: `${b.code} — ${b.name}`, value: b.id })),
);

const fmt = (val?: number): string =>
  Number(val || 0).toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
</script>

<template>
  <BasePage
    title="Estados Financieros"
    subtitle="Balance de Sumas y Saldos, Balance General, Estado de Resultados y Cuentas de Orden (Consolidado o por Agencia)"
  >
    <!-- Filtros -->
    <q-card flat bordered class="q-mb-md shadow-1">
      <q-card-section>
        <div class="row q-col-gutter-sm items-end">
          <div class="col-6 col-sm-2">
            <BaseInput v-model="dateFrom" label="Desde" type="date" />
          </div>
          <div class="col-6 col-sm-2">
            <BaseInput v-model="dateTo" label="Al (Corte)" type="date" />
          </div>
          <div class="col-6 col-sm-2">
            <BaseSelect v-model="currency" label="Moneda" :options="currencyOptions" emit-value map-options />
          </div>
          <div class="col-6 col-sm-3">
            <BaseSelect
              v-model="branchId"
              label="Agencia (vacío = Consolidado)"
              :options="branchOptions"
              emit-value
              map-options
              clearable
            />
          </div>
          <div class="col-12 col-sm-3">
            <BaseSelect
              v-model="maxLevel"
              label="Nivel de Detalle"
              :options="levelOptions"
              emit-value
              map-options
            />
          </div>
        </div>
        <div class="row justify-end q-gutter-sm q-mt-sm">
          <BaseButton
            v-if="activeTab !== 'order-contingent'"
            label="Exportar Excel"
            icon="download"
            color="positive"
            outline
            @click="exportExcel"
          />
          <BaseButton
            label="Generar"
            icon="assessment"
            color="primary"
            unelevated
            :flat="false"
            :loading="loading"
            @click="generateStatement"
          />
        </div>
      </q-card-section>
    </q-card>

    <q-card flat bordered class="shadow-1">
      <q-tabs
        v-model="activeTab"
        class="text-grey-7 bg-grey-1"
        active-color="primary"
        indicator-color="primary"
        align="left"
        @update:model-value="generateStatement"
      >
        <q-tab name="trial-balance" icon="balance" label="Sumas y Saldos" />
        <q-tab name="balance-sheet" icon="account_balance" label="Balance General" />
        <q-tab name="income-statement" icon="trending_up" label="Estado de Resultados" />
        <q-tab name="order-contingent" icon="fact_check" label="Orden y Contingentes" />
      </q-tabs>
      <q-separator />

      <div v-if="loading" class="flex flex-center q-pa-xl">
        <q-spinner-dots color="primary" size="40px" />
      </div>

      <!-- SUMAS Y SALDOS -->
      <div v-else-if="activeTab === 'trial-balance'" class="q-pa-md">
        <q-markup-table flat bordered dense separator="horizontal">
          <thead class="bg-grey-1">
            <tr>
              <th class="text-left" style="width: 120px">Cuenta</th>
              <th class="text-left">Descripción</th>
              <th class="text-right">Suma Debe</th>
              <th class="text-right">Suma Haber</th>
              <th class="text-right">Saldo Deudor</th>
              <th class="text-right">Saldo Acreedor</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!trialBalance || trialBalance.rows.length === 0">
              <td colspan="6" class="text-center text-grey-6 q-pa-lg">Sin movimientos contabilizados.</td>
            </tr>
            <tr v-for="r in trialBalance?.rows || []" :key="r.accountId">
              <td style="font-family: monospace">{{ r.accountCode }}</td>
              <td>{{ r.accountName }}</td>
              <td class="text-right">{{ fmt(r.sumDebit) }}</td>
              <td class="text-right">{{ fmt(r.sumCredit) }}</td>
              <td class="text-right text-weight-medium">{{ fmt(r.balanceDebit) }}</td>
              <td class="text-right text-weight-medium">{{ fmt(r.balanceCredit) }}</td>
            </tr>
          </tbody>
          <tfoot v-if="trialBalance" class="bg-teal-1 text-weight-bold text-primary">
            <tr>
              <td colspan="2" class="text-right">TOTALES ({{ trialBalance.currency }})</td>
              <td class="text-right">{{ fmt(trialBalance.totals.sumDebit) }}</td>
              <td class="text-right">{{ fmt(trialBalance.totals.sumCredit) }}</td>
              <td class="text-right">{{ fmt(trialBalance.totals.balanceDebit) }}</td>
              <td class="text-right">{{ fmt(trialBalance.totals.balanceCredit) }}</td>
            </tr>
          </tfoot>
        </q-markup-table>
      </div>

      <!-- BALANCE GENERAL / ESTADO DE RESULTADOS / ORDEN -->
      <div v-else class="q-pa-md q-gutter-y-md">
        <!-- KPIs Resumen -->
        <div v-if="statementData && activeTab === 'balance-sheet'" class="row q-col-gutter-md">
          <div class="col-12 col-sm-3">
            <q-card flat bordered class="q-pa-md bg-grey-1">
              <div class="text-caption text-grey-7">TOTAL ACTIVO</div>
              <div class="text-h6 text-weight-bold text-primary">{{ fmt(statementData.summary.totalAssets) }}</div>
            </q-card>
          </div>
          <div class="col-12 col-sm-3">
            <q-card flat bordered class="q-pa-md bg-grey-1">
              <div class="text-caption text-grey-7">TOTAL PASIVO</div>
              <div class="text-h6 text-weight-bold">{{ fmt(statementData.summary.totalLiabilities) }}</div>
            </q-card>
          </div>
          <div class="col-12 col-sm-3">
            <q-card flat bordered class="q-pa-md bg-grey-1">
              <div class="text-caption text-grey-7">PATRIMONIO + RESULTADO</div>
              <div class="text-h6 text-weight-bold">
                {{ fmt((statementData.summary.totalEquity || 0) + (statementData.summary.periodResult || 0)) }}
              </div>
            </q-card>
          </div>
          <div class="col-12 col-sm-3">
            <q-card flat bordered class="q-pa-md bg-teal-1">
              <div class="text-caption text-primary">PASIVO + PATRIMONIO</div>
              <div class="text-h6 text-weight-bold text-primary">{{ fmt(statementData.summary.totalLiabilitiesAndEquity) }}</div>
            </q-card>
          </div>
        </div>

        <div v-else-if="statementData && activeTab === 'income-statement'" class="row q-col-gutter-md">
          <div class="col-12 col-sm-4">
            <q-card flat bordered class="q-pa-md bg-green-1">
              <div class="text-caption text-positive">TOTAL INGRESOS</div>
              <div class="text-h6 text-weight-bold text-positive">{{ fmt(statementData.summary.totalIncome) }}</div>
            </q-card>
          </div>
          <div class="col-12 col-sm-4">
            <q-card flat bordered class="q-pa-md bg-red-1">
              <div class="text-caption text-negative">TOTAL GASTOS</div>
              <div class="text-h6 text-weight-bold text-negative">{{ fmt(statementData.summary.totalExpenses) }}</div>
            </q-card>
          </div>
          <div class="col-12 col-sm-4">
            <q-card flat bordered class="q-pa-md bg-teal-1">
              <div class="text-caption text-primary">UTILIDAD / PÉRDIDA NETA</div>
              <div class="text-h6 text-weight-bold text-primary">{{ fmt(statementData.summary.netIncome) }}</div>
            </q-card>
          </div>
        </div>

        <q-markup-table flat bordered dense separator="horizontal">
          <thead class="bg-grey-1">
            <tr>
              <th class="text-left" style="width: 130px">Código</th>
              <th class="text-left">Cuenta</th>
              <th class="text-center" style="width: 80px">Nivel</th>
              <th class="text-right" style="width: 180px">Saldo ({{ currency }})</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="r in statementData?.rows || []"
              :key="r.accountId"
              :class="r.level === 1 ? 'bg-grey-2 text-weight-bold' : r.accountType === 'TITLE' ? 'text-weight-bold' : ''"
            >
              <td style="font-family: monospace">{{ r.code }}</td>
              <td :style="{ paddingLeft: `${(r.level - 1) * 18 + 12}px` }">{{ r.name }}</td>
              <td class="text-center">N{{ r.level }}</td>
              <td class="text-right">{{ fmt(r.balance) }}</td>
            </tr>
          </tbody>
        </q-markup-table>
      </div>
    </q-card>
  </BasePage>
</template>
