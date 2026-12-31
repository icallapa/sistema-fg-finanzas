<script setup lang="ts">
import BasePage from '@/components/base/BasePage.vue';
import BaseTable from '@/components/base/BaseTable.vue';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import type { Currency, ExchangeRate } from '@/models';
import { useCurrenciesView } from '../composables/useCurrenciesView';

const {
  activeTab,
  currencies,
  filteredRates,
  loading,
  filterCurrencyId,
  nonBaseCurrencyOptions,
  currencyColumns,
  rateColumns,
  currencyDialogOpen,
  editingCurrencyId,
  currencyFormRef,
  currencyForm,
  rateDialogOpen,
  editingRateId,
  rateFormRef,
  rateForm,
  loadData,
  openCreateCurrency,
  openEditCurrency,
  saveCurrency,
  confirmDeleteCurrency,
  openCreateRate,
  openEditRate,
  saveRate,
  confirmDeleteRate,
  toDisplayDate,
  isValidDisplayDate,
  isSelectedCurrencyUfv,
  formatRate,
} = useCurrenciesView();

void currencyFormRef;
void rateFormRef;
</script>

<template>
  <BasePage
    title="Monedas y Tipos de Cambio"
    subtitle="Catálogo de monedas y registro diario de Tipo de Cambio Oficial, Compra, Venta y UFV"
  >
    <q-card flat bordered class="shadow-1">
      <q-tabs
        v-model="activeTab"
        class="text-grey-7 bg-grey-1"
        active-color="primary"
        indicator-color="primary"
        align="left"
      >
        <q-tab name="rates" icon="currency_exchange" label="Tipos de Cambio" />
        <q-tab name="currencies" icon="payments" label="Monedas" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="activeTab" animated>
        <!-- TAB 1: MONEDAS -->
        <q-tab-panel name="currencies" class="q-pa-none">
          <BaseTable
            :columns="currencyColumns"
            :rows="(currencies as unknown as Record<string, unknown>[])"
            :loading="loading"
            :total-rows="currencies.length"
            :show-edit="true"
            :show-delete="true"
            :show-export-pdf="false"
            :show-export-excel="false"
            add-permission="contabilidad:manage_currencies"
            edit-permission="contabilidad:manage_currencies"
            delete-permission="contabilidad:manage_currencies"
            flat
            @request="loadData"
            @add="openCreateCurrency"
            @edit="(row) => openEditCurrency(row as unknown as Currency)"
            @delete="(row) => confirmDeleteCurrency(row as unknown as Currency)"
          >
            <template #body-cell-code="props">
              <q-td :props="props">
                <span class="text-weight-bold text-primary">{{ props.row.code }}</span>
              </q-td>
            </template>

            <template #body-cell-isBase="props">
              <q-td :props="props" class="text-center">
                <q-badge v-if="props.row.isBase" color="teal-1" text-color="primary">
                  Moneda Base
                </q-badge>
                <span v-else class="text-grey-5">—</span>
              </q-td>
            </template>

            <template #body-cell-isActive="props">
              <q-td :props="props" class="text-center">
                <q-badge :color="props.row.isActive ? 'positive' : 'grey'">
                  {{ props.row.isActive ? 'Activo' : 'Inactivo' }}
                </q-badge>
              </q-td>
            </template>
          </BaseTable>
        </q-tab-panel>

        <!-- TAB 2: TIPOS DE CAMBIO -->
        <q-tab-panel name="rates" class="q-pa-none">
          <BaseTable
            :columns="rateColumns"
            :rows="(filteredRates as unknown as Record<string, unknown>[])"
            :loading="loading"
            :total-rows="filteredRates.length"
            :show-edit="true"
            :show-delete="true"
            :show-export-pdf="false"
            :show-export-excel="false"
            add-permission="contabilidad:manage_currencies"
            edit-permission="contabilidad:manage_currencies"
            delete-permission="contabilidad:manage_currencies"
            flat
            @request="loadData"
            @add="openCreateRate"
            @edit="(row) => openEditRate(row as unknown as ExchangeRate)"
            @delete="(row) => confirmDeleteRate(row as unknown as ExchangeRate)"
          >
            <template #top-buttons>
              <div style="min-width: 220px">
                <BaseSelect
                  v-model="filterCurrencyId"
                  label="Filtrar por Moneda"
                  :options="nonBaseCurrencyOptions"
                  emit-value
                  map-options
                  clearable
                />
              </div>
            </template>

            <template #body-cell-rateDate="props">
              <q-td :props="props">
                {{ toDisplayDate(props.row.rateDate) }}
              </q-td>
            </template>

            <template #body-cell-currency="props">
              <q-td :props="props">
                <span class="text-weight-bold text-primary">{{ props.row.currency?.code }}</span>
                <span class="text-caption text-grey-6 q-ml-xs">{{ props.row.currency?.name }}</span>
              </q-td>
            </template>

            <template #body-cell-officialRate="props">
              <q-td :props="props" class="text-right text-weight-bold">
                {{ formatRate(props.row.officialRate, props.row.currency?.code) }}
              </q-td>
            </template>

            <template #body-cell-buyRate="props">
              <q-td :props="props" class="text-right">
                {{ formatRate(props.row.buyRate, props.row.currency?.code) }}
              </q-td>
            </template>

            <template #body-cell-sellRate="props">
              <q-td :props="props" class="text-right">
                {{ formatRate(props.row.sellRate, props.row.currency?.code) }}
              </q-td>
            </template>
          </BaseTable>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>

    <!-- MODAL CREAR / EDITAR MONEDA -->
    <BaseDialog
      v-model="currencyDialogOpen"
      :title="editingCurrencyId ? 'Editar Moneda' : 'Nueva Moneda'"
      :confirm-label="editingCurrencyId ? 'Actualizar' : 'Guardar'"
      :persistent="true"
      max-width="520px"
      @save="saveCurrency"
    >
      <q-form ref="currencyFormRef" class="row q-col-gutter-md" @submit.prevent="saveCurrency">
        <div class="col-12 col-sm-4">
          <BaseInput
            v-model="currencyForm.code"
            label="Código *"
            placeholder="EUR"
            :disable="!!editingCurrencyId"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-sm-5">
          <BaseInput
            v-model="currencyForm.name"
            label="Nombre *"
            placeholder="Euros"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-sm-3">
          <BaseInput
            v-model="currencyForm.symbol"
            label="Símbolo *"
            placeholder="€"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-sm-6">
          <q-toggle
            v-model="currencyForm.isBase"
            label="Moneda Base"
            color="primary"
            :disable="!!editingCurrencyId"
          />
        </div>
        <div class="col-12 col-sm-6">
          <q-toggle v-model="currencyForm.isActive" label="Activo" color="primary" />
        </div>
      </q-form>
    </BaseDialog>

    <!-- MODAL CREAR / EDITAR TIPO DE CAMBIO -->
    <BaseDialog
      v-model="rateDialogOpen"
      :title="editingRateId ? 'Editar Cotización' : 'Nueva Cotización de Tipo de Cambio'"
      :confirm-label="editingRateId ? 'Actualizar' : 'Guardar'"
      :persistent="true"
      max-width="560px"
      @save="saveRate"
    >
      <q-form ref="rateFormRef" class="row q-col-gutter-md" @submit.prevent="saveRate">
        <div class="col-12 col-sm-6">
          <BaseSelect
            v-model="rateForm.currencyId"
            label="Moneda *"
            :options="nonBaseCurrencyOptions"
            emit-value
            map-options
            :disable="!!editingRateId"
            :rules="[(v: string) => !!v || 'Seleccione una moneda']"
          />
        </div>
        <div class="col-12 col-sm-6">
          <BaseInput
            v-model="rateForm.rateDate"
            label="Fecha (dd/mm/yyyy) *"
            mask="##/##/####"
            placeholder="dd/mm/yyyy"
            :disable="!!editingRateId"
            :rules="[
              (v: string) => !!v || 'Obligatorio',
              (v: string) => isValidDisplayDate(v) || 'Formato inválido (dd/mm/yyyy)',
            ]"
          >
            <template #append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                  <q-date v-model="rateForm.rateDate" mask="DD/MM/YYYY">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Cerrar" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </BaseInput>
        </div>
        <div class="col-12 col-sm-4">
          <BaseInput
            v-model.number="rateForm.officialRate"
            label="T/C Oficial / UFV *"
            type="number"
            :step="isSelectedCurrencyUfv ? '0.00001' : '0.01'"
            :rules="[(v: number) => v > 0 || 'Debe ser mayor a 0']"
          />
        </div>
        <div class="col-12 col-sm-4">
          <BaseInput
            v-model.number="rateForm.buyRate"
            label="T/C Compra"
            type="number"
            :step="isSelectedCurrencyUfv ? '0.00001' : '0.01'"
          />
        </div>
        <div class="col-12 col-sm-4">
          <BaseInput
            v-model.number="rateForm.sellRate"
            label="T/C Venta"
            type="number"
            :step="isSelectedCurrencyUfv ? '0.00001' : '0.01'"
          />
        </div>
      </q-form>
    </BaseDialog>
  </BasePage>
</template>
