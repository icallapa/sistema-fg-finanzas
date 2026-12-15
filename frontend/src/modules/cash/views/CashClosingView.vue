<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold">Cierre Diario y Posteo Contable de Cajas</div>
        <div class="text-caption text-grey-7">
          Cierre operativo del módulo por agencia, habilitación supervisada y pase automático a Contabilidad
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
        <q-tab name="closure" icon="lock_clock" label="Cierre Diario y Habilitación" />
        <q-tab name="posting" icon="sync_alt" label="Posteo Contable a Contabilidad" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="activeTab" animated>
        <!-- TAB 1: CIERRE DIARIO Y HABILITACION -->
        <q-tab-panel name="closure">
          <div class="row q-col-gutter-md items-center q-mb-lg">
            <div class="col-12 col-md-3">
              <BaseInput v-model="closureForm.businessDate" type="date" label="Fecha Operativa *" />
            </div>
            <div class="col-12 col-md-4">
              <BaseSelect
                v-model="closureForm.branchId"
                :options="branchOptions"
                emit-value
                map-options
                label="Agencia *"
              />
            </div>
            <div class="col-12 col-md-5 row q-gutter-sm justify-end">
              <q-btn
                v-can="'cajas:close_day'"
                color="negative"
                icon="lock"
                label="Ejecutar Cierre Diario"
                :loading="submitting"
                @click="executeCloseDay"
              />
              <q-btn
                v-can="'cajas:close_day'"
                outline
                color="warning"
                icon="lock_open"
                label="Habilitar / Reabrir"
                :loading="submitting"
                @click="executeReopenDay"
              />
            </div>
          </div>

          <div class="row items-center justify-between q-mb-sm">
            <div class="text-subtitle1 text-weight-medium">Historial de Cierres Diarios</div>
            <q-btn outline color="primary" icon="refresh" size="sm" :loading="loading" @click="loadClosures" />
          </div>

          <q-markup-table flat bordered separator="cell">
            <thead>
              <tr class="bg-grey-2">
                <th class="text-center">Fecha</th>
                <th class="text-left">Agencia</th>
                <th class="text-center">Estado</th>
                <th class="text-center">Posteo Contable</th>
                <th class="text-left">Motivo Reapertura</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="closures.length === 0">
                <td colspan="5" class="text-center text-grey-6 q-pa-md">
                  No existen cierres diarios registrados.
                </td>
              </tr>
              <tr v-for="c in closures" :key="c.id">
                <td class="text-center text-weight-bold">{{ c.businessDate }}</td>
                <td>{{ c.branch ? `${c.branch.code} - ${c.branch.name}` : c.branchId }}</td>
                <td class="text-center">
                  <q-badge
                    :color="
                      c.status === 'CLOSED'
                        ? 'positive'
                        : c.status === 'REOPENED'
                          ? 'warning'
                          : 'grey'
                    "
                  >
                    {{ c.status }}
                  </q-badge>
                </td>
                <td class="text-center">
                  <q-badge :color="c.postedVoucherId ? 'primary' : 'grey-5'">
                    {{ c.postedVoucherId ? 'POSTEADO' : 'PENDIENTE' }}
                  </q-badge>
                </td>
                <td>{{ c.reopenReason || '—' }}</td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>

        <!-- TAB 2: POSTEO CONTABLE -->
        <q-tab-panel name="posting">
          <q-banner class="bg-blue-1 text-blue-10 q-mb-md" rounded>
            <template #avatar>
              <q-icon name="info" color="primary" />
            </template>
            Agrupa todas las transacciones de caja contabilizadas y pendientes de pase (`posted_voucher_id IS NULL`) dentro del rango de fechas y genera automáticamente el asiento contable cuadrado en el módulo de <strong>Contabilidad</strong>, evitando cualquier duplicidad.
          </q-banner>

          <q-form ref="postingFormRef" class="row q-col-gutter-md" @submit.prevent="executeAccountingPosting">
            <div class="col-12 col-md-3">
              <BaseInput
                v-model="postingForm.dateFrom"
                type="date"
                label="Fecha Inicial *"
                :rules="[(v: string) => !!v || 'Obligatorio']"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseInput
                v-model="postingForm.dateTo"
                type="date"
                label="Fecha Final *"
                :rules="[(v: string) => !!v || 'Obligatorio']"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseSelect
                v-model="postingForm.voucherTypeId"
                :options="voucherTypeOptions"
                emit-value
                map-options
                label="Tipo Comprobante *"
                :rules="[(v: string) => !!v || 'Obligatorio']"
              />
            </div>
            <div class="col-12 col-md-3">
              <BaseInput
                v-model.number="postingForm.exchangeRate"
                type="number"
                step="0.0001"
                label="T/C Referencia *"
                :rules="[(v: number) => v > 0 || 'Mayor a 0']"
              />
            </div>
            <div class="col-12 col-md-4">
              <BaseSelect
                v-model="postingForm.branchId"
                :options="branchOptions"
                emit-value
                map-options
                clearable
                label="Agencia (Opcional - Todas si vacío)"
              />
            </div>
            <div class="col-12 col-md-8">
              <BaseInput
                v-model="postingForm.gloss"
                label="Glosa del Comprobante (Opcional)"
                placeholder="Posteo contable diario del módulo de Cajas"
              />
            </div>
            <div class="col-12 row justify-end">
              <q-btn
                v-can="'cajas:close_day'"
                type="submit"
                color="primary"
                icon="sync_alt"
                label="Procesar Posteo Contable"
                :loading="submitting"
              />
            </div>
          </q-form>

          <q-card v-if="postingResult" flat bordered class="q-mt-lg bg-green-1">
            <q-card-section>
              <div class="text-subtitle1 text-weight-bold text-positive">
                Posteo Contable Ejecutado Exitosamente
              </div>
              <div class="row q-col-gutter-md q-mt-xs">
                <div class="col-12 col-md-4">
                  <div class="text-caption text-grey-7">Comprobante Generado</div>
                  <div class="text-subtitle1 text-weight-bold">
                    {{ postingResult.voucher.voucherNumber }}
                  </div>
                </div>
                <div class="col-12 col-md-4">
                  <div class="text-caption text-grey-7">Transacciones Posteadas</div>
                  <div class="text-subtitle1 text-weight-bold">
                    {{ postingResult.transactionsPostedCount }}
                  </div>
                </div>
                <div class="col-12 col-md-4">
                  <div class="text-caption text-grey-7">Total Asiento (BOB)</div>
                  <div class="text-subtitle1 text-weight-bold">
                    Bs {{ formatMoney(postingResult.totalDebitBob) }}
                  </div>
                </div>
              </div>
            </q-card-section>
          </q-card>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import { useCashClosingView } from '../composables/useCashClosingView';

const {
  activeTab,
  loading,
  submitting,
  branchOptions,
  voucherTypeOptions,
  closures,
  closureForm,
  postingFormRef,
  postingForm,
  postingResult,
  loadClosures,
  executeCloseDay,
  executeReopenDay,
  executeAccountingPosting,
  formatMoney,
} = useCashClosingView();

void postingFormRef;
</script>
