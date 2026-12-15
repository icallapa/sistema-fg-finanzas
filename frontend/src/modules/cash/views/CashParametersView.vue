<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold">Parámetros del Módulo de Cajas</div>
        <div class="text-caption text-grey-7">
          Tipos de movimiento, enlace contable por moneda y cortes de billetes/monedas para arqueo
        </div>
      </div>
      <q-btn
        outline
        color="primary"
        icon="refresh"
        label="Actualizar"
        :loading="loading"
        @click="loadAll"
      />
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
        <q-tab name="movements" icon="list_alt" label="Tipos de Movimiento / Conceptos" />
        <q-tab name="currencies" icon="account_balance" label="Parámetros Contables por Moneda" />
        <q-tab name="denominations" icon="payments" label="Cortes de Billetes y Monedas" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="activeTab" animated>
        <!-- TAB 1: TIPOS DE MOVIMIENTO -->
        <q-tab-panel name="movements">
          <div class="row items-center justify-between q-col-gutter-md q-mb-md">
            <div class="col-12 col-md-4">
              <BaseSelect
                v-model="filterCategory"
                :options="categoryOptions"
                emit-value
                map-options
                clearable
                label="Filtrar por Categoría"
                @update:model-value="loadAll"
              />
            </div>
            <div class="col-auto">
              <q-btn
                v-can="'cajas:manage_params'"
                color="primary"
                icon="add"
                label="Nuevo Tipo de Movimiento"
                @click="openCreateMovementDialog"
              />
            </div>
          </div>

          <q-markup-table flat bordered separator="cell">
            <thead>
              <tr class="bg-grey-2">
                <th class="text-left">Categoría</th>
                <th class="text-left">Código</th>
                <th class="text-left">Descripción</th>
                <th class="text-left">Cuenta Contable</th>
                <th class="text-center">Factura</th>
                <th class="text-center">ITF</th>
                <th class="text-center">Estado</th>
                <th class="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="movementTypes.length === 0">
                <td colspan="8" class="text-center text-grey-6 q-pa-md">
                  No existen tipos de movimiento registrados.
                </td>
              </tr>
              <tr v-for="item in movementTypes" :key="item.id">
                <td>
                  <q-badge color="primary" outline>{{ categoryLabel(item.category) }}</q-badge>
                </td>
                <td class="text-weight-medium">{{ item.code }}</td>
                <td>{{ item.name }}</td>
                <td>
                  {{
                    item.account
                      ? `${item.account.code} - ${item.account.name}`
                      : item.accountId
                  }}
                </td>
                <td class="text-center">
                  <q-icon
                    :name="item.requiresInvoice ? 'check_circle' : 'remove'"
                    :color="item.requiresInvoice ? 'positive' : 'grey-5'"
                  />
                </td>
                <td class="text-center">
                  <q-icon
                    :name="item.appliesItf ? 'check_circle' : 'remove'"
                    :color="item.appliesItf ? 'warning' : 'grey-5'"
                  />
                </td>
                <td class="text-center">
                  <q-badge :color="item.isActive ? 'positive' : 'grey'">
                    {{ item.isActive ? 'Activo' : 'Inactivo' }}
                  </q-badge>
                </td>
                <td class="text-center">
                  <q-btn
                    v-can="'cajas:manage_params'"
                    flat
                    round
                    dense
                    color="primary"
                    icon="edit"
                    @click="openEditMovementDialog(item)"
                  />
                  <q-btn
                    v-can="'cajas:manage_params'"
                    flat
                    round
                    dense
                    color="negative"
                    icon="delete"
                    @click="confirmDeleteMovementType(item)"
                  />
                </td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>

        <!-- TAB 2: PARAMETROS CONTABLES POR MONEDA -->
        <q-tab-panel name="currencies">
          <div class="row items-center justify-between q-mb-md">
            <div class="text-subtitle1 text-weight-medium">
              Cuentas Contables de Efectivo, Diferencia de Cambio, ITF y Cuadre por Moneda
            </div>
            <q-btn
              v-can="'cajas:manage_params'"
              color="primary"
              icon="add"
              label="Configurar Moneda"
              @click="openCreateCurrencyParamDialog"
            />
          </div>

          <q-markup-table flat bordered separator="cell">
            <thead>
              <tr class="bg-grey-2">
                <th class="text-center">Moneda</th>
                <th class="text-left">Cuenta Caja (Efectivo)</th>
                <th class="text-left">Cuenta Dif. Cambio</th>
                <th class="text-left">Cuenta ITF</th>
                <th class="text-left">Faltantes / Sobrantes</th>
                <th class="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="currencyParams.length === 0">
                <td colspan="6" class="text-center text-grey-6 q-pa-md">
                  No existen parámetros contables de monedas configurados.
                </td>
              </tr>
              <tr v-for="param in currencyParams" :key="param.id">
                <td class="text-center text-weight-bold">{{ param.currencyCode }}</td>
                <td>
                  {{
                    param.cashAccount
                      ? `${param.cashAccount.code} - ${param.cashAccount.name}`
                      : param.cashAccountId
                  }}
                </td>
                <td>
                  {{
                    param.fxDiffAccount
                      ? `${param.fxDiffAccount.code} - ${param.fxDiffAccount.name}`
                      : param.fxDiffAccountId
                  }}
                </td>
                <td>
                  {{
                    param.itfAccount
                      ? `${param.itfAccount.code} - ${param.itfAccount.name}`
                      : '—'
                  }}
                </td>
                <td>
                  <div class="text-caption">
                    Falt: {{ param.shortageAccount ? param.shortageAccount.code : '—' }} | Sobr:
                    {{ param.overageAccount ? param.overageAccount.code : '—' }}
                  </div>
                </td>
                <td class="text-center">
                  <q-btn
                    v-can="'cajas:manage_params'"
                    flat
                    round
                    dense
                    color="primary"
                    icon="edit"
                    @click="openEditCurrencyParamDialog(param)"
                  />
                  <q-btn
                    v-can="'cajas:manage_params'"
                    flat
                    round
                    dense
                    color="negative"
                    icon="delete"
                    @click="confirmDeleteCurrencyParam(param)"
                  />
                </td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>

        <!-- TAB 3: CORTES DE BILLETES Y MONEDAS -->
        <q-tab-panel name="denominations">
          <div class="row items-center justify-between q-col-gutter-md q-mb-md">
            <div class="col-12 col-md-3">
              <BaseSelect
                v-model="filterDenomCurrency"
                :options="currencyOptions"
                emit-value
                map-options
                clearable
                label="Filtrar por Moneda"
                @update:model-value="loadAll"
              />
            </div>
            <div class="col-auto">
              <q-btn
                v-can="'cajas:manage_params'"
                color="primary"
                icon="add"
                label="Nuevo Corte"
                @click="openCreateDenominationDialog"
              />
            </div>
          </div>

          <q-markup-table flat bordered separator="cell">
            <thead>
              <tr class="bg-grey-2">
                <th class="text-center">Moneda</th>
                <th class="text-center">Tipo</th>
                <th class="text-right">Valor</th>
                <th class="text-left">Etiqueta</th>
                <th class="text-center">Orden</th>
                <th class="text-center">Estado</th>
                <th class="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="denom in denominations" :key="denom.id">
                <td class="text-center text-weight-bold">{{ denom.currencyCode }}</td>
                <td class="text-center">
                  <q-badge :color="denom.denominationType === 'BILL' ? 'teal' : 'amber-9'">
                    {{ denom.denominationType === 'BILL' ? 'Billete' : 'Moneda' }}
                  </q-badge>
                </td>
                <td class="text-right text-weight-medium">{{ Number(denom.value).toFixed(2) }}</td>
                <td>{{ denom.label }}</td>
                <td class="text-center">{{ denom.sortOrder }}</td>
                <td class="text-center">
                  <q-badge :color="denom.isActive ? 'positive' : 'grey'">
                    {{ denom.isActive ? 'Activo' : 'Inactivo' }}
                  </q-badge>
                </td>
                <td class="text-center">
                  <q-btn
                    v-can="'cajas:manage_params'"
                    flat
                    round
                    dense
                    color="primary"
                    icon="edit"
                    @click="openEditDenominationDialog(denom)"
                  />
                  <q-btn
                    v-can="'cajas:manage_params'"
                    flat
                    round
                    dense
                    color="negative"
                    icon="delete"
                    @click="confirmDeleteDenomination(denom)"
                  />
                </td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>

    <!-- DIALOG: TIPO DE MOVIMIENTO -->
    <BaseDialog
      v-model="movDialogVisible"
      :title="editingMovId ? 'Editar Tipo de Movimiento' : 'Nuevo Tipo de Movimiento'"
      max-width="640px"
    >
      <q-form ref="movFormRef" class="row q-col-gutter-md" @submit.prevent="saveMovementType">
        <div class="col-12 col-md-6">
          <BaseSelect
            v-model="movForm.category"
            :options="categoryOptions"
            emit-value
            map-options
            label="Categoría *"
            :rules="[(v: string) => !!v || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-md-6">
          <BaseInput
            v-model="movForm.code"
            label="Código *"
            placeholder="ING-001"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12">
          <BaseInput
            v-model="movForm.name"
            label="Descripción *"
            placeholder="Sobrantes en Caja"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12">
          <BaseSelect
            v-model="movForm.accountId"
            :options="accountOptions"
            emit-value
            map-options
            label="Cuenta Contable (Movimiento) *"
            :rules="[(v: string) => !!v || 'Obligatorio']"
          />
        </div>
        <div class="col-12">
          <BaseSelect
            v-model="movForm.analysisConceptId"
            :options="analysisConceptOptions"
            emit-value
            map-options
            clearable
            label="Análisis Adicional (Opcional)"
          />
        </div>
        <div class="col-12 col-md-4">
          <q-toggle v-model="movForm.requiresInvoice" label="Requiere Factura" color="primary" />
        </div>
        <div class="col-12 col-md-4">
          <q-toggle v-model="movForm.appliesItf" label="Aplica ITF" color="primary" />
        </div>
        <div class="col-12 col-md-4">
          <q-toggle v-model="movForm.isActive" label="Activo" color="primary" />
        </div>
        <div class="col-12 row justify-end q-gutter-sm">
          <q-btn flat label="Cancelar" @click="movDialogVisible = false" />
          <q-btn type="submit" color="primary" label="Guardar" :loading="saving" />
        </div>
      </q-form>
    </BaseDialog>

    <!-- DIALOG: PARAMETRO CONTABLE MONEDA -->
    <BaseDialog
      v-model="currDialogVisible"
      :title="editingCurrId ? 'Editar Parámetro de Moneda' : 'Configurar Parámetro de Moneda'"
      max-width="640px"
    >
      <q-form ref="currFormRef" class="row q-col-gutter-md" @submit.prevent="saveCurrencyParam">
        <div class="col-12 col-md-4">
          <BaseSelect
            v-model="currForm.currencyCode"
            :options="currencyOptions"
            emit-value
            map-options
            label="Moneda *"
            :disable="!!editingCurrId"
            :rules="[(v: string) => !!v || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-md-8">
          <BaseSelect
            v-model="currForm.cashAccountId"
            :options="accountOptions"
            emit-value
            map-options
            label="Cuenta Contable de Caja (Billetes y Monedas) *"
            :rules="[(v: string) => !!v || 'Obligatorio']"
          />
        </div>
        <div class="col-12">
          <BaseSelect
            v-model="currForm.fxDiffAccountId"
            :options="accountOptions"
            emit-value
            map-options
            label="Cuenta Contable Diferencia de Cambio *"
            :rules="[(v: string) => !!v || 'Obligatorio']"
          />
        </div>
        <div class="col-12">
          <BaseSelect
            v-model="currForm.itfAccountId"
            :options="accountOptions"
            emit-value
            map-options
            clearable
            label="Cuenta Contable ITF (Opcional)"
          />
        </div>
        <div class="col-12 col-md-6">
          <BaseSelect
            v-model="currForm.shortageAccountId"
            :options="accountOptions"
            emit-value
            map-options
            clearable
            label="Cuenta Faltantes (Opcional)"
          />
        </div>
        <div class="col-12 col-md-6">
          <BaseSelect
            v-model="currForm.overageAccountId"
            :options="accountOptions"
            emit-value
            map-options
            clearable
            label="Cuenta Sobrantes (Opcional)"
          />
        </div>
        <div class="col-12 row justify-end q-gutter-sm">
          <q-btn flat label="Cancelar" @click="currDialogVisible = false" />
          <q-btn type="submit" color="primary" label="Guardar" :loading="saving" />
        </div>
      </q-form>
    </BaseDialog>

    <!-- DIALOG: CORTE DE BILLETE / MONEDA -->
    <BaseDialog
      v-model="denomDialogVisible"
      :title="editingDenomId ? 'Editar Corte' : 'Nuevo Corte de Billete / Moneda'"
      max-width="520px"
    >
      <q-form ref="denomFormRef" class="row q-col-gutter-md" @submit.prevent="saveDenomination">
        <div class="col-12 col-md-6">
          <BaseSelect
            v-model="denomForm.currencyCode"
            :options="currencyOptions"
            emit-value
            map-options
            label="Moneda *"
            :disable="!!editingDenomId"
          />
        </div>
        <div class="col-12 col-md-6">
          <BaseSelect
            v-model="denomForm.denominationType"
            :options="denominationTypeOptions"
            emit-value
            map-options
            label="Tipo *"
          />
        </div>
        <div class="col-12 col-md-6">
          <BaseInput
            v-model.number="denomForm.value"
            type="number"
            step="0.01"
            label="Valor *"
            :disable="!!editingDenomId"
            :rules="[(v: number) => v > 0 || 'Mayor a 0']"
          />
        </div>
        <div class="col-12 col-md-6">
          <BaseInput v-model.number="denomForm.sortOrder" type="number" label="Orden" />
        </div>
        <div class="col-12">
          <BaseInput
            v-model="denomForm.label"
            label="Etiqueta *"
            placeholder="Billete Bs 200"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12">
          <q-toggle v-model="denomForm.isActive" label="Activo" color="primary" />
        </div>
        <div class="col-12 row justify-end q-gutter-sm">
          <q-btn flat label="Cancelar" @click="denomDialogVisible = false" />
          <q-btn type="submit" color="primary" label="Guardar" :loading="saving" />
        </div>
      </q-form>
    </BaseDialog>
  </q-page>
</template>

<script setup lang="ts">
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import { useCashParametersView } from '../composables/useCashParametersView';

const {
  activeTab,
  loading,
  saving,
  movementTypes,
  currencyParams,
  denominations,
  filterCategory,
  filterDenomCurrency,
  categoryOptions,
  denominationTypeOptions,
  accountOptions,
  analysisConceptOptions,
  currencyOptions,
  movDialogVisible,
  editingMovId,
  movFormRef,
  movForm,
  currDialogVisible,
  editingCurrId,
  currFormRef,
  currForm,
  denomDialogVisible,
  editingDenomId,
  denomFormRef,
  denomForm,
  loadAll,
  openCreateMovementDialog,
  openEditMovementDialog,
  saveMovementType,
  confirmDeleteMovementType,
  openCreateCurrencyParamDialog,
  openEditCurrencyParamDialog,
  saveCurrencyParam,
  confirmDeleteCurrencyParam,
  openCreateDenominationDialog,
  openEditDenominationDialog,
  saveDenomination,
  confirmDeleteDenomination,
  categoryLabel,
} = useCashParametersView();

void movFormRef;
void currFormRef;
void denomFormRef;
</script>
