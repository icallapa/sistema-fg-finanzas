<script setup lang="ts">
import BasePage from '@/components/base/BasePage.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import OperationTemplateFormDialog from '../components/OperationTemplateFormDialog.vue';
import { useOperationTemplatesView } from '../composables/useOperationTemplatesView';

const {
  filteredTemplates,
  voucherTypes,
  movementAccounts,
  loading,
  saving,
  dialogOpen,
  editingId,
  search,
  moduleFilter,
  form,
  moduleOptions,
  openCreate,
  openEdit,
  addLine,
  removeLine,
  saveTemplate,
  confirmDelete,
} = useOperationTemplatesView();
</script>

<template>
  <BasePage
    title="Plantillas de Asientos Automáticos"
    subtitle="Motor de reglas multi-línea (Debe / Haber) para contabilización automática de Cajas, Créditos, Ahorros y DPF"
  >
    <template #actions>
      <BaseButton
        v-can="'contabilidad:manage_parameters'"
        label="Nueva Plantilla"
        icon="add"
        color="primary"
        unelevated
        :flat="false"
        @click="openCreate"
      />
    </template>

    <q-card flat bordered class="shadow-1 rounded-borders">
      <q-card-section>
        <div class="row q-col-gutter-md items-center">
          <div class="col-12 col-sm-7">
            <BaseInput
              v-model="search"
              placeholder="Buscar por código, operación o glosa..."
              clearable
            >
              <template #prepend>
                <q-icon name="search" />
              </template>
            </BaseInput>
          </div>
          <div class="col-12 col-sm-5">
            <BaseSelect
              v-model="moduleFilter"
              label="Módulo Origen"
              :options="moduleOptions"
              emit-value
              map-options
              clearable
            />
          </div>
        </div>
      </q-card-section>
    </q-card>

    <q-card flat bordered class="shadow-1">
      <q-markup-table flat dense separator="horizontal">
        <thead class="bg-grey-1 text-grey-7 text-uppercase">
          <tr>
            <th class="text-center" style="width: 96px">Acciones</th>
            <th class="text-left">Código / Módulo</th>
            <th class="text-left">Operación</th>
            <th class="text-left">Reglas de Imputación (Debe / Haber)</th>
            <th class="text-center" style="width: 80px">Moneda</th>
            <th class="text-center" style="width: 90px">Estado</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="6" class="text-center q-pa-lg">
              <q-spinner-dots color="primary" size="36px" />
            </td>
          </tr>
          <tr v-else-if="filteredTemplates.length === 0">
            <td colspan="6" class="text-center text-grey-6 q-pa-lg">
              No se encontraron plantillas automáticas configuradas.
            </td>
          </tr>
          <tr v-else v-for="tpl in filteredTemplates" :key="tpl.id">
            <td class="text-center">
              <BaseButton
                v-can="'contabilidad:manage_parameters'"
                round
                icon="edit"
                color="info"
                size="sm"
                @click="openEdit(tpl)"
              >
                <q-tooltip>Editar</q-tooltip>
              </BaseButton>
              <BaseButton
                v-can="'contabilidad:manage_parameters'"
                round
                icon="delete"
                color="negative"
                size="sm"
                @click="confirmDelete(tpl)"
              >
                <q-tooltip>Eliminar</q-tooltip>
              </BaseButton>
            </td>
            <td>
              <div class="text-weight-bold text-primary" style="font-family: monospace">
                {{ tpl.code }}
              </div>
              <div class="text-caption text-grey-6">
                {{ tpl.sourceModule }} · {{ tpl.voucherType?.code }}
              </div>
            </td>
            <td>
              <div class="text-weight-medium">{{ tpl.name }}</div>
              <div v-if="tpl.defaultGloss" class="text-caption text-grey-6">
                {{ tpl.defaultGloss }}
              </div>
            </td>
            <td>
              <div
                v-for="line in tpl.lines || []"
                :key="line.id"
                class="text-caption q-py-xs"
              >
                <q-badge
                  :color="line.side === 'DEBIT' ? 'teal-1' : 'indigo-1'"
                  :text-color="line.side === 'DEBIT' ? 'primary' : 'indigo'"
                  class="q-mr-xs text-weight-bold"
                >
                  {{ line.side === 'DEBIT' ? 'D' : 'H' }}
                </q-badge>
                <span class="text-weight-bold" style="font-family: monospace">
                  {{ line.accountCode }}
                </span>
                — {{ line.accountName }}
                <span class="text-grey-6">
                  ({{ line.amountConcept }} · {{ line.percentage }}%)
                </span>
              </div>
            </td>
            <td class="text-center">
              <q-badge color="grey-2" text-color="grey-9">
                {{ tpl.currencyCode || 'BOB' }}
              </q-badge>
            </td>
            <td class="text-center">
              <q-chip
                :color="tpl.isActive ? 'green-1' : 'red-1'"
                :text-color="tpl.isActive ? 'positive' : 'negative'"
                size="sm"
              >
                {{ tpl.isActive ? 'Activa' : 'Inactiva' }}
              </q-chip>
            </td>
          </tr>
        </tbody>
      </q-markup-table>
    </q-card>

    <OperationTemplateFormDialog
      v-model="dialogOpen"
      :editing-id="editingId"
      :loading="saving"
      :form="form"
      :voucher-types="voucherTypes"
      :movement-accounts="movementAccounts"
      :module-options="moduleOptions"
      @save="saveTemplate"
      @add-line="addLine"
      @remove-line="removeLine"
    />
  </BasePage>
</template>
