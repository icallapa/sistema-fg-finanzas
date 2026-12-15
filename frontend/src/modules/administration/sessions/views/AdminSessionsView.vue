<script setup lang="ts">
import { date } from 'quasar';
import BasePage from '@/components/base/BasePage.vue';
import BaseTable from '@/components/base/BaseTable.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import { useAdminSessionsView } from '../composables/useAdminSessionsView';
import type { AdminActiveSession } from '../services/admin-session.service';

const {
  sessions,
  total,
  pagination,
  loading,
  columns,
  loadSessions,
  confirmRevokeSession,
  confirmRevokeAllUser,
} = useAdminSessionsView();

function formatDate(val?: string | null): string {
  if (!val) return '-';
  return date.formatDate(val, 'DD/MM/YYYY HH:mm:ss');
}

function shortAgent(ua?: string | null): string {
  if (!ua) return 'Desconocido';
  return ua.length > 48 ? `${ua.slice(0, 48)}...` : ua;
}
</script>

<template>
  <BasePage
    title="Sesiones Activas del Sistema"
    subtitle="Monitoreo en tiempo real y revocación administrativa de sesiones abiertas"
  >
    <q-card class="app-card" flat>
      <BaseTable
        :columns="columns"
        :rows="(sessions as unknown as Record<string, unknown>[])"
        :loading="loading"
        :total-rows="total"
        :current-page="pagination.page"
        :rows-per-page="pagination.limit"
        :show-add="false"
        :show-edit="false"
        :show-delete="false"
        :show-export-pdf="false"
        :show-export-excel="false"
        flat
        @request="loadSessions"
      >
        <template #top-buttons>
          <BaseButton
            label="Actualizar"
            icon="refresh"
            color="primary"
            outline
            :loading="loading"
            @click="loadSessions()"
          />
        </template>

        <template #body-cell-user="slotProps">
          <q-td :props="slotProps">
            <div class="text-weight-medium">
              {{
                (slotProps.row as unknown as AdminActiveSession).user
                  ? `${(slotProps.row as unknown as AdminActiveSession).user?.firstName} ${(slotProps.row as unknown as AdminActiveSession).user?.lastName}`
                  : (slotProps.row as unknown as AdminActiveSession).userId
              }}
            </div>
            <div class="text-caption text-grey-6">
              {{ (slotProps.row as unknown as AdminActiveSession).user?.username }}
              <span v-if="(slotProps.row as unknown as AdminActiveSession).user?.branch">
                · {{ (slotProps.row as unknown as AdminActiveSession).user?.branch?.name }}
              </span>
            </div>
          </q-td>
        </template>

        <template #body-cell-ipAddress="slotProps">
          <q-td :props="slotProps">
            <q-badge color="teal-1" text-color="primary" class="text-weight-medium">
              {{ (slotProps.row as unknown as AdminActiveSession).ipAddress || 'Desconocida' }}
            </q-badge>
          </q-td>
        </template>

        <template #body-cell-userAgent="slotProps">
          <q-td :props="slotProps">
            <span class="text-caption text-grey-8">
              {{ shortAgent((slotProps.row as unknown as AdminActiveSession).userAgent) }}
              <q-tooltip v-if="(slotProps.row as unknown as AdminActiveSession).userAgent">
                {{ (slotProps.row as unknown as AdminActiveSession).userAgent }}
              </q-tooltip>
            </span>
          </q-td>
        </template>

        <template #body-cell-lastActivityAt="slotProps">
          <q-td :props="slotProps">
            {{ formatDate((slotProps.row as unknown as AdminActiveSession).lastActivityAt) }}
          </q-td>
        </template>

        <template #body-cell-createdAt="slotProps">
          <q-td :props="slotProps">
            {{ formatDate((slotProps.row as unknown as AdminActiveSession).createdAt) }}
          </q-td>
        </template>

        <template #actions="slotProps">
          <BaseButton
            v-can="'sesiones:revoke'"
            round
            icon="logout"
            color="negative"
            size="sm"
            @click.stop="confirmRevokeSession(slotProps.row as unknown as AdminActiveSession)"
          >
            <q-tooltip>Expulsar esta sesión</q-tooltip>
          </BaseButton>
          <BaseButton
            v-can="'sesiones:revoke'"
            round
            icon="phonelink_erase"
            color="deep-orange"
            size="sm"
            @click.stop="confirmRevokeAllUser(slotProps.row as unknown as AdminActiveSession)"
          >
            <q-tooltip>Cerrar todas las sesiones del usuario</q-tooltip>
          </BaseButton>
        </template>
      </BaseTable>
    </q-card>
  </BasePage>
</template>
