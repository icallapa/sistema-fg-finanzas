<script setup lang="ts">
import BasePage from '@/components/base/BasePage.vue';
import BaseTable from '@/components/base/BaseTable.vue';
import HolidayFormDialog from '../components/HolidayFormDialog.vue';
import { useHolidaysView } from '../composables/useHolidaysView';
import type { Holiday } from '@/models';

const {
  holidays,
  branches,
  total,
  pagination,
  loading,
  columns,
  dialogOpen,
  dialogTitle,
  form,
  formLoading,
  loadHolidays,
  openCreate,
  openEdit,
  saveHoliday,
  confirmDelete,
} = useHolidaysView();
</script>

<template>
  <BasePage
    title="Calendario de Feriados y Días Hábiles"
    subtitle="Gestión de días no laborables nacionales y por agencia para contabilidad y vencimientos de créditos"
  >
    <q-card class="app-card" flat>
      <BaseTable
        :columns="columns"
        :rows="(holidays as unknown as Record<string, unknown>[])"
        :loading="loading"
        :total-rows="total"
        :current-page="pagination.page"
        :rows-per-page="pagination.limit"
        :show-edit="true"
        :show-delete="true"
        :show-export-pdf="false"
        :show-export-excel="false"
        add-permission="feriados:create"
        edit-permission="feriados:update"
        delete-permission="feriados:delete"
        flat
        @request="loadHolidays"
        @add="openCreate"
        @edit="openEdit($event as unknown as Holiday)"
        @delete="confirmDelete($event as unknown as Holiday)"
      >
        <template #body-cell-scope="slotProps">
          <q-td :props="slotProps">
            <q-badge
              v-if="(slotProps.row as unknown as Holiday).scope === 'NATIONAL'"
              color="teal-1"
              text-color="primary"
            >
              Nacional
            </q-badge>
            <q-badge v-else color="indigo-1" text-color="indigo-9">
              {{ (slotProps.row as unknown as Holiday).branch?.name || 'Por Agencia' }}
            </q-badge>
          </q-td>
        </template>

        <template #body-cell-isRecurring="slotProps">
          <q-td :props="slotProps">
            <q-badge
              :color="(slotProps.row as unknown as Holiday).isRecurring ? 'blue-1' : 'grey-2'"
              :text-color="(slotProps.row as unknown as Holiday).isRecurring ? 'blue-9' : 'grey-7'"
            >
              {{ (slotProps.row as unknown as Holiday).isRecurring ? 'Anual Fijo' : 'Fecha Única' }}
            </q-badge>
          </q-td>
        </template>

        <template #body-cell-isActive="slotProps">
          <q-td :props="slotProps">
            <q-chip
              :color="(slotProps.row as unknown as Holiday).isActive ? 'green-1' : 'red-1'"
              :text-color="(slotProps.row as unknown as Holiday).isActive ? 'positive' : 'negative'"
              size="sm"
            >
              {{ (slotProps.row as unknown as Holiday).isActive ? 'Activo' : 'Inactivo' }}
            </q-chip>
          </q-td>
        </template>
      </BaseTable>
    </q-card>

    <HolidayFormDialog
      v-model="dialogOpen"
      :title="dialogTitle"
      :branches="branches"
      :form="form"
      :loading="formLoading"
      @save="saveHoliday"
      @cancel="dialogOpen = false"
    />
  </BasePage>
</template>
