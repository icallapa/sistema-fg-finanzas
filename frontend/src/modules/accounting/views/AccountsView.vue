<script setup lang="ts">
import { ref } from 'vue';
import BasePage from '@/components/base/BasePage.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import AccountFormDialog from '../components/AccountFormDialog.vue';
import { useAccountsView } from '../composables/useAccountsView';

const {
  accounts,
  analysisTypes,
  loading,
  saving,
  importing,
  search,
  groupFilter,
  typeFilter,
  groupOptions,
  typeOptions,
  dialogOpen,
  dialogTitle,
  isEditing,
  form,
  loadAccounts,
  openCreate,
  openEdit,
  saveAccount,
  confirmDelete,
  exportExcel,
  handleImportExcel,
} = useAccountsView();

const fileInputRef = ref<HTMLInputElement | null>(null);

function triggerImport(): void {
  fileInputRef.value?.click();
}

function onFileSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0] ?? null;
  void handleImportExcel(file);
  input.value = '';
}
</script>

<template>
  <BasePage
    title="Plan de Cuentas"
    subtitle="Estructura jerárquica de 5 niveles (1-1-1-2-2) para contabilidad financiera"
  >
    <template #actions>
      <div class="row q-gutter-sm">
        <BaseButton
          v-can="'contabilidad:manage_accounts'"
          label="Nueva Cuenta"
          icon="add"
          color="primary"
          unelevated
          :flat="false"
          @click="openCreate()"
        />
        <BaseButton
          v-can="'contabilidad:manage_accounts'"
          label="Importar Excel"
          icon="upload_file"
          color="indigo"
          outline
          :loading="importing"
          @click="triggerImport"
        />
        <BaseButton
          label="Exportar Excel"
          icon="download"
          color="positive"
          outline
          @click="exportExcel"
        />
        <input
          ref="fileInputRef"
          type="file"
          accept=".xlsx"
          style="display: none"
          @change="onFileSelected"
        />
      </div>
    </template>

    <!-- Filtros -->
    <q-card flat bordered class="q-mb-md shadow-1 rounded-borders">
      <q-card-section>
        <div class="row q-col-gutter-md items-center">
          <div class="col-12 col-sm-5">
            <BaseInput
              v-model="search"
              placeholder="Buscar por código o nombre de cuenta..."
              debounce="400"
              clearable
              @update:model-value="loadAccounts()"
            >
              <template #prepend>
                <q-icon name="search" />
              </template>
            </BaseInput>
          </div>
          <div class="col-12 col-sm-4">
            <BaseSelect
              v-model="groupFilter"
              label="Grupo Contable"
              :options="groupOptions"
              emit-value
              map-options
              clearable
            />
          </div>
          <div class="col-12 col-sm-3">
            <BaseSelect
              v-model="typeFilter"
              label="Tipo"
              :options="typeOptions"
              emit-value
              map-options
              clearable
            />
          </div>
        </div>
      </q-card-section>
    </q-card>

    <!-- Tabla jerárquica -->
    <q-card flat bordered class="shadow-1">
      <q-markup-table flat dense separator="horizontal">
        <thead class="bg-grey-1 text-grey-7 text-uppercase">
          <tr>
            <th class="text-center" style="width: 120px">Acciones</th>
            <th class="text-left" style="width: 140px">Cuenta</th>
            <th class="text-left">Descripción</th>
            <th class="text-center" style="width: 80px">Nivel</th>
            <th class="text-center" style="width: 110px">Tipo</th>
            <th class="text-center" style="width: 90px">Moneda</th>
            <th class="text-center" style="width: 90px">Estado</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="7" class="text-center q-pa-lg">
              <q-spinner-dots color="primary" size="36px" />
            </td>
          </tr>
          <tr v-else-if="accounts.length === 0">
            <td colspan="7" class="text-center text-grey-6 q-pa-lg">
              No se encontraron cuentas contables.
            </td>
          </tr>
          <tr
            v-else
            v-for="acc in accounts"
            :key="acc.id"
            :class="acc.accountType === 'TITLE' ? 'bg-grey-1' : ''"
          >
            <td class="text-center">
              <BaseButton
                v-if="acc.accountType === 'TITLE' && acc.level < 5"
                v-can="'contabilidad:manage_accounts'"
                round
                icon="add_circle_outline"
                color="primary"
                size="sm"
                @click="openCreate(acc)"
              >
                <q-tooltip>Agregar subcuenta a {{ acc.code }}</q-tooltip>
              </BaseButton>
              <BaseButton
                v-can="'contabilidad:manage_accounts'"
                round
                icon="edit"
                color="info"
                size="sm"
                @click="openEdit(acc)"
              >
                <q-tooltip>Editar</q-tooltip>
              </BaseButton>
              <BaseButton
                v-can="'contabilidad:manage_accounts'"
                round
                icon="delete"
                color="negative"
                size="sm"
                @click="confirmDelete(acc)"
              >
                <q-tooltip>Eliminar</q-tooltip>
              </BaseButton>
            </td>
            <td
              class="text-left"
              style="font-family: monospace"
              :class="acc.accountType === 'TITLE' ? 'text-weight-bold text-primary' : ''"
            >
              {{ acc.code }}
            </td>
            <td
              class="text-left"
              :style="{ paddingLeft: `${(acc.level - 1) * 18 + 12}px` }"
              :class="acc.accountType === 'TITLE' ? 'text-weight-bold text-grey-9' : 'text-grey-8'"
            >
              {{ acc.name }}
            </td>
            <td class="text-center">
              <q-badge color="grey-3" text-color="grey-9">N{{ acc.level }}</q-badge>
            </td>
            <td class="text-center">
              <q-badge
                :color="acc.accountType === 'MOVEMENT' ? 'teal-1' : 'blue-grey-1'"
                :text-color="acc.accountType === 'MOVEMENT' ? 'primary' : 'blue-grey-8'"
              >
                {{ acc.accountType === 'MOVEMENT' ? 'Movimiento' : 'Título' }}
              </q-badge>
            </td>
            <td class="text-center">
              <q-badge color="grey-2" text-color="grey-9">{{ acc.currencyCode }}</q-badge>
            </td>
            <td class="text-center">
              <q-chip
                :color="acc.isActive ? 'green-1' : 'red-1'"
                :text-color="acc.isActive ? 'positive' : 'negative'"
                size="sm"
              >
                {{ acc.isActive ? 'Activa' : 'Inactiva' }}
              </q-chip>
            </td>
          </tr>
        </tbody>
      </q-markup-table>
    </q-card>

    <AccountFormDialog
      v-model="dialogOpen"
      :title="dialogTitle"
      :is-editing="isEditing"
      :loading="saving"
      :form="form"
      :analysis-types="analysisTypes"
      @save="saveAccount"
      @cancel="dialogOpen = false"
    />
  </BasePage>
</template>
