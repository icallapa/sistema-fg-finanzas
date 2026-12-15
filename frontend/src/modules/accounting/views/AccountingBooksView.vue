<script setup lang="ts">
import { computed } from 'vue';
import BasePage from '@/components/base/BasePage.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import { useAccountingBooksView } from '../composables/useAccountingBooksView';

const {
  activeTab,
  loading,
  dateFrom,
  dateTo,
  currency,
  branchId,
  voucherTypeId,
  accountId,
  branches,
  voucherTypes,
  movementAccounts,
  journalData,
  ledgerData,
  generateReport,
  exportJournalExcel,
} = useAccountingBooksView();

const currencyOptions = [
  { label: 'BOB (Bs.)', value: 'BOB' },
  { label: 'USD ($us)', value: 'USD' },
];

const branchOptions = computed(() =>
  branches.value.map((b) => ({ label: `${b.code} — ${b.name}`, value: b.id })),
);

const voucherTypeOptions = computed(() =>
  voucherTypes.value.map((vt) => ({ label: `${vt.code} — ${vt.name}`, value: vt.id })),
);

const accountOptions = computed(() =>
  movementAccounts.value.map((a) => ({ label: `${a.code} — ${a.name}`, value: a.id })),
);

const fmt = (val: number): string =>
  Number(val || 0).toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
</script>

<template>
  <BasePage
    title="Libros Contables"
    subtitle="Libro Diario y Libro Mayor con saldo anterior y saldo acumulado en tiempo real"
  >
    <!-- Filtros -->
    <q-card flat bordered class="q-mb-md shadow-1">
      <q-card-section>
        <div class="row q-col-gutter-sm items-end">
          <div class="col-6 col-sm-2">
            <BaseInput v-model="dateFrom" label="Desde" type="date" />
          </div>
          <div class="col-6 col-sm-2">
            <BaseInput v-model="dateTo" label="Hasta" type="date" />
          </div>
          <div class="col-6 col-sm-2">
            <BaseSelect
              v-model="currency"
              label="Moneda"
              :options="currencyOptions"
              emit-value
              map-options
            />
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
          <div v-if="activeTab === 'journal'" class="col-12 col-sm-3">
            <BaseSelect
              v-model="voucherTypeId"
              label="Tipo Comprobante"
              :options="voucherTypeOptions"
              emit-value
              map-options
              clearable
            />
          </div>
          <div v-else class="col-12 col-sm-3">
            <BaseSelect
              v-model="accountId"
              label="Cuenta (vacío = Todas con mov.)"
              :options="accountOptions"
              emit-value
              map-options
              clearable
            />
          </div>
        </div>
        <div class="row justify-end q-gutter-sm q-mt-sm">
          <BaseButton
            v-if="activeTab === 'journal'"
            label="Exportar Excel"
            icon="download"
            color="positive"
            outline
            @click="exportJournalExcel"
          />
          <BaseButton
            label="Consultar"
            icon="search"
            color="primary"
            unelevated
            :flat="false"
            :loading="loading"
            @click="generateReport"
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
        @update:model-value="generateReport"
      >
        <q-tab name="journal" icon="menu_book" label="Libro Diario" />
        <q-tab name="ledger" icon="account_balance_wallet" label="Libro Mayor y Saldos" />
      </q-tabs>
      <q-separator />

      <q-tab-panels v-model="activeTab" animated>
        <!-- LIBRO DIARIO -->
        <q-tab-panel name="journal">
          <div v-if="loading" class="flex flex-center q-pa-xl">
            <q-spinner-dots color="primary" size="40px" />
          </div>
          <div v-else-if="!journalData || journalData.entries.length === 0" class="text-center text-grey-6 q-pa-lg">
            No existen comprobantes contabilizados en el rango seleccionado.
          </div>
          <div v-else class="q-gutter-y-md">
            <q-card v-for="entry in journalData.entries" :key="entry.id" flat bordered>
              <q-card-section class="bg-grey-1 q-py-sm row items-center justify-between">
                <div>
                  <span class="text-weight-bold text-primary" style="font-family: monospace">
                    {{ entry.voucherNumber }}
                  </span>
                  <span class="q-ml-sm text-caption text-grey-8">
                    {{ entry.accountingDate }} · {{ entry.branchName }} · T/C {{ entry.exchangeRate.toFixed(4) }}
                  </span>
                </div>
                <div class="text-caption text-grey-7">{{ entry.gloss }}</div>
              </q-card-section>
              <q-markup-table flat dense separator="horizontal">
                <thead>
                  <tr>
                    <th class="text-left" style="width: 120px">Cuenta</th>
                    <th class="text-left">Descripción</th>
                    <th class="text-left">Glosa</th>
                    <th class="text-right" style="width: 140px">Debe ({{ journalData.currency }})</th>
                    <th class="text-right" style="width: 140px">Haber ({{ journalData.currency }})</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(l, idx) in entry.lines" :key="idx">
                    <td style="font-family: monospace">{{ l.accountCode }}</td>
                    <td>{{ l.accountName }}</td>
                    <td class="text-caption text-grey-8">{{ l.gloss }}</td>
                    <td class="text-right">{{ fmt(l.debit) }}</td>
                    <td class="text-right">{{ fmt(l.credit) }}</td>
                  </tr>
                </tbody>
              </q-markup-table>
            </q-card>

            <q-card flat bordered class="bg-teal-1 q-pa-md row justify-end q-gutter-xl text-weight-bold text-primary">
              <div>TOTAL DEBE ({{ journalData.currency }}): {{ fmt(journalData.grandTotalDebit) }}</div>
              <div>TOTAL HABER ({{ journalData.currency }}): {{ fmt(journalData.grandTotalCredit) }}</div>
            </q-card>
          </div>
        </q-tab-panel>

        <!-- LIBRO MAYOR -->
        <q-tab-panel name="ledger">
          <div v-if="loading" class="flex flex-center q-pa-xl">
            <q-spinner-dots color="primary" size="40px" />
          </div>
          <div v-else-if="!ledgerData || ledgerData.accounts.length === 0" class="text-center text-grey-6 q-pa-lg">
            No existen movimientos contabilizados para los filtros seleccionados.
          </div>
          <div v-else class="q-gutter-y-md">
            <q-card v-for="acc in ledgerData.accounts" :key="acc.accountId" flat bordered>
              <q-card-section class="bg-grey-1 q-py-sm row items-center justify-between">
                <div>
                  <span class="text-weight-bold text-primary" style="font-family: monospace">
                    {{ acc.accountCode }}
                  </span>
                  <span class="q-ml-sm text-weight-bold">{{ acc.accountName }}</span>
                </div>
                <div class="text-caption">
                  Saldo Anterior: <strong>{{ fmt(acc.openingBalance) }}</strong> ·
                  Saldo Final: <strong class="text-primary">{{ fmt(acc.closingBalance) }}</strong>
                </div>
              </q-card-section>
              <q-markup-table flat dense separator="horizontal">
                <thead>
                  <tr>
                    <th class="text-left" style="width: 110px">Fecha</th>
                    <th class="text-left" style="width: 160px">Comprobante</th>
                    <th class="text-left">Glosa</th>
                    <th class="text-right" style="width: 130px">Debe</th>
                    <th class="text-right" style="width: 130px">Haber</th>
                    <th class="text-right" style="width: 140px">Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(m, idx) in acc.movements" :key="idx">
                    <td>{{ m.accountingDate }}</td>
                    <td style="font-family: monospace">{{ m.voucherNumber }}</td>
                    <td class="text-caption">{{ m.gloss }}</td>
                    <td class="text-right">{{ fmt(m.debit) }}</td>
                    <td class="text-right">{{ fmt(m.credit) }}</td>
                    <td class="text-right text-weight-bold">{{ fmt(m.runningBalance) }}</td>
                  </tr>
                </tbody>
              </q-markup-table>
            </q-card>
          </div>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>
  </BasePage>
</template>
