<script setup lang="ts">
import BasePage from '@/components/base/BasePage.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import { useCurrenciesView } from '../composables/useCurrenciesView';

const {
  currencies,
  rates,
  loading,
  savingRate,
  savingCurrency,
  currencyForm,
  rateForm,
  nonBaseCurrencyOptions,
  createCurrency,
  saveRate,
} = useCurrenciesView();
</script>

<template>
  <BasePage
    title="Monedas y Tipos de Cambio"
    subtitle="Catálogo de monedas y registro diario de Tipo de Cambio Oficial, Compra, Venta y UFV"
  >
    <div class="row q-col-gutter-md">
      <!-- Monedas -->
      <div class="col-12 col-md-5">
        <q-card flat bordered class="shadow-1">
          <q-card-section>
            <div class="text-subtitle1 text-weight-bold text-primary q-mb-sm">Monedas Registradas</div>
            <q-markup-table flat dense separator="horizontal">
              <thead>
                <tr>
                  <th class="text-left">Código</th>
                  <th class="text-left">Nombre</th>
                  <th class="text-center">Símbolo</th>
                  <th class="text-center">Base</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="c in currencies" :key="c.id">
                  <td class="text-weight-bold">{{ c.code }}</td>
                  <td>{{ c.name }}</td>
                  <td class="text-center">{{ c.symbol }}</td>
                  <td class="text-center">
                    <q-badge v-if="c.isBase" color="teal-1" text-color="primary">Base</q-badge>
                  </td>
                </tr>
              </tbody>
            </q-markup-table>

            <q-separator class="q-my-md" />
            <div class="text-caption text-weight-bold text-grey-7 q-mb-sm">Agregar Moneda</div>
            <div class="row q-col-gutter-sm">
              <div class="col-4">
                <BaseInput v-model="currencyForm.code" label="Código" placeholder="EUR" />
              </div>
              <div class="col-5">
                <BaseInput v-model="currencyForm.name" label="Nombre" placeholder="Euros" />
              </div>
              <div class="col-3">
                <BaseInput v-model="currencyForm.symbol" label="Símbolo" placeholder="€" />
              </div>
            </div>
            <div class="row justify-end q-mt-sm">
              <BaseButton
                v-can="'contabilidad:manage_currencies'"
                label="Registrar Moneda"
                icon="add"
                color="primary"
                :loading="savingCurrency"
                @click="createCurrency"
              />
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Tipos de Cambio -->
      <div class="col-12 col-md-7">
        <q-card flat bordered class="shadow-1 q-mb-md">
          <q-card-section>
            <div class="text-subtitle1 text-weight-bold text-primary q-mb-sm">
              Registrar / Actualizar Cotización Diaria
            </div>
            <div class="row q-col-gutter-sm">
              <div class="col-12 col-sm-6">
                <BaseSelect
                  v-model="rateForm.currencyId"
                  label="Moneda"
                  :options="nonBaseCurrencyOptions"
                  emit-value
                  map-options
                />
              </div>
              <div class="col-12 col-sm-6">
                <BaseInput v-model="rateForm.rateDate" label="Fecha" type="date" />
              </div>
              <div class="col-12 col-sm-4">
                <BaseInput
                  v-model.number="rateForm.officialRate"
                  label="T/C Oficial / UFV"
                  type="number"
                  step="0.000001"
                />
              </div>
              <div class="col-12 col-sm-4">
                <BaseInput
                  v-model.number="rateForm.buyRate"
                  label="T/C Compra"
                  type="number"
                  step="0.000001"
                />
              </div>
              <div class="col-12 col-sm-4">
                <BaseInput
                  v-model.number="rateForm.sellRate"
                  label="T/C Venta"
                  type="number"
                  step="0.000001"
                />
              </div>
            </div>
            <div class="row justify-end q-mt-sm">
              <BaseButton
                v-can="'contabilidad:manage_currencies'"
                label="Guardar Cotización"
                icon="save"
                color="primary"
                unelevated
                :flat="false"
                :loading="savingRate"
                @click="saveRate"
              />
            </div>
          </q-card-section>
        </q-card>

        <q-card flat bordered class="shadow-1">
          <q-card-section>
            <div class="text-subtitle1 text-weight-bold text-primary q-mb-sm">
              Histórico de Cotizaciones
            </div>
            <q-markup-table flat dense separator="horizontal">
              <thead>
                <tr>
                  <th class="text-left">Fecha</th>
                  <th class="text-left">Moneda</th>
                  <th class="text-right">Oficial</th>
                  <th class="text-right">Compra</th>
                  <th class="text-right">Venta</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="loading">
                  <td colspan="5" class="text-center q-pa-md">
                    <q-spinner-dots color="primary" size="28px" />
                  </td>
                </tr>
                <tr v-for="r in rates" :key="r.id">
                  <td>{{ r.rateDate }}</td>
                  <td class="text-weight-bold">{{ r.currency?.code }}</td>
                  <td class="text-right">{{ Number(r.officialRate).toFixed(6) }}</td>
                  <td class="text-right">{{ r.buyRate != null ? Number(r.buyRate).toFixed(6) : '-' }}</td>
                  <td class="text-right">{{ r.sellRate != null ? Number(r.sellRate).toFixed(6) : '-' }}</td>
                </tr>
              </tbody>
            </q-markup-table>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </BasePage>
</template>
