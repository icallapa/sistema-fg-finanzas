<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold">Mantenimiento de Cajas, Bóvedas y Límites</div>
        <div class="text-caption text-grey-7">
          Administración de ventanillas y bóvedas por agencia, apertura operativa y límites por usuario/moneda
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
        <q-tab name="registers" icon="storefront" label="Cajas y Bóvedas" />
        <q-tab name="limits" icon="admin_panel_settings" label="Límites por Usuario y Moneda" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="activeTab" animated>
        <!-- TAB 1: CAJAS Y BOVEDAS -->
        <q-tab-panel name="registers">
          <div class="row items-center justify-between q-col-gutter-md q-mb-md">
            <div class="col-12 col-md-4">
              <BaseSelect
                v-model="filterBranchId"
                :options="branchOptions"
                emit-value
                map-options
                clearable
                label="Filtrar por Agencia"
                @update:model-value="loadAll"
              />
            </div>
            <div class="col-auto">
              <q-btn
                v-can="'cajas:manage_registers'"
                color="primary"
                icon="add"
                label="Nueva Caja / Bóveda"
                @click="openCreateRegisterDialog"
              />
            </div>
          </div>

          <q-markup-table flat bordered separator="cell">
            <thead>
              <tr class="bg-grey-2">
                <th class="text-left">Código</th>
                <th class="text-left">Descripción</th>
                <th class="text-center">Tipo</th>
                <th class="text-left">Agencia</th>
                <th class="text-left">Cajero Asignado</th>
                <th class="text-right">Saldo BOB</th>
                <th class="text-right">Saldo USD</th>
                <th class="text-center">Estado</th>
                <th class="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="registers.length === 0">
                <td colspan="9" class="text-center text-grey-6 q-pa-md">
                  No existen cajas o bóvedas registradas.
                </td>
              </tr>
              <tr v-for="reg in registers" :key="reg.id">
                <td class="text-weight-bold">{{ reg.code }}</td>
                <td>{{ reg.name }}</td>
                <td class="text-center">
                  <q-badge :color="reg.registerType === 'VAULT' ? 'deep-purple' : 'primary'" outline>
                    {{ reg.registerType === 'VAULT' ? 'Bóveda' : 'Ventanilla' }}
                  </q-badge>
                </td>
                <td>{{ reg.branch ? `${reg.branch.code} - ${reg.branch.name}` : reg.branchId }}</td>
                <td>
                  {{
                    reg.assignedUser
                      ? `${reg.assignedUser.firstName} ${reg.assignedUser.lastName}`
                      : 'Sin asignar'
                  }}
                </td>
                <td class="text-right text-weight-medium">
                  Bs {{ formatMoney(getBalance(reg, 'BOB')) }}
                </td>
                <td class="text-right text-weight-medium">
                  $us {{ formatMoney(getBalance(reg, 'USD')) }}
                </td>
                <td class="text-center">
                  <q-badge :color="statusColor(reg.status)">{{ reg.status }}</q-badge>
                </td>
                <td class="text-center">
                  <q-btn
                    v-if="reg.status !== 'OPEN'"
                    v-can="'cajas:manage_registers'"
                    flat
                    round
                    dense
                    color="positive"
                    icon="lock_open"
                    @click="changeRegisterStatus(reg, 'OPEN')"
                  >
                    <q-tooltip>Aperturar Caja</q-tooltip>
                  </q-btn>
                  <q-btn
                    v-if="reg.status === 'OPEN'"
                    v-can="'cajas:manage_registers'"
                    flat
                    round
                    dense
                    color="warning"
                    icon="lock"
                    @click="changeRegisterStatus(reg, 'CLOSED')"
                  >
                    <q-tooltip>Cerrar Caja</q-tooltip>
                  </q-btn>
                  <q-btn
                    v-can="'cajas:manage_registers'"
                    flat
                    round
                    dense
                    color="primary"
                    icon="edit"
                    @click="openEditRegisterDialog(reg)"
                  >
                    <q-tooltip>Editar</q-tooltip>
                  </q-btn>
                  <q-btn
                    v-can="'cajas:manage_registers'"
                    flat
                    round
                    dense
                    color="negative"
                    icon="delete"
                    @click="confirmDeleteRegister(reg)"
                  >
                    <q-tooltip>Eliminar</q-tooltip>
                  </q-btn>
                </td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>

        <!-- TAB 2: LIMITES POR USUARIO Y MONEDA -->
        <q-tab-panel name="limits">
          <div class="row items-center justify-between q-mb-md">
            <div class="text-subtitle1 text-weight-medium">
              Asignación de Montos Mínimo y Máximo por Usuario y Moneda
            </div>
            <q-btn
              v-can="'cajas:manage_registers'"
              color="primary"
              icon="add"
              label="Asignar Límite"
              @click="openCreateLimitDialog"
            />
          </div>

          <q-markup-table flat bordered separator="cell">
            <thead>
              <tr class="bg-grey-2">
                <th class="text-left">Usuario / Cajero</th>
                <th class="text-center">Moneda</th>
                <th class="text-right">Monto Mínimo</th>
                <th class="text-right">Monto Máximo</th>
                <th class="text-center">Estado</th>
                <th class="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="userLimits.length === 0">
                <td colspan="6" class="text-center text-grey-6 q-pa-md">
                  No existen límites configurados por usuario y moneda.
                </td>
              </tr>
              <tr v-for="lim in userLimits" :key="lim.id">
                <td>
                  {{
                    lim.user
                      ? `${lim.user.firstName} ${lim.user.lastName} (${lim.user.email})`
                      : lim.userId
                  }}
                </td>
                <td class="text-center text-weight-bold">{{ lim.currencyCode }}</td>
                <td class="text-right">{{ formatMoney(lim.minAmount) }}</td>
                <td class="text-right text-weight-medium">{{ formatMoney(lim.maxAmount) }}</td>
                <td class="text-center">
                  <q-badge :color="lim.isActive ? 'positive' : 'grey'">
                    {{ lim.isActive ? 'Activo' : 'Inactivo' }}
                  </q-badge>
                </td>
                <td class="text-center">
                  <q-btn
                    v-can="'cajas:manage_registers'"
                    flat
                    round
                    dense
                    color="primary"
                    icon="edit"
                    @click="openEditLimitDialog(lim)"
                  />
                  <q-btn
                    v-can="'cajas:manage_registers'"
                    flat
                    round
                    dense
                    color="negative"
                    icon="delete"
                    @click="confirmDeleteUserLimit(lim)"
                  />
                </td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>

    <!-- DIALOG: CAJA / BOVEDA -->
    <BaseDialog
      v-model="regDialogVisible"
      :title="editingRegId ? 'Editar Caja / Bóveda' : 'Nueva Caja / Bóveda'"
      max-width="640px"
    >
      <q-form ref="regFormRef" class="row q-col-gutter-md" @submit.prevent="saveRegister">
        <div class="col-12 col-md-4">
          <BaseInput
            v-model="regForm.code"
            label="Código *"
            placeholder="CAJ-001"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-md-8">
          <BaseInput
            v-model="regForm.name"
            label="Descripción *"
            placeholder="Ventanilla 1 - Oficina Central"
            :rules="[(v: string) => !!v?.trim() || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-md-6">
          <BaseSelect
            v-model="regForm.registerType"
            :options="registerTypeOptions"
            emit-value
            map-options
            label="Tipo *"
          />
        </div>
        <div class="col-12 col-md-6">
          <BaseSelect
            v-model="regForm.branchId"
            :options="branchOptions"
            emit-value
            map-options
            label="Agencia *"
            :rules="[(v: string) => !!v || 'Obligatorio']"
          />
        </div>
        <div class="col-12">
          <BaseSelect
            v-model="regForm.assignedUserId"
            :options="userOptions"
            emit-value
            map-options
            clearable
            label="Cajero Asignado (Opcional)"
          />
        </div>
        <div class="col-12 col-md-6">
          <BaseInput
            v-model.number="regForm.minLimitBob"
            type="number"
            step="0.01"
            label="Límite Inferior BOB"
          />
        </div>
        <div class="col-12 col-md-6">
          <BaseInput
            v-model.number="regForm.maxLimitBob"
            type="number"
            step="0.01"
            label="Límite Superior BOB"
          />
        </div>
        <div class="col-12 col-md-6">
          <BaseInput
            v-model.number="regForm.minLimitUsd"
            type="number"
            step="0.01"
            label="Límite Inferior USD"
          />
        </div>
        <div class="col-12 col-md-6">
          <BaseInput
            v-model.number="regForm.maxLimitUsd"
            type="number"
            step="0.01"
            label="Límite Superior USD"
          />
        </div>
        <div class="col-12">
          <q-toggle v-model="regForm.isActive" label="Caja activa" color="primary" />
        </div>
        <div class="col-12 row justify-end q-gutter-sm">
          <q-btn flat label="Cancelar" @click="regDialogVisible = false" />
          <q-btn type="submit" color="primary" label="Guardar" :loading="saving" />
        </div>
      </q-form>
    </BaseDialog>

    <!-- DIALOG: LIMITE POR USUARIO Y MONEDA -->
    <BaseDialog
      v-model="limitDialogVisible"
      :title="editingLimitId ? 'Editar Límite de Usuario' : 'Asignar Límite por Usuario y Moneda'"
      max-width="540px"
    >
      <q-form ref="limitFormRef" class="row q-col-gutter-md" @submit.prevent="saveUserLimit">
        <div class="col-12">
          <BaseSelect
            v-model="limitForm.userId"
            :options="userOptions"
            emit-value
            map-options
            label="Usuario / Cajero *"
            :disable="!!editingLimitId"
            :rules="[(v: string) => !!v || 'Obligatorio']"
          />
        </div>
        <div class="col-12 col-md-4">
          <BaseSelect
            v-model="limitForm.currencyCode"
            :options="currencyOptions"
            emit-value
            map-options
            label="Moneda *"
            :disable="!!editingLimitId"
          />
        </div>
        <div class="col-12 col-md-4">
          <BaseInput
            v-model.number="limitForm.minAmount"
            type="number"
            step="0.01"
            label="Monto Mínimo *"
            :rules="[(v: number) => v >= 0 || 'Mínimo 0']"
          />
        </div>
        <div class="col-12 col-md-4">
          <BaseInput
            v-model.number="limitForm.maxAmount"
            type="number"
            step="0.01"
            label="Monto Máximo *"
            :rules="[(v: number) => v >= 0 || 'Mínimo 0']"
          />
        </div>
        <div class="col-12">
          <q-toggle v-model="limitForm.isActive" label="Límite activo" color="primary" />
        </div>
        <div class="col-12 row justify-end q-gutter-sm">
          <q-btn flat label="Cancelar" @click="limitDialogVisible = false" />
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
import { useCashRegistersView } from '../composables/useCashRegistersView';

const {
  activeTab,
  loading,
  saving,
  registers,
  userLimits,
  filterBranchId,
  registerTypeOptions,
  branchOptions,
  userOptions,
  currencyOptions,
  regDialogVisible,
  editingRegId,
  regFormRef,
  regForm,
  limitDialogVisible,
  editingLimitId,
  limitFormRef,
  limitForm,
  loadAll,
  openCreateRegisterDialog,
  openEditRegisterDialog,
  saveRegister,
  changeRegisterStatus,
  confirmDeleteRegister,
  openCreateLimitDialog,
  openEditLimitDialog,
  saveUserLimit,
  confirmDeleteUserLimit,
  getBalance,
  formatMoney,
  statusColor,
} = useCashRegistersView();

void regFormRef;
void limitFormRef;
</script>
