<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold">Procesos Especiales y Cierres Contables</div>
        <div class="text-caption text-grey-7">
          Configuración de rangos de revalúo/AITB/UFV, ejecución de ajustes automáticos y cierre de gestión anual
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
        <q-tab name="ranges" icon="tune" label="Rangos de Revalúo" />
        <q-tab name="revaluation" icon="currency_exchange" label="Ejecutar Revalúo / AITB" />
        <q-tab name="closing" icon="lock_clock" label="Cierre de Gestión Anual" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="activeTab" animated>
        <!-- TAB 1: RANGOS DE REVALUO -->
        <q-tab-panel name="ranges">
          <div class="row items-center justify-between q-mb-md">
            <div class="text-subtitle1 text-weight-medium">
              Rangos de Cuentas Revaluables (USD / UFV / AITB)
            </div>
            <div class="row q-gutter-sm">
              <q-btn
                outline
                color="primary"
                icon="refresh"
                label="Actualizar"
                :loading="loadingRanges"
                @click="loadRanges"
              />
              <q-btn
                v-can="'contabilidad:run_processes'"
                color="primary"
                icon="add"
                label="Nuevo Rango"
                @click="openCreateRangeDialog"
              />
            </div>
          </div>

          <q-markup-table flat bordered separator="cell">
            <thead>
              <tr class="bg-grey-2">
                <th class="text-left">Código</th>
                <th class="text-left">Descripción</th>
                <th class="text-center">Tipo</th>
                <th class="text-center">Desde Cuenta</th>
                <th class="text-center">Hasta Cuenta</th>
                <th class="text-left">Cuenta Contrapartida</th>
                <th class="text-center">Estado</th>
                <th class="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loadingRanges">
                <td colspan="8" class="text-center q-pa-md">
                  <q-spinner color="primary" size="24px" />
                </td>
              </tr>
              <tr v-else-if="ranges.length === 0">
                <td colspan="8" class="text-center text-grey-6 q-pa-md">
                  No existen rangos de revalúo configurados.
                </td>
              </tr>
              <tr v-for="range in ranges" :key="range.id">
                <td class="text-weight-medium">{{ range.code }}</td>
                <td>{{ range.description }}</td>
                <td class="text-center">
                  <q-badge color="primary" outline>{{ range.revaluationType }}</q-badge>
                </td>
                <td class="text-center text-mono">{{ range.accountCodeFrom }}</td>
                <td class="text-center text-mono">{{ range.accountCodeTo }}</td>
                <td>
                  {{
                    range.counterpartAccount
                      ? `${range.counterpartAccount.code} - ${range.counterpartAccount.name}`
                      : range.counterpartAccountId
                  }}
                </td>
                <td class="text-center">
                  <q-badge :color="range.isActive ? 'positive' : 'grey'">
                    {{ range.isActive ? 'Activo' : 'Inactivo' }}
                  </q-badge>
                </td>
                <td class="text-center">
                  <q-btn
                    v-can="'contabilidad:run_processes'"
                    flat
                    round
                    dense
                    color="primary"
                    icon="edit"
                    @click="openEditRangeDialog(range)"
                  >
                    <q-tooltip>Editar</q-tooltip>
                  </q-btn>
                  <q-btn
                    v-can="'contabilidad:run_processes'"
                    flat
                    round
                    dense
                    color="negative"
                    icon="delete"
                    @click="confirmDeleteRange(range)"
                  >
                    <q-tooltip>Eliminar</q-tooltip>
                  </q-btn>
                </td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>

        <!-- TAB 2: EJECUTAR REVALUO -->
        <q-tab-panel name="revaluation">
          <q-banner class="bg-blue-1 text-blue-10 q-mb-md" rounded>
            <template #avatar>
              <q-icon name="info" color="primary" />
            </template>
            Calcula la diferencia de valuación entre el saldo contable en BOB y el saldo en USD multiplicado por el nuevo Tipo de Cambio para todas las cuentas de movimiento marcadas como revaluables dentro de los rangos activos, generando y contabilizando automáticamente el asiento de ajuste.
          </q-banner>

          <q-form ref="revaluationFormRef" class="row q-col-gutter-md" @submit.prevent="executeRevaluation">
            <div class="col-12 col-md-3">
              <BaseInput
                v-model="revaluationForm.revaluationDate"
                type="date"
                label="Fecha de Revalúo *"
                :rules="[(v: string) => !!v || 'Obligatorio']"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseSelect
                v-model="revaluationForm.voucherTypeId"
                :options="voucherTypeOptions"
                emit-value
                map-options
                label="Tipo de Comprobante *"
                :rules="[(v: string) => !!v || 'Obligatorio']"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseInput
                v-model.number="revaluationForm.newExchangeRate"
                type="number"
                step="0.0001"
                label="Nuevo T/C o Índice UFV *"
                :rules="[(v: number) => v > 0 || 'Debe ser mayor a 0']"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseSelect
                v-model="revaluationForm.revaluationType"
                :options="revaluationTypeOptions"
                emit-value
                map-options
                clearable
                label="Filtrar por Tipo (Opcional)"
              />
            </div>
            <div class="col-12 col-md-4">
              <BaseSelect
                v-model="revaluationForm.branchId"
                :options="branchOptions"
                emit-value
                map-options
                clearable
                label="Agencia (Opcional - Consolidado si vacío)"
              />
            </div>
            <div class="col-12 col-md-8">
              <BaseInput
                v-model="revaluationForm.gloss"
                label="Glosa del Comprobante (Opcional)"
                placeholder="Ej. Revalúo mensual por diferencia de cambio al cierre de mes"
              />
            </div>
            <div class="col-12 row justify-end">
              <q-btn
                v-can="'contabilidad:run_processes'"
                type="submit"
                color="primary"
                icon="play_arrow"
                label="Ejecutar Revalúo y Contabilizar"
                :loading="runningRevaluation"
              />
            </div>
          </q-form>

          <q-card v-if="revaluationResult" flat bordered class="q-mt-lg bg-green-1">
            <q-card-section>
              <div class="text-subtitle1 text-weight-bold text-positive">
                Revalúo Ejecutado y Contabilizado Exitosamente
              </div>
              <div class="row q-col-gutter-md q-mt-xs">
                <div class="col-12 col-md-4">
                  <div class="text-caption text-grey-7">Comprobante Generado</div>
                  <div class="text-subtitle1 text-weight-bold">
                    {{ revaluationResult.voucher.voucherNumber }}
                  </div>
                </div>
                <div class="col-12 col-md-4">
                  <div class="text-caption text-grey-7">Cuentas Ajustadas</div>
                  <div class="text-subtitle1 text-weight-bold">
                    {{ revaluationResult.adjustedAccountsCount }}
                  </div>
                </div>
                <div class="col-12 col-md-4">
                  <div class="text-caption text-grey-7">Ajuste Total (BOB)</div>
                  <div class="text-subtitle1 text-weight-bold">
                    Bs {{ formatMoney(revaluationResult.totalAdjustmentBob) }}
                  </div>
                </div>
              </div>
            </q-card-section>
          </q-card>
        </q-tab-panel>

        <!-- TAB 3: CIERRE DE GESTION ANUAL -->
        <q-tab-panel name="closing">
          <q-banner class="bg-orange-1 text-orange-10 q-mb-md" rounded>
            <template #avatar>
              <q-icon name="warning" color="warning" />
            </template>
            El Cierre de Gestión Anual salda todas las cuentas de Ingresos (Grupo 5) y Gastos (Grupo 4) de la gestión seleccionada, calcula la Reserva Legal si existe utilidad, traslada el resultado neto al Patrimonio, genera el comprobante de cierre y bloquea los 12 períodos mensuales.
          </q-banner>

          <q-form ref="closingFormRef" class="row q-col-gutter-md" @submit.prevent="executeFiscalYearClosing">
            <div class="col-12 col-md-4">
              <BaseSelect
                v-model="closingForm.fiscalYearId"
                :options="fiscalYearOptions"
                emit-value
                map-options
                label="Gestión Contable Abierta *"
                :rules="[(v: string) => !!v || 'Seleccione una gestión abierta']"
                @update:model-value="onSelectClosingFiscalYear"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseSelect
                v-model="closingForm.voucherTypeId"
                :options="voucherTypeOptions"
                emit-value
                map-options
                label="Tipo de Comprobante (CIE) *"
                :rules="[(v: string) => !!v || 'Obligatorio']"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseInput
                v-model="closingForm.closingDate"
                type="date"
                label="Fecha de Cierre *"
                :rules="[(v: string) => !!v || 'Obligatorio']"
              />
            </div>
            <div class="col-12 col-md-2">
              <BaseInput
                v-model.number="closingForm.exchangeRate"
                type="number"
                step="0.0001"
                label="T/C Cierre *"
                :rules="[(v: number) => v > 0 || 'Mayor a 0']"
              />
            </div>

            <div class="col-12 col-md-2">
              <BaseInput
                v-model.number="closingForm.legalReservePercent"
                type="number"
                step="0.01"
                label="% Reserva Legal"
                :rules="[(v: number) => (v >= 0 && v <= 100) || 'Entre 0 y 100']"
              />
            </div>
            <div class="col-12 col-md-5">
              <BaseSelect
                v-model="closingForm.legalReserveAccountId"
                :options="accountOptions"
                emit-value
                map-options
                clearable
                label="Cuenta de Reserva Legal"
                :rules="[
                  (v: string | null) =>
                    closingForm.legalReservePercent <= 0 || !!v || 'Obligatoria si % > 0',
                ]"
              />
            </div>
            <div class="col-12 col-md-5">
              <BaseSelect
                v-model="closingForm.profitAccountId"
                :options="accountOptions"
                emit-value
                map-options
                label="Cuenta de Utilidad / Resultados Acumulados *"
                :rules="[(v: string) => !!v || 'Obligatorio']"
              />
            </div>

            <div class="col-12 col-md-5">
              <BaseSelect
                v-model="closingForm.lossAccountId"
                :options="accountOptions"
                emit-value
                map-options
                label="Cuenta de Pérdida de la Gestión *"
                :rules="[(v: string) => !!v || 'Obligatorio']"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseSelect
                v-model="closingForm.branchId"
                :options="branchOptions"
                emit-value
                map-options
                clearable
                label="Agencia (Opcional)"
              />
            </div>
            <div class="col-12 col-md-4">
              <BaseInput
                v-model="closingForm.gloss"
                label="Glosa de Cierre (Opcional)"
                placeholder="Ej. Cierre de gestión anual y traslado de resultados"
              />
            </div>

            <div class="col-12 row justify-end">
              <q-btn
                v-can="'contabilidad:run_processes'"
                type="submit"
                color="negative"
                icon="lock"
                label="Ejecutar Cierre de Gestión Anual"
                :loading="runningClosing"
                :disable="fiscalYearOptions.length === 0"
              />
            </div>
          </q-form>

          <q-card v-if="closingResult" flat bordered class="q-mt-lg bg-green-1">
            <q-card-section>
              <div class="text-subtitle1 text-weight-bold text-positive">
                Cierre de Gestión "{{ closingResult.fiscalYearName }}" Completado
              </div>
              <div class="row q-col-gutter-md q-mt-xs">
                <div class="col-12 col-md-3">
                  <div class="text-caption text-grey-7">Comprobante de Cierre</div>
                  <div class="text-subtitle1 text-weight-bold">
                    {{ closingResult.voucher.voucherNumber }}
                  </div>
                </div>
                <div class="col-12 col-md-3">
                  <div class="text-caption text-grey-7">Total Ingresos (BOB)</div>
                  <div class="text-subtitle1 text-weight-bold">
                    Bs {{ formatMoney(closingResult.totalIncomeBob) }}
                  </div>
                </div>
                <div class="col-12 col-md-3">
                  <div class="text-caption text-grey-7">Total Gastos (BOB)</div>
                  <div class="text-subtitle1 text-weight-bold">
                    Bs {{ formatMoney(closingResult.totalExpenseBob) }}
                  </div>
                </div>
                <div class="col-12 col-md-3">
                  <div class="text-caption text-grey-7">Resultado Neto (BOB)</div>
                  <div
                    class="text-subtitle1 text-weight-bold"
                    :class="closingResult.netResultBob >= 0 ? 'text-positive' : 'text-negative'"
                  >
                    Bs {{ formatMoney(closingResult.netResultBob) }}
                  </div>
                </div>
                <div class="col-12 col-md-3">
                  <div class="text-caption text-grey-7">Reserva Legal (BOB)</div>
                  <div class="text-subtitle2 text-weight-bold">
                    Bs {{ formatMoney(closingResult.legalReserveBob) }}
                  </div>
                </div>
                <div class="col-12 col-md-3">
                  <div class="text-caption text-grey-7">Períodos Cerrados</div>
                  <div class="text-subtitle2 text-weight-bold">
                    {{ closingResult.closedPeriodsCount }}
                  </div>
                </div>
              </div>
            </q-card-section>
          </q-card>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>

    <!-- DIALOG CREAR/EDITAR RANGO DE REVALUO -->
    <BaseDialog
      v-model="rangeDialogVisible"
      :title="editingRangeId ? 'Editar Rango de Revalúo' : 'Nuevo Rango de Revalúo'"
      max-width="640px"
    >
      <q-form ref="rangeFormRef" class="row q-col-gutter-md" @submit.prevent="saveRange">
        <div class="col-12 col-md-4">
          <BaseInput
            v-model="rangeForm.code"
            label="Código *"
            placeholder="REV-USD-01"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-md-8">
          <BaseInput
            v-model="rangeForm.description"
            label="Descripción *"
            placeholder="Disponibilidades y Cartera ME"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-md-4">
          <BaseInput
            v-model="rangeForm.accountCodeFrom"
            label="Cuenta Desde *"
            placeholder="1110101"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-md-4">
          <BaseInput
            v-model="rangeForm.accountCodeTo"
            label="Cuenta Hasta *"
            placeholder="1399999"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-md-4">
          <BaseSelect
            v-model="rangeForm.revaluationType"
            :options="revaluationTypeOptions"
            emit-value
            map-options
            label="Tipo Revalúo *"
            :rules="[(v: string) => !!v || 'Obligatorio']"
          />
        </div>
        <div class="col-12">
          <BaseSelect
            v-model="rangeForm.counterpartAccountId"
            :options="accountOptions"
            emit-value
            map-options
            label="Cuenta Contrapartida (Diferencia de Cambio / AITB) *"
            :rules="[(v: string) => !!v || 'Obligatorio']"
          />
        </div>
        <div class="col-12">
          <q-toggle v-model="rangeForm.isActive" label="Rango activo" color="primary" />
        </div>
        <div class="col-12 row justify-end q-gutter-sm q-mt-sm">
          <q-btn flat label="Cancelar" @click="rangeDialogVisible = false" />
          <q-btn type="submit" color="primary" label="Guardar" :loading="savingRange" />
        </div>
      </q-form>
    </BaseDialog>
  </q-page>
</template>

<script setup lang="ts">
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import { useProcessesView } from '../composables/useProcessesView';

const {
  activeTab,
  loadingRanges,
  savingRange,
  runningRevaluation,
  runningClosing,
  ranges,
  accountOptions,
  voucherTypeOptions,
  branchOptions,
  fiscalYearOptions,
  revaluationTypeOptions,
  rangeDialogVisible,
  editingRangeId,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  rangeFormRef,
  rangeForm,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  revaluationFormRef,
  revaluationForm,
  revaluationResult,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  closingFormRef,
  closingForm,
  closingResult,
  loadRanges,
  openCreateRangeDialog,
  openEditRangeDialog,
  saveRange,
  confirmDeleteRange,
  executeRevaluation,
  onSelectClosingFiscalYear,
  executeFiscalYearClosing,
  formatMoney,
} = useProcessesView();

// Template refs bound via ref="..."
void rangeFormRef;
void revaluationFormRef;
void closingFormRef;
</script>
