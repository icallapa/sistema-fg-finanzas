<script setup lang="ts">
/**
 * PermissionsView — Listado de permisos del sistema.
 */
import BasePage from '@/components/base/BasePage.vue';
import BaseTable from '@/components/base/BaseTable.vue';
import { usePermissionsView } from '../composables/usePermissionsView';

const {
  permissions,
  totalPermissions,
  pagination,
  loading,
  columns,
  onPageChange
} = usePermissionsView();
</script>

<template>
  <BasePage
    title="Permisos"
    subtitle="Listado de permisos del sistema"
  >
    <div class="shadow-1 rounded-borders bg-white">
      <BaseTable
        :columns="columns"
        :rows="(permissions as unknown as Record<string, unknown>[])"
        :loading="loading"
        :total-rows="totalPermissions"
        :current-page="pagination.page"
        :rows-per-page="pagination.limit"
        :show-add="false"
        no-data-message="No hay permisos registrados"
        @request="onPageChange"
      />
    </div>
  </BasePage>
</template>
