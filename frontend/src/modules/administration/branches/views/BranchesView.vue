<script setup lang="ts">
import BasePage from '@/components/base/BasePage.vue';
import BaseTable from '@/components/base/BaseTable.vue';
import BranchFormDialog from '../components/BranchFormDialog.vue';
import { useBranchesView } from '../composables/useBranchesView';
import type { Branch } from '@/models';

const {
  branches,
  total,
  pagination,
  loading,
  columns,
  dialogOpen,
  dialogTitle,
  form,
  formLoading,
  loadBranches,
  openCreate,
  openEdit,
  saveBranch,
  confirmDelete,
} = useBranchesView();
</script>

<template>
  <BasePage
    title="Agencias y Sucursales"
    subtitle="Administración de agencias, sucursales y oficinas de la entidad financiera"
  >
    <q-card class="app-card" flat>
      <BaseTable
        :columns="columns"
        :rows="(branches as unknown as Record<string, unknown>[])"
        :loading="loading"
        :total-rows="total"
        :current-page="pagination.page"
        :rows-per-page="pagination.limit"
        :show-edit="true"
        :show-delete="true"
        :show-export-pdf="false"
        :show-export-excel="false"
        add-permission="agencias:create"
        edit-permission="agencias:update"
        delete-permission="agencias:delete"
        flat
        @request="loadBranches"
        @add="openCreate"
        @edit="openEdit($event as unknown as Branch)"
        @delete="confirmDelete($event as unknown as Branch)"
      >
        <template #body-cell-isHeadquarters="slotProps">
          <q-td :props="slotProps">
            <q-badge
              :color="(slotProps.row as unknown as Branch).isHeadquarters ? 'teal-1' : 'grey-2'"
              :text-color="(slotProps.row as unknown as Branch).isHeadquarters ? 'primary' : 'grey-8'"
            >
              {{ (slotProps.row as unknown as Branch).isHeadquarters ? 'Central' : 'Sucursal' }}
            </q-badge>
          </q-td>
        </template>

        <template #body-cell-isActive="slotProps">
          <q-td :props="slotProps">
            <q-chip
              :color="(slotProps.row as unknown as Branch).isActive ? 'green-1' : 'red-1'"
              :text-color="(slotProps.row as unknown as Branch).isActive ? 'positive' : 'negative'"
              size="sm"
            >
              {{ (slotProps.row as unknown as Branch).isActive ? 'Activa' : 'Inactiva' }}
            </q-chip>
          </q-td>
        </template>
      </BaseTable>
    </q-card>

    <BranchFormDialog
      v-model="dialogOpen"
      :title="dialogTitle"
      :form="form"
      :loading="formLoading"
      @save="saveBranch"
      @cancel="dialogOpen = false"
    />
  </BasePage>
</template>
