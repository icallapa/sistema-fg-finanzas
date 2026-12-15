<script setup lang="ts">
import { computed } from 'vue';
import BasePage from '@/components/base/BasePage.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import { useAccountingParametersView } from '../composables/useAccountingParametersView';

const {
  activeTab,
  voucherTypes,
  analysisTypes,
  vtForm,
  atForm,
  conceptForm,
  createVoucherType,
  toggleNumberingMode,
  createAnalysisType,
  createConcept,
  deleteConcept,
} = useAccountingParametersView();

const numberingOptions = [
  { label: 'Reinicio Mensual', value: 'MONTHLY' },
  { label: 'Reinicio Anual', value: 'ANNUAL' },
];

const analysisTypeOptions = computed(() =>
  analysisTypes.value.map((t) => ({ label: `${t.code} — ${t.name}`, value: t.id })),
);
</script>

<template>
  <BasePage
    title="Parámetros Contables"
    subtitle="Tipos de comprobante, Análisis Adicional (centros de costo) y estructura del plan de cuentas"
  >
    <q-card flat bordered class="shadow-1">
      <q-tabs
        v-model="activeTab"
        class="text-grey-7 bg-grey-1"
        active-color="primary"
        indicator-color="primary"
        align="left"
      >
        <q-tab name="voucher-types" icon="receipt_long" label="Tipos de Comprobante" />
        <q-tab name="analysis" icon="hub" label="Análisis Adicional" />
        <q-tab name="structure" icon="account_tree" label="Estructura de Cuentas" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="activeTab" animated>
        <!-- TIPOS DE COMPROBANTE -->
        <q-tab-panel name="voucher-types">
          <div class="row q-col-gutter-md q-mb-md items-end">
            <div class="col-12 col-sm-2">
              <BaseInput v-model="vtForm.code" label="Código" placeholder="REC" />
            </div>
            <div class="col-12 col-sm-5">
              <BaseInput v-model="vtForm.name" label="Descripción" placeholder="Comprobante de Recaudación" />
            </div>
            <div class="col-12 col-sm-3">
              <BaseSelect
                v-model="vtForm.numberingMode"
                label="Numeración"
                :options="numberingOptions"
                emit-value
                map-options
              />
            </div>
            <div class="col-12 col-sm-2">
              <BaseButton
                v-can="'contabilidad:manage_parameters'"
                label="Agregar"
                icon="add"
                color="primary"
                unelevated
                :flat="false"
                @click="createVoucherType"
              />
            </div>
          </div>

          <q-markup-table flat dense separator="horizontal">
            <thead>
              <tr>
                <th class="text-left">Código</th>
                <th class="text-left">Descripción</th>
                <th class="text-center">Numeración</th>
                <th class="text-center">Acción</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="vt in voucherTypes" :key="vt.id">
                <td class="text-weight-bold text-primary">{{ vt.code }}</td>
                <td>{{ vt.name }}</td>
                <td class="text-center">
                  <q-badge color="teal-1" text-color="primary">
                    {{ vt.numberingMode === 'MONTHLY' ? 'Mensual' : 'Anual' }}
                  </q-badge>
                </td>
                <td class="text-center">
                  <BaseButton
                    v-can="'contabilidad:manage_parameters'"
                    label="Alternar Mensual/Anual"
                    size="sm"
                    flat
                    color="indigo"
                    @click="toggleNumberingMode(vt)"
                  />
                </td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>

        <!-- ANÁLISIS ADICIONAL -->
        <q-tab-panel name="analysis">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-5">
              <div class="text-subtitle2 text-weight-bold q-mb-sm">Nuevo Tipo de Análisis</div>
              <div class="q-gutter-y-sm">
                <BaseInput v-model="atForm.code" label="Código" placeholder="CC" />
                <BaseInput v-model="atForm.name" label="Nombre" placeholder="Centros de Costo" />
                <BaseInput v-model="atForm.description" label="Descripción" />
                <BaseButton
                  v-can="'contabilidad:manage_parameters'"
                  label="Crear Tipo"
                  icon="add"
                  color="primary"
                  @click="createAnalysisType"
                />
              </div>
            </div>

            <div class="col-12 col-md-7">
              <div class="text-subtitle2 text-weight-bold q-mb-sm">Agregar Concepto</div>
              <div class="row q-col-gutter-sm q-mb-md items-end">
                <div class="col-12 col-sm-4">
                  <BaseSelect
                    v-model="conceptForm.analysisTypeId"
                    label="Tipo"
                    :options="analysisTypeOptions"
                    emit-value
                    map-options
                  />
                </div>
                <div class="col-12 col-sm-3">
                  <BaseInput v-model="conceptForm.code" label="Código" placeholder="CC-01" />
                </div>
                <div class="col-12 col-sm-3">
                  <BaseInput v-model="conceptForm.name" label="Concepto" placeholder="Gerencia" />
                </div>
                <div class="col-12 col-sm-2">
                  <BaseButton
                    v-can="'contabilidad:manage_parameters'"
                    icon="add"
                    color="primary"
                    round
                    @click="createConcept"
                  />
                </div>
              </div>

              <q-list bordered separator class="rounded-borders">
                <q-expansion-item
                  v-for="at in analysisTypes"
                  :key="at.id"
                  :label="`${at.code} — ${at.name}`"
                  :caption="`${at.concepts?.length || 0} concepto(s)`"
                  default-opened
                >
                  <q-list dense separator>
                    <q-item v-for="c in at.concepts || []" :key="c.id">
                      <q-item-section>
                        <q-item-label>{{ c.code }} — {{ c.name }}</q-item-label>
                      </q-item-section>
                      <q-item-section side>
                        <BaseButton
                          v-can="'contabilidad:manage_parameters'"
                          icon="delete_outline"
                          color="negative"
                          flat
                          round
                          size="sm"
                          @click="deleteConcept(c.id)"
                        />
                      </q-item-section>
                    </q-item>
                  </q-list>
                </q-expansion-item>
              </q-list>
            </div>
          </div>
        </q-tab-panel>

        <!-- ESTRUCTURA 1-1-1-2-2 -->
        <q-tab-panel name="structure">
          <div class="text-subtitle1 text-weight-bold text-primary q-mb-sm">
            Estructura Oficial del Plan de Cuentas (5 Niveles: 1-1-1-2-2)
          </div>
          <q-markup-table flat bordered dense>
            <thead>
              <tr>
                <th>Nivel</th>
                <th>Dígitos del Segmento</th>
                <th>Longitud Acumulada</th>
                <th>Tipo por Defecto</th>
                <th>Ejemplo</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Nivel 1</td><td>1</td><td>1</td><td>Título (Grupo)</td><td><code>1</code> — ACTIVO</td></tr>
              <tr><td>Nivel 2</td><td>1</td><td>2</td><td>Título (Rubro)</td><td><code>11</code> — ACTIVO CORRIENTE</td></tr>
              <tr><td>Nivel 3</td><td>1</td><td>3</td><td>Título (Subrubro)</td><td><code>111</code> — ACTIVO DISPONIBLE</td></tr>
              <tr><td>Nivel 4</td><td>2</td><td>5</td><td>Título (Cuenta Mayor)</td><td><code>11101</code> — CAJA</td></tr>
              <tr><td>Nivel 5</td><td>2</td><td>7</td><td>Movimiento (Analítica)</td><td><code>1110101</code> — Caja Moneda Nacional</td></tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>
  </BasePage>
</template>
