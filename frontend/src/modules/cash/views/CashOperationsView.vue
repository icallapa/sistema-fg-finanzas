<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-col-gutter-md q-mb-md">
      <div class="col-12 col-md-5">
        <div class="text-h5 text-weight-bold">Operaciones de Ventanilla</div>
        <div class="text-caption text-grey-7">
          Ingresos, egresos, compra/venta de divisas y traspasos entre cajas y bóveda
        </div>
      </div>

      <div class="col-12 col-md-7 row items-center justify-end q-col-gutter-sm">
        <div class="col-12 col-sm-6">
          <BaseSelect
            v-model="selectedRegisterId"
            :options="registerOptions"
            emit-value
            map-options
            label="Caja Operativa Activa"
          />
        </div>
        <div v-if="activeRegister" class="col-auto row q-gutter-xs">
          <q-chip color="teal-1" text-color="teal-10" icon="payments" class="text-weight-bold">
            Bs {{ formatMoney(getRegisterBalance(activeRegister, 'BOB')) }}
          </q-chip>
          <q-chip color="blue-1" text-color="blue-10" icon="attach_money" class="text-weight-bold">
            $us {{ formatMoney(getRegisterBalance(activeRegister, 'USD')) }}
          </q-chip>
        </div>
        <div class="col-auto">
          <q-btn outline color="primary" icon="refresh" :loading="loading" @click="loadAll" />
        </div>
      </div>
    </div>

    <q-banner v-if="registerOptions.length === 0" class="bg-orange-1 text-orange-10 q-mb-md" rounded>
      <template #avatar>
        <q-icon name="warning" color="warning" />
      </template>
      No existen cajas en estado <strong>OPEN</strong>. Aperture una caja o bóveda en <em>Mantenimiento de Cajas</em> para registrar operaciones.
    </q-banner>

    <q-card flat bordered>
      <q-tabs
        v-model="activeTab"
        dense
        class="text-grey-8"
        active-color="primary"
        indicator-color="primary"
        align="left"
      >
        <q-tab name="income" icon="south_west" label="Ingresos Varios / Facturación" />
        <q-tab name="expense" icon="north_east" label="Egresos Varios" />
        <q-tab name="fx" icon="currency_exchange" label="Compra / Venta Divisas" />
        <q-tab name="transfers" icon="swap_horiz" label="Traspasos Cajas / Bóveda" />
        <q-tab name="history" icon="receipt_long" label="Autorizaciones T/C y Movimientos Hoy" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="activeTab" animated>
        <!-- TAB 1: INGRESOS VARIOS / FACTURACION -->
        <q-tab-panel name="income">
          <q-form ref="incomeFormRef" class="row q-col-gutter-md" @submit.prevent="submitIncome">
            <div class="col-12 col-md-5">
              <BaseSelect
                v-model="incomeForm.movementTypeId"
                :options="incomeMovementOptions"
                emit-value
                map-options
                label="Por Concepto de *"
                :rules="[(v: string) => !!v || 'Seleccione un concepto']"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseSelect
                v-model="incomeForm.currencyCode"
                :options="currencyOptions"
                emit-value
                map-options
                label="Moneda *"
              />
            </div>
            <div class="col-12 col-md-4 flex items-center">
              <q-toggle
                v-model="incomeForm.requiresInvoice"
                label="Ingreso con Emisión de Factura"
                color="primary"
              />
            </div>

            <div class="col-12 col-md-3">
              <BaseInput
                v-model.number="incomeForm.amount"
                type="number"
                step="0.01"
                label="La suma de *"
                :rules="[(v: number) => v > 0 || 'Debe ser mayor a 0']"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseInput
                v-model.number="incomeForm.confirmAmount"
                type="number"
                step="0.01"
                label="Confirmar Monto *"
                :rules="[
                  (v: number) => v === incomeForm.amount || 'El monto de confirmación no coincide',
                ]"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseInput
                v-model.number="incomeForm.itfAmount"
                type="number"
                step="0.01"
                label="Monto ITF"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseInput
                v-model.number="incomeForm.exchangeRate"
                type="number"
                step="0.0001"
                label="Tipo de Cambio"
                :disable="incomeForm.currencyCode === 'BOB'"
              />
            </div>

            <div class="col-12 col-md-5">
              <BaseInput
                v-model="incomeForm.counterpartyName"
                label="Recibí de *"
                :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseInput v-model="incomeForm.counterpartyDoc" label="CI / Documento" />
            </div>
            <div class="col-12 col-md-4">
              <BaseInput
                v-model="incomeForm.counterpartyNit"
                label="NIT (para Facturación)"
                :rules="[
                  (v: string) => !incomeForm.requiresInvoice || !!v?.trim() || 'NIT requerido',
                ]"
              />
            </div>

            <div class="col-12 col-md-4">
              <BaseInput v-model="incomeForm.referenceDoc" label="Nro. Documento / Referencia" />
            </div>
            <div class="col-12 col-md-8">
              <BaseInput
                v-model="incomeForm.gloss"
                label="Glosa *"
                :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
              />
            </div>

            <div class="col-12 row items-center justify-between">
              <div class="text-subtitle1 text-weight-bold text-primary">
                Total Ingreso: {{ incomeForm.currencyCode }}
                {{ formatMoney(Number(incomeForm.amount || 0) + Number(incomeForm.itfAmount || 0)) }}
              </div>
              <q-btn
                v-can="'cajas:operate'"
                type="submit"
                color="primary"
                icon="save"
                label="Registrar Ingreso"
                :loading="submitting"
                :disable="!selectedRegisterId"
              />
            </div>
          </q-form>
        </q-tab-panel>

        <!-- TAB 2: EGRESOS VARIOS -->
        <q-tab-panel name="expense">
          <q-form ref="expenseFormRef" class="row q-col-gutter-md" @submit.prevent="submitExpense">
            <div class="col-12 col-md-6">
              <BaseSelect
                v-model="expenseForm.movementTypeId"
                :options="expenseMovementOptions"
                emit-value
                map-options
                label="Por Concepto de *"
                :rules="[(v: string) => !!v || 'Seleccione un concepto']"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseSelect
                v-model="expenseForm.currencyCode"
                :options="currencyOptions"
                emit-value
                map-options
                label="Moneda *"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseInput
                v-model.number="expenseForm.exchangeRate"
                type="number"
                step="0.0001"
                label="Tipo de Cambio"
                :disable="expenseForm.currencyCode === 'BOB'"
              />
            </div>

            <div class="col-12 col-md-4">
              <BaseInput
                v-model.number="expenseForm.amount"
                type="number"
                step="0.01"
                label="La suma de *"
                :rules="[(v: number) => v > 0 || 'Debe ser mayor a 0']"
              />
            </div>
            <div class="col-12 col-md-4">
              <BaseInput
                v-model.number="expenseForm.confirmAmount"
                type="number"
                step="0.01"
                label="Confirmar Monto *"
                :rules="[
                  (v: number) => v === expenseForm.amount || 'El monto de confirmación no coincide',
                ]"
              />
            </div>
            <div class="col-12 col-md-4">
              <BaseInput
                v-model.number="expenseForm.itfAmount"
                type="number"
                step="0.01"
                label="Monto ITF"
              />
            </div>

            <div class="col-12 col-md-6">
              <BaseInput
                v-model="expenseForm.counterpartyName"
                label="Entregué a *"
                :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseInput v-model="expenseForm.counterpartyDoc" label="CI / Documento" />
            </div>
            <div class="col-12 col-md-3">
              <BaseInput v-model="expenseForm.referenceDoc" label="Nro. Documento" />
            </div>

            <div class="col-12">
              <BaseInput
                v-model="expenseForm.gloss"
                label="Glosa *"
                :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
              />
            </div>

            <div class="col-12 row items-center justify-between">
              <div class="text-subtitle1 text-weight-bold text-negative">
                Total Egreso: {{ expenseForm.currencyCode }}
                {{ formatMoney(Number(expenseForm.amount || 0) + Number(expenseForm.itfAmount || 0)) }}
              </div>
              <q-btn
                v-can="'cajas:operate'"
                type="submit"
                color="negative"
                icon="save"
                label="Registrar Egreso"
                :loading="submitting"
                :disable="!selectedRegisterId"
              />
            </div>
          </q-form>
        </q-tab-panel>

        <!-- TAB 3: COMPRA / VENTA DE DIVISAS -->
        <q-tab-panel name="fx">
          <q-form ref="fxFormRef" class="row q-col-gutter-md" @submit.prevent="submitFxExchange">
            <div class="col-12">
              <BaseSelect
                v-model="fxForm.fxAuthorizationId"
                :options="approvedFxAuthOptions"
                emit-value
                map-options
                clearable
                label="Autorización T/C Preferencial (Opcional)"
                @update:model-value="onSelectFxAuthorization"
              />
            </div>

            <div class="col-12 col-md-3">
              <BaseSelect
                v-model="fxForm.receivedCurrency"
                :options="currencyOptions"
                emit-value
                map-options
                label="Moneda Recibida *"
                :disable="!!fxForm.fxAuthorizationId"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseInput
                v-model.number="fxForm.receivedAmount"
                type="number"
                step="0.01"
                label="Monto Recibido *"
                :disable="!!fxForm.fxAuthorizationId"
                :rules="[(v: number) => v > 0 || 'Mayor a 0']"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseInput
                v-model.number="fxForm.confirmReceivedAmount"
                type="number"
                step="0.01"
                label="Confirmar Monto *"
                :rules="[
                  (v: number) =>
                    v === fxForm.receivedAmount || 'El monto de confirmación no coincide',
                ]"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseSelect
                v-model="fxForm.deliveredCurrency"
                :options="currencyOptions"
                emit-value
                map-options
                label="Moneda a Entregar *"
                :disable="!!fxForm.fxAuthorizationId"
                :rules="[
                  (v: string) => v !== fxForm.receivedCurrency || 'Debe ser moneda distinta',
                ]"
              />
            </div>

            <div class="col-12 col-md-3">
              <BaseInput
                v-model.number="fxForm.exchangeRate"
                type="number"
                step="0.0001"
                label="T/C Aplicado *"
                :disable="!!fxForm.fxAuthorizationId"
                :rules="[(v: number) => v > 0 || 'Mayor a 0']"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseInput
                v-model.number="fxForm.officialRate"
                type="number"
                step="0.0001"
                label="T/C Oficial Referencia"
                :disable="!!fxForm.fxAuthorizationId"
              />
            </div>
            <div class="col-12 col-md-6 flex items-center">
              <q-banner class="bg-teal-1 text-teal-10 full-width" dense rounded>
                Monto a Entregar al Cliente:
                <strong>{{ fxForm.deliveredCurrency }} {{ formatMoney(fxComputedDelivered) }}</strong>
              </q-banner>
            </div>

            <div class="col-12 col-md-5">
              <BaseInput
                v-model="fxForm.counterpartyName"
                label="Cliente / Recibí de *"
                :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseInput v-model="fxForm.counterpartyDoc" label="CI / Documento" />
            </div>
            <div class="col-12 col-md-4">
              <BaseInput v-model="fxForm.referenceDoc" label="Nro. Documento" />
            </div>
            <div class="col-12">
              <BaseInput
                v-model="fxForm.gloss"
                label="Glosa *"
                :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
              />
            </div>

            <div class="col-12 row justify-end">
              <q-btn
                v-can="'cajas:operate'"
                type="submit"
                color="primary"
                icon="currency_exchange"
                label="Ejecutar Cambio de Divisas"
                :loading="submitting"
                :disable="!selectedRegisterId"
              />
            </div>
          </q-form>
        </q-tab-panel>

        <!-- TAB 4: TRASPASOS ENTRE CAJAS / BOVEDA -->
        <q-tab-panel name="transfers">
          <q-form ref="transferFormRef" class="row q-col-gutter-md q-mb-lg" @submit.prevent="submitTransfer">
            <div class="col-12 col-md-4">
              <BaseSelect
                v-model="transferForm.toRegisterId"
                :options="registerOptions.filter((r) => r.value !== selectedRegisterId)"
                emit-value
                map-options
                label="Caja / Bóveda Destino *"
                :rules="[(v: string) => !!v || 'Seleccione caja destino']"
              />
            </div>
            <div class="col-12 col-md-2">
              <BaseSelect
                v-model="transferForm.currencyCode"
                :options="currencyOptions"
                emit-value
                map-options
                label="Moneda *"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseInput
                v-model.number="transferForm.amount"
                type="number"
                step="0.01"
                label="Importe *"
                :rules="[(v: number) => v > 0 || 'Mayor a 0']"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseInput
                v-model.number="transferForm.confirmAmount"
                type="number"
                step="0.01"
                label="Confirmar Importe *"
                :rules="[
                  (v: number) => v === transferForm.amount || 'El importe no coincide',
                ]"
              />
            </div>
            <div class="col-12 col-md-4">
              <BaseInput v-model="transferForm.referenceDoc" label="Nro. Documento" />
            </div>
            <div class="col-12 col-md-8">
              <BaseInput
                v-model="transferForm.gloss"
                label="Detalle / Glosa *"
                :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
              />
            </div>
            <div class="col-12 row justify-end">
              <q-btn
                v-can="'cajas:operate'"
                type="submit"
                color="primary"
                icon="send"
                label="Enviar Traspaso (Paso 1)"
                :loading="submitting"
                :disable="!selectedRegisterId"
              />
            </div>
          </q-form>

          <div class="text-subtitle1 text-weight-medium q-mb-sm">
            Traspasos Recientes y Pendientes de Aceptación
          </div>
          <q-markup-table flat bordered separator="cell">
            <thead>
              <tr class="bg-grey-2">
                <th class="text-left">Nro.</th>
                <th class="text-left">Origen</th>
                <th class="text-left">Destino</th>
                <th class="text-right">Importe</th>
                <th class="text-left">Glosa</th>
                <th class="text-center">Estado</th>
                <th class="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="transfers.length === 0">
                <td colspan="7" class="text-center text-grey-6 q-pa-md">
                  No existen traspasos registrados.
                </td>
              </tr>
              <tr v-for="trf in transfers" :key="trf.id">
                <td class="text-weight-bold">{{ trf.transferNumber }}</td>
                <td>{{ trf.fromRegister?.code }} - {{ trf.fromRegister?.name }}</td>
                <td>{{ trf.toRegister?.code }} - {{ trf.toRegister?.name }}</td>
                <td class="text-right text-weight-medium">
                  {{ trf.currencyCode }} {{ formatMoney(trf.amount) }}
                </td>
                <td>{{ trf.gloss }}</td>
                <td class="text-center">
                  <q-badge
                    :color="
                      trf.status === 'ACCEPTED'
                        ? 'positive'
                        : trf.status === 'REJECTED'
                          ? 'negative'
                          : 'warning'
                    "
                  >
                    {{ trf.status }}
                  </q-badge>
                </td>
                <td class="text-center">
                  <template v-if="trf.status === 'PENDING'">
                    <q-btn
                      v-can="'cajas:operate'"
                      flat
                      round
                      dense
                      color="positive"
                      icon="check_circle"
                      @click="acceptTransfer(trf)"
                    >
                      <q-tooltip>Aceptar Recepción (Paso 2)</q-tooltip>
                    </q-btn>
                    <q-btn
                      v-can="'cajas:operate'"
                      flat
                      round
                      dense
                      color="negative"
                      icon="cancel"
                      @click="rejectTransfer(trf)"
                    >
                      <q-tooltip>Rechazar y Devolver</q-tooltip>
                    </q-btn>
                  </template>
                  <span v-else class="text-grey-5">—</span>
                </td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>

        <!-- TAB 5: AUTORIZACIONES T/C Y MOVIMIENTOS DEL DIA -->
        <q-tab-panel name="history">
          <div class="row items-center justify-between q-mb-sm">
            <div class="text-subtitle1 text-weight-medium">
              Transacciones de Hoy ({{ transactions.length }})
            </div>
            <q-btn
              v-can="'cajas:authorize'"
              color="primary"
              icon="verified_user"
              label="Autorizar T/C Preferencial"
              @click="fxAuthDialogVisible = true"
            />
          </div>

          <q-markup-table flat bordered separator="cell">
            <thead>
              <tr class="bg-grey-2">
                <th class="text-left">Nro. Trans.</th>
                <th class="text-left">Caja</th>
                <th class="text-left">Operación</th>
                <th class="text-left">Contraparte</th>
                <th class="text-right">Total</th>
                <th class="text-left">Glosa</th>
                <th class="text-center">Estado</th>
                <th class="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="transactions.length === 0">
                <td colspan="8" class="text-center text-grey-6 q-pa-md">
                  No existen transacciones registradas hoy.
                </td>
              </tr>
              <tr v-for="tx in transactions" :key="tx.id">
                <td class="text-weight-bold">{{ tx.transactionNumber }}</td>
                <td>{{ tx.cashRegister?.code }}</td>
                <td>{{ operationLabel(tx.operationType) }}</td>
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
                <td class="text-center">
                  <q-btn
                    v-if="
                      tx.status === 'POSTED' &&
                      !tx.postedVoucherId &&
                      tx.operationType !== 'TRANSFER_IN' &&
                      tx.operationType !== 'TRANSFER_OUT'
                    "
                    v-can="'cajas:authorize'"
                    flat
                    round
                    dense
                    color="negative"
                    icon="undo"
                    @click="confirmReverseTransaction(tx)"
                  >
                    <q-tooltip>Revertir Transacción</q-tooltip>
                  </q-btn>
                </td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>

    <!-- DIALOG: AUTORIZACION T/C PREFERENCIAL -->
    <BaseDialog
      v-model="fxAuthDialogVisible"
      title="Autorización de Tipo de Cambio Preferencial"
      max-width="580px"
    >
      <q-form ref="fxAuthFormRef" class="row q-col-gutter-md" @submit.prevent="saveFxAuthorization">
        <div class="col-12 col-md-8">
          <BaseInput
            v-model="fxAuthForm.clientName"
            label="Nombre del Cliente *"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-md-4">
          <BaseInput v-model="fxAuthForm.clientDoc" label="CI / Doc." />
        </div>
        <div class="col-12 col-md-4">
          <BaseSelect
            v-model="fxAuthForm.receivedCurrency"
            :options="currencyOptions"
            emit-value
            map-options
            label="Moneda Recibida *"
          />
        </div>
        <div class="col-12 col-md-4">
          <BaseInput
            v-model.number="fxAuthForm.receivedAmount"
            type="number"
            step="0.01"
            label="Monto Recibido *"
            :rules="[(v: number) => v > 0 || 'Mayor a 0']"
          />
        </div>
        <div class="col-12 col-md-4">
          <BaseSelect
            v-model="fxAuthForm.deliveredCurrency"
            :options="currencyOptions"
            emit-value
            map-options
            label="Moneda Entregar *"
          />
        </div>
        <div class="col-12 col-md-6">
          <BaseInput
            v-model.number="fxAuthForm.preferredRate"
            type="number"
            step="0.0001"
            label="T/C Preferencial *"
            :rules="[(v: number) => v > 0 || 'Mayor a 0']"
          />
        </div>
        <div class="col-12 col-md-6">
          <BaseInput
            v-model.number="fxAuthForm.officialRate"
            type="number"
            step="0.0001"
            label="T/C Oficial *"
            :rules="[(v: number) => v > 0 || 'Mayor a 0']"
          />
        </div>
        <div class="col-12">
          <BaseInput v-model="fxAuthForm.concept" label="Concepto / Justificación" />
        </div>
        <div class="col-12 row justify-end q-gutter-sm">
          <q-btn flat label="Cancelar" @click="fxAuthDialogVisible = false" />
          <q-btn type="submit" color="primary" label="Emitir Autorización" :loading="submitting" />
        </div>
      </q-form>
    </BaseDialog>
  </q-page>
</template>

<script setup lang="ts">
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import { useCashOperationsView } from '../composables/useCashOperationsView';

const {
  activeTab,
  loading,
  submitting,
  selectedRegisterId,
  activeRegister,
  registerOptions,
  incomeMovementOptions,
  expenseMovementOptions,
  approvedFxAuthOptions,
  currencyOptions,
  transfers,
  transactions,
  incomeFormRef,
  incomeForm,
  expenseFormRef,
  expenseForm,
  fxFormRef,
  fxForm,
  fxComputedDelivered,
  transferFormRef,
  transferForm,
  fxAuthDialogVisible,
  fxAuthFormRef,
  fxAuthForm,
  loadAll,
  onSelectFxAuthorization,
  submitIncome,
  submitExpense,
  submitFxExchange,
  submitTransfer,
  acceptTransfer,
  rejectTransfer,
  saveFxAuthorization,
  confirmReverseTransaction,
  getRegisterBalance,
  formatMoney,
  operationLabel,
} = useCashOperationsView();

void incomeFormRef;
void expenseFormRef;
void fxFormRef;
void transferFormRef;
void fxAuthFormRef;
</script>
