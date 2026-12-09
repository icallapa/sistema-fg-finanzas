<script setup lang="ts">
/**
 * BaseTable — Wrapper reutilizable de QTable con paginación server-side,
 * filtrado y ordenamiento. Reflejando el diseño de la imagen de referencia.
 */
import { ref, watch } from 'vue';
import BaseButton from './BaseButton.vue';
import BaseInput from './BaseInput.vue';
import BaseNoData from './BaseNoData.vue';

const props = withDefaults(defineProps<{
  columns: any[];
  rows: any[];
  loading?: boolean;
  totalRows?: number;
  currentPage?: number;
  rowsPerPage?: number;
  rowKey?: string;
  noDataMessage?: string;
  showAdd?: boolean;
  showExportPdf?: boolean;
  showExportExcel?: boolean;
  showEdit?: boolean;
  showDelete?: boolean;
  addPermission?: string;
  editPermission?: string;
  deletePermission?: string;
}>(), {
  showAdd: true,
  showExportPdf: true,
  showExportExcel: true,
  showEdit: false,
  showDelete: false,
  rowKey: 'id',
  currentPage: 1,
  rowsPerPage: 10,
  totalRows: 0,
  addPermission: '',
  editPermission: '',
  deletePermission: '',
});

const emit = defineEmits<{
  (e: 'request', params: { 
    page: number; 
    limit: number; 
    search?: string; 
    sortBy?: string; 
    sortOrder?: 'ASC' | 'DESC' 
  }): void;
  (e: 'add'): void;
  (e: 'export-pdf'): void;
  (e: 'export-excel'): void;
  (e: 'edit', row: any): void;
  (e: 'delete', row: any): void;
}>();

const filter = ref('');
const innerPagination = ref({
  page: props.currentPage,
  rowsPerPage: props.rowsPerPage,
  rowsNumber: props.totalRows,
  sortBy: 'createdAt',
  descending: true
});

// Watch for external totalRows updates
watch(() => props.totalRows, (newTotal) => {
  innerPagination.value.rowsNumber = newTotal ?? 0;
});

// Watch for external currentPage updates
watch(() => props.currentPage, (newPage) => {
  if (newPage) {
    innerPagination.value.page = newPage;
  }
});

function onRequest(requestProps: any): void {
  const { page, rowsPerPage, sortBy, descending } = requestProps.pagination;
  
  innerPagination.value.page = page;
  innerPagination.value.rowsPerPage = rowsPerPage;
  innerPagination.value.sortBy = sortBy;
  innerPagination.value.descending = descending;

  emit('request', {
    page,
    limit: rowsPerPage,
    search: filter.value || undefined,
    sortBy: sortBy || undefined,
    sortOrder: descending ? 'DESC' : 'ASC'
  });
}

function handleSearch(): void {
  innerPagination.value.page = 1;
  onRequest({ pagination: innerPagination.value });
}

function changePage(page: number): void {
  innerPagination.value.page = page;
  onRequest({ pagination: innerPagination.value });
}
</script>

<template>
  <div class="full-width">
    <q-card flat bordered class="shadow-1 full-width" style="border-radius: 0">
      <!-- Toolbar inspired by image -->
      <div class="row items-center q-pa-md q-gutter-sm">
        <BaseButton
          v-if="showAdd"
          v-can="addPermission"
          color="primary"
          icon="add"
          label="Registrar"
          @click="emit('add')"
        />
        <BaseButton
          v-if="showExportPdf"
          color="negative"
          icon="picture_as_pdf"
          label="PDF"
          @click="emit('export-pdf')"
        />
        <BaseButton
          v-if="showExportExcel"
          color="positive"
          icon="description"
          label="Excel"
          @click="emit('export-excel')"
        />

        <!-- Slot para inyectar botones adicionales en la barra de herramientas superior -->
        <slot name="top-buttons" />
        
        <q-space />
        
        <BaseInput
          v-model="filter"
          placeholder="Buscar..."
          rounded
          style="max-width: 400px; width: 100%;"
          debounce="600"
          clearable
          @update:model-value="handleSearch"
        >
          <template #prepend>
            <q-icon name="search" />
          </template>
        </BaseInput>
      </div>

      <q-table
        flat
        dense
        :rows="rows"
        :columns="columns"
        :row-key="rowKey"
        :loading="loading"
        v-model:pagination="innerPagination"
        :rows-per-page-options="[5, 10, 20, 50]"
        binary-state-sort
        @request="onRequest"
      >
        <!-- Customizing header -->
        <template #header="props">
          <q-tr :props="props" class="bg-grey-1">
            <q-th
              v-for="col in props.cols"
              :key="col.name"
              :props="props"
              class="text-grey-7 text-weight-bold text-uppercase"
              style="font-size: 0.75rem; letter-spacing: 0.05em;"
            >
              {{ col.label }}
            </q-th>
          </q-tr>
        </template>

        <!-- Loading state -->
        <template #loading>
          <q-inner-loading showing color="primary" />
        </template>

        <!-- Actions column at the START (Left) -->
        <template #body-cell-actions="slotProps">
          <q-td :props="slotProps" class="text-left" style="width: 100px">
            <!-- Slot for custom actions -->
            <slot name="actions" v-bind="slotProps" />

            <BaseButton
              v-if="showEdit"
              v-can="editPermission"
              round
              icon="edit"
              color="info"
              size="sm"
              @click.stop="emit('edit', slotProps.row)"
            >
              <q-tooltip>Editar</q-tooltip>
            </BaseButton>

            <BaseButton
              v-if="showDelete"
              v-can="deletePermission"
              round
              icon="delete"
              color="negative"
              size="sm"
              @click.stop="emit('delete', slotProps.row)"
            >
              <q-tooltip>Eliminar</q-tooltip>
            </BaseButton>
          </q-td>
        </template>

        <!-- Pass through other slots -->
        <template v-for="slotName in Object.keys($slots).filter(s => s !== 'body-cell-actions' && s !== 'actions')" #[slotName]="slotProps" :key="slotName">
          <slot :name="slotName" v-bind="slotProps" />
        </template>

        <!-- Custom Pagination -->
        <template #bottom>
          <div class="full-width row items-center justify-between q-px-md q-py-sm">
            <!-- Left Side: Record counter -->
            <div class="text-caption text-grey-7">
              {{ (innerPagination.page - 1) * innerPagination.rowsPerPage + 1 }}-{{ Math.min(innerPagination.page * innerPagination.rowsPerPage, innerPagination.rowsNumber) }} de {{ innerPagination.rowsNumber }}
            </div>

            <!-- Right Side: Rows per page + Navigation -->
            <div class="row items-center q-gutter-md">
              <!-- Rows per page selector -->
              <div class="row items-center q-gutter-x-sm">
                <span class="text-caption text-grey-7">Filas por página:</span>
                <q-select
                  v-model="innerPagination.rowsPerPage"
                  :options="[5, 10, 20, 50]"
                  dense
                  borderless
                  emit-value
                  map-options
                  style="width: 50px"
                  @update:model-value="onRequest({ pagination: innerPagination })"
                />
              </div>
              <div class="row items-center">
                <q-btn
                  icon="first_page"
                  color="grey-8"
                  round
                  dense
                  flat
                  :disable="innerPagination.page <= 1"
                  @click="changePage(1)"
                >
                  <q-tooltip>Primera página</q-tooltip>
                </q-btn>
                <q-btn
                  icon="chevron_left"
                  color="grey-8"
                  round
                  dense
                  flat
                  :disable="innerPagination.page <= 1"
                  @click="changePage(innerPagination.page - 1)"
                >
                  <q-tooltip>Atrás</q-tooltip>
                </q-btn>
                <q-btn
                  icon="chevron_right"
                  color="grey-8"
                  round
                  dense
                  flat
                  :disable="innerPagination.page >= Math.ceil(innerPagination.rowsNumber / innerPagination.rowsPerPage)"
                  @click="changePage(innerPagination.page + 1)"
                >
                  <q-tooltip>Siguiente</q-tooltip>
                </q-btn>
                <q-btn
                  icon="last_page"
                  color="grey-8"
                  round
                  dense
                  flat
                  :disable="innerPagination.page >= Math.ceil(innerPagination.rowsNumber / innerPagination.rowsPerPage)"
                  @click="changePage(Math.ceil(innerPagination.rowsNumber / innerPagination.rowsPerPage))"
                >
                  <q-tooltip>Última página</q-tooltip>
                </q-btn>
              </div>
            </div>
          </div>
        </template>

        <!-- No data template -->
        <template #no-data>
          <BaseNoData 
            :icon="filter ? 'content_paste_search' : 'cloud_off'"
            :message="noDataMessage || (filter ? 'Sin resultados para la búsqueda' : 'No hay registros disponibles')"
            :sub-message="filter ? 'Prueba con otros términos de búsqueda' : 'La lista está vacía por el momento'"
          />
        </template>
      </q-table>
    </q-card>
  </div>
</template>
