<script setup lang="ts">
import BasePage from '@/components/base/BasePage.vue';
import BaseTable from '@/components/base/BaseTable.vue';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import type { AnalysisType, VoucherType } from '@/models';
import {
  useAccountingParametersView,
  type ConceptRow,
} from '../composables/useAccountingParametersView';

const {
  activeTab,
  voucherTypes,
  analysisTypes,
  conceptRows,
  structureLevels,
  computedStructureLevels,
  structurePattern,
  loading,
  savingStructure,
  filterAnalysisTypeId,
  analysisTypeOptions,
  voucherTypeColumns,
  analysisTypeColumns,
  conceptColumns,
  vtDialogOpen,
  editingVtId,
  vtFormRef,
  vtForm,
  atDialogOpen,
  editingAtId,
  atFormRef,
  atForm,
  conceptDialogOpen,
  editingConceptId,
  conceptFormRef,
  conceptForm,
  loadAll,
  openCreateVt,
  openEditVt,
  saveVt,
  confirmDeleteVt,
  openCreateAt,
  openEditAt,
  saveAt,
  confirmDeleteAt,
  openCreateConcept,
  openEditConcept,
  saveConcept,
  confirmDeleteConcept,
  addStructureLevel,
  removeLastStructureLevel,
  saveAccountStructure,
} = useAccountingParametersView();

void vtFormRef;
void atFormRef;
void conceptFormRef;

const numberingOptions = [
  { label: 'Reinicio Mensual', value: 'MONTHLY' },
  { label: 'Reinicio Anual', value: 'ANNUAL' },
];

const accountTypeOptions = [
  { label: 'Título (Agrupación)', value: 'TITLE' },
  { label: 'Movimiento (Analítica)', value: 'MOVEMENT' },
];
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
        <q-tab name="analysis" icon="hub" label="Tipos de Análisis" />
        <q-tab name="concepts" icon="category" label="Conceptos de Análisis" />
        <q-tab name="structure" icon="account_tree" label="Estructura de Cuentas" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="activeTab" animated>
        <!-- TAB 1: TIPOS DE COMPROBANTE -->
        <q-tab-panel name="voucher-types" class="q-pa-none">
          <BaseTable
            :columns="voucherTypeColumns"
            :rows="(voucherTypes as unknown as Record<string, unknown>[])"
            :loading="loading"
            :total-rows="voucherTypes.length"
            :show-edit="true"
            :show-delete="true"
            :show-export-pdf="false"
            :show-export-excel="false"
            add-permission="contabilidad:manage_parameters"
            edit-permission="contabilidad:manage_parameters"
            delete-permission="contabilidad:manage_parameters"
            flat
            @request="loadAll"
            @add="openCreateVt"
            @edit="(row) => openEditVt(row as unknown as VoucherType)"
            @delete="(row) => confirmDeleteVt(row as unknown as VoucherType)"
          >
            <template #body-cell-code="props">
              <q-td :props="props">
                <span class="text-weight-bold text-primary">{{ props.row.code }}</span>
              </q-td>
            </template>

            <template #body-cell-numberingMode="props">
              <q-td :props="props" class="text-center">
                <q-badge color="teal-1" text-color="primary">
                  {{ props.row.numberingMode === 'MONTHLY' ? 'Mensual' : 'Anual' }}
                </q-badge>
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

        <!-- TAB 2: TIPOS DE ANALISIS -->
        <q-tab-panel name="analysis" class="q-pa-none">
          <BaseTable
            :columns="analysisTypeColumns"
            :rows="(analysisTypes as unknown as Record<string, unknown>[])"
            :loading="loading"
            :total-rows="analysisTypes.length"
            :show-edit="true"
            :show-delete="true"
            :show-export-pdf="false"
            :show-export-excel="false"
            add-permission="contabilidad:manage_parameters"
            edit-permission="contabilidad:manage_parameters"
            delete-permission="contabilidad:manage_parameters"
            flat
            @request="loadAll"
            @add="openCreateAt"
            @edit="(row) => openEditAt(row as unknown as AnalysisType)"
            @delete="(row) => confirmDeleteAt(row as unknown as AnalysisType)"
          >
            <template #body-cell-code="props">
              <q-td :props="props">
                <span class="text-weight-bold text-primary">{{ props.row.code }}</span>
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

        <!-- TAB 3: CONCEPTOS DE ANALISIS -->
        <q-tab-panel name="concepts" class="q-pa-none">
          <BaseTable
            :columns="conceptColumns"
            :rows="(conceptRows as unknown as Record<string, unknown>[])"
            :loading="loading"
            :total-rows="conceptRows.length"
            :show-edit="true"
            :show-delete="true"
            :show-export-pdf="false"
            :show-export-excel="false"
            add-permission="contabilidad:manage_parameters"
            edit-permission="contabilidad:manage_parameters"
            delete-permission="contabilidad:manage_parameters"
            flat
            @request="loadAll"
            @add="openCreateConcept"
            @edit="(row) => openEditConcept(row as unknown as ConceptRow)"
            @delete="(row) => confirmDeleteConcept(row as unknown as ConceptRow)"
          >
            <template #top-buttons>
              <div style="min-width: 240px">
                <BaseSelect
                  v-model="filterAnalysisTypeId"
                  label="Filtrar por Tipo de Análisis"
                  :options="analysisTypeOptions"
                  emit-value
                  map-options
                  clearable
                />
              </div>
            </template>

            <template #body-cell-analysisType="props">
              <q-td :props="props">
                <span class="text-weight-medium">{{ props.row.analysisTypeCode }}</span>
                <span class="text-caption text-grey-6 q-ml-xs">{{ props.row.analysisTypeName }}</span>
              </q-td>
            </template>

            <template #body-cell-code="props">
              <q-td :props="props">
                <span class="text-weight-bold text-primary">{{ props.row.code }}</span>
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

        <!-- TAB 4: ESTRUCTURA DEL PLAN DE CUENTAS -->
        <q-tab-panel name="structure">
          <div class="row items-center justify-between q-mb-md">
            <div>
              <div class="text-subtitle1 text-weight-bold text-primary">
                Estructura Oficial del Plan de Cuentas ({{ computedStructureLevels.length }} Niveles: {{ structurePattern || '1-1-1-2-1' }})
              </div>
              <div class="text-caption text-grey-7">
                Ajuste la cantidad de dígitos por segmento, nombres y tipo por defecto. El Nivel 1 siempre usa 1 dígito para clasificar el grupo contable.
              </div>
            </div>
            <div class="row q-gutter-sm">
              <BaseButton
                v-can="'contabilidad:manage_parameters'"
                label="Agregar Nivel"
                icon="add"
                color="primary"
                outline
                :disable="structureLevels.length >= 7"
                @click="addStructureLevel"
              />
              <BaseButton
                v-can="'contabilidad:manage_parameters'"
                label="Quitar Último"
                icon="remove"
                color="negative"
                outline
                :disable="structureLevels.length <= 2"
                @click="removeLastStructureLevel"
              />
              <BaseButton
                v-can="'contabilidad:manage_parameters'"
                label="Guardar Estructura"
                icon="save"
                color="primary"
                unelevated
                :flat="false"
                :loading="savingStructure"
                @click="saveAccountStructure"
              />
            </div>
          </div>

          <q-markup-table flat bordered dense>
            <thead>
              <tr class="bg-grey-2">
                <th class="text-center">Nivel</th>
                <th class="text-left">Nombre del Nivel</th>
                <th class="text-center" style="width: 140px">Dígitos Segmento</th>
                <th class="text-center">Long. Acumulada</th>
                <th class="text-left" style="width: 210px">Tipo por Defecto</th>
                <th class="text-left">Ejemplo Código</th>
                <th class="text-left">Ejemplo Nombre</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(lvl, idx) in structureLevels" :key="idx">
                <td class="text-center text-weight-bold text-primary">
                  Nivel {{ idx + 1 }}
                </td>
                <td>
                  <q-input v-model="lvl.name" dense outlined />
                </td>
                <td class="text-center">
                  <q-input
                    v-model.number="lvl.segmentDigits"
                    type="number"
                    min="1"
                    max="4"
                    dense
                    outlined
                    :disable="idx === 0"
                    input-class="text-center"
                  />
                </td>
                <td class="text-center text-weight-bold">
                  {{ computedStructureLevels[idx]?.cumulativeLength }}
                </td>
                <td>
                  <q-select
                    v-model="lvl.defaultType"
                    :options="accountTypeOptions"
                    emit-value
                    map-options
                    dense
                    outlined
                  />
                </td>
                <td>
                  <q-input v-model="lvl.exampleCode" dense outlined placeholder="ej. 11101" />
                </td>
                <td>
                  <q-input v-model="lvl.exampleName" dense outlined placeholder="ej. CAJA" />
                </td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>

    <!-- MODAL TIPO DE COMPROBANTE -->
    <BaseDialog
      v-model="vtDialogOpen"
      :title="editingVtId ? 'Editar Tipo de Comprobante' : 'Nuevo Tipo de Comprobante'"
      :confirm-label="editingVtId ? 'Actualizar' : 'Guardar'"
      :persistent="true"
      max-width="520px"
      @save="saveVt"
    >
      <q-form ref="vtFormRef" class="row q-col-gutter-md" @submit.prevent="saveVt">
        <div class="col-12 col-sm-4">
          <BaseInput
            v-model="vtForm.code"
            label="Código *"
            placeholder="REC"
            :disable="!!editingVtId"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-sm-8">
          <BaseInput
            v-model="vtForm.name"
            label="Descripción *"
            placeholder="Comprobante de Recaudación"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-sm-8">
          <BaseSelect
            v-model="vtForm.numberingMode"
            label="Numeración *"
            :options="numberingOptions"
            emit-value
            map-options
          />
        </div>
        <div class="col-12 col-sm-4 flex items-center">
          <q-toggle v-model="vtForm.isActive" label="Activo" color="primary" />
        </div>
      </q-form>
    </BaseDialog>

    <!-- MODAL TIPO DE ANALISIS -->
    <BaseDialog
      v-model="atDialogOpen"
      :title="editingAtId ? 'Editar Tipo de Análisis' : 'Nuevo Tipo de Análisis'"
      :confirm-label="editingAtId ? 'Actualizar' : 'Guardar'"
      :persistent="true"
      max-width="520px"
      @save="saveAt"
    >
      <q-form ref="atFormRef" class="row q-col-gutter-md" @submit.prevent="saveAt">
        <div class="col-12 col-sm-4">
          <BaseInput
            v-model="atForm.code"
            label="Código *"
            placeholder="CC"
            :disable="!!editingAtId"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-sm-8">
          <BaseInput
            v-model="atForm.name"
            label="Nombre *"
            placeholder="Centros de Costo"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12">
          <BaseInput v-model="atForm.description" label="Descripción (Opcional)" />
        </div>
        <div class="col-12">
          <q-toggle v-model="atForm.isActive" label="Activo" color="primary" />
        </div>
      </q-form>
    </BaseDialog>

    <!-- MODAL CONCEPTO DE ANALISIS -->
    <BaseDialog
      v-model="conceptDialogOpen"
      :title="editingConceptId ? 'Editar Concepto de Análisis' : 'Nuevo Concepto de Análisis'"
      :confirm-label="editingConceptId ? 'Actualizar' : 'Guardar'"
      :persistent="true"
      max-width="520px"
      @save="saveConcept"
    >
      <q-form ref="conceptFormRef" class="row q-col-gutter-md" @submit.prevent="saveConcept">
        <div class="col-12">
          <BaseSelect
            v-model="conceptForm.analysisTypeId"
            label="Tipo de Análisis *"
            :options="analysisTypeOptions"
            emit-value
            map-options
            :disable="!!editingConceptId"
            :rules="[(v: string) => !!v || 'Seleccione un tipo']"
          />
        </div>
        <div class="col-12 col-sm-4">
          <BaseInput
            v-model="conceptForm.code"
            label="Código *"
            placeholder="CC-01"
            :disable="!!editingConceptId"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-sm-8">
          <BaseInput
            v-model="conceptForm.name"
            label="Nombre *"
            placeholder="Gerencia General"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12">
          <q-toggle v-model="conceptForm.isActive" label="Activo" color="primary" />
        </div>
      </q-form>
    </BaseDialog>
  </BasePage>
</template>
