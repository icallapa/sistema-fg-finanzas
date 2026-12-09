<script setup lang="ts">
/**
 * AuditView — Vista de logs de auditoría con filtros.
 */
import { ref, onMounted } from 'vue';
import { useAudit } from '../composables/useAudit';
import BasePage from '@/components/base/BasePage.vue';
import BaseTable from '@/components/base/BaseTable.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseDialog from '@/components/base/BaseDialog.vue';
import { useFilterSelect } from '@/composables/useFilterSelect';
import { AuditAction } from '@/models';
import type { AuditLog } from '@/models';

const { logs, totalLogs, pagination, loading, filters, loadLogs, applyFilters, clearFilters } =
  useAudit();

const showDetails = ref(false);
const selectedMetadataSource = ref<any>(null);

const actionOptions = Object.values(AuditAction).map((val) => ({
  label: val,
  value: val,
}));

const { filteredOptions: filteredActionOptions, filterFn: filterActions } = useFilterSelect(actionOptions, 'label');

const columns: any[] = [
  {
    name: 'action',
    label: 'Acción',
    field: 'action',
    align: 'left',
    sortable: true,
  },
  {
    name: 'resource',
    label: 'Recurso',
    field: 'resource',
    align: 'left',
  },
  {
    name: 'user',
    label: 'Usuario',
    field: (row: AuditLog) => row.user ? `${row.user.firstName} ${row.user.lastName}` : row.userId,
    align: 'left',
  },
  {
    name: 'ipAddress',
    label: 'IP',
    field: 'ipAddress',
    align: 'left',
  },
  {
    name: 'userAgent',
    label: 'Navegador / Sistema',
    field: 'userAgent',
    align: 'left',
    format: (val: string) => val ? (val.length > 30 ? val.substring(0, 30) + '...' : val) : '-',
  },
  {
    name: 'createdAt',
    label: 'Fecha',
    field: 'createdAt',
    align: 'left',
    sortable: true,
    format: (val: unknown) => {
      if (!val) return '-';
      return new Date(val as string).toLocaleString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    },
  },
  {
    name: 'details',
    label: 'Detalles',
    field: 'metadata',
    align: 'center',
  },
];

function viewMetadata(row: AuditLog): void {
  selectedMetadataSource.value = row;
  showDetails.value = true;
}

function getActionColor(action: string): string {
  const colorMap: Record<string, string> = {
    LOGIN: 'positive',
    LOGOUT: 'grey-7',
    REFRESH: 'info',
    ACCESS: 'primary',
    CREATE: 'positive',
    UPDATE: 'warning',
    DELETE: 'negative',
  };
  return colorMap[action] ?? 'grey';
}

function onPageChange(params: any): void {
  loadLogs(params);
}

function handleFilterChange(): void {
  applyFilters(filters.value);
}

onMounted(() => loadLogs());
</script>

<template>
  <BasePage
    title="Auditoría"
    subtitle="Registro de actividad del sistema"
  >
    <!-- Filters Card -->
    <q-card flat bordered class="q-mb-md shadow-1 rounded-borders">
      <q-card-section>
        <div class="row q-col-gutter-md items-end">
          <div class="col-12 col-sm-4">
            <BaseSelect
              v-model="filters.action"
              :options="filteredActionOptions"
              label="Filtrar por acción"

              clearable
              emit-value
              map-options
              use-input
              hide-selected
              fill-input
              @filter="filterActions"
              @update:model-value="handleFilterChange"
            />
          </div>
          <div class="col-12 col-sm-4">
            <BaseInput
              v-model="pagination.search"
              label="Buscar por usuario, email o recurso..."
              clearable
              @update:model-value="handleFilterChange"
            />
          </div>
          <div class="col-12 col-sm-4">
            <BaseButton
              label="Limpiar filtros"
              icon="filter_alt_off"
              color="grey-7"
              @click="clearFilters"
            />
          </div>
        </div>
      </q-card-section>
    </q-card>

    <div class="shadow-1 rounded-borders bg-white">
      <BaseTable
        :columns="columns"
        :rows="(logs as unknown as Record<string, unknown>[])"
        :loading="loading"
        :total-rows="totalLogs"
        :current-page="pagination.page"
        :rows-per-page="pagination.limit"
        :show-add="false"
        no-data-message="No hay registros de auditoría"
        @request="onPageChange"
      >
        <template #body-cell-action="slotProps">
          <q-td :props="slotProps">
            <q-badge
              :color="getActionColor((slotProps.row as unknown as AuditLog).action)"
              :label="(slotProps.row as unknown as AuditLog).action"
            />
          </q-td>
        </template>

        <template #body-cell-user="slotProps">
          <q-td :props="slotProps">
            <div class="column">
              <span class="text-weight-bold">{{ (slotProps.row as any).user ? `${(slotProps.row as any).user.firstName} ${(slotProps.row as any).user.lastName}` : 'Sistema' }}</span>
              <span class="text-caption text-grey-7">{{ (slotProps.row as any).user?.email || (slotProps.row as any).userId }}</span>
            </div>
          </q-td>
        </template>

        <template #body-cell-details="slotProps">
          <q-td :props="slotProps">
            <q-btn
              v-can="'audit:view'"
              flat
              round
              color="primary"
              icon="visibility"
              @click="viewMetadata(slotProps.row as any)"
            >
              <q-tooltip>Ver metadatos</q-tooltip>
            </q-btn>
          </q-td>
        </template>
      </BaseTable>
    </div>

    <!-- Metadata Dialog -->
    <BaseDialog
      v-model="showDetails"
      title="Detalles de Auditoría"
      max-width="600px"
      :show-confirm="false"
      cancel-label="Cerrar"
    >
      <div v-if="selectedMetadataSource" class="q-pa-sm">
        <div class="row q-col-gutter-sm">
          <div class="col-12">
            <div class="text-subtitle2 text-grey-7">Acción</div>
            <div class="text-body1 text-weight-bold">{{ selectedMetadataSource.action }}</div>
          </div>
          <div class="col-12">
            <div class="text-subtitle2 text-grey-7">Recurso</div>
            <div class="text-body1">{{ selectedMetadataSource.resource || '-' }}</div>
          </div>
          <div class="col-12">
            <div class="text-subtitle2 text-grey-7">Dispositivo / User Agent</div>
            <div class="text-body2 bg-grey-2 q-pa-sm rounded-borders text-break">
              {{ selectedMetadataSource.userAgent || 'No disponible' }}
            </div>
          </div>
          <div class="col-12 q-mt-md">
            <div class="text-subtitle2 text-grey-7">Metadatos (JSON)</div>
            <pre class="bg-dark text-white q-pa-md rounded-borders text-caption overflow-auto" style="max-height: 300px">{{ JSON.stringify(selectedMetadataSource.metadata, null, 2) }}</pre>
          </div>
        </div>
      </div>
    </BaseDialog>
  </BasePage>
</template>
