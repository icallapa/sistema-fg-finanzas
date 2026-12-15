<script setup lang="ts">
import { computed } from 'vue';
import BasePage from '@/components/base/BasePage.vue';
import BaseTable from '@/components/base/BaseTable.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import CreateAuthorizationDialog from '../components/CreateAuthorizationDialog.vue';
import DecideAuthorizationDialog from '../components/DecideAuthorizationDialog.vue';
import ReassignAuthorizerDialog from '../components/ReassignAuthorizerDialog.vue';
import { useAuthorizationsView } from '../composables/useAuthorizationsView';
import type { AuthorizationRequest } from '@/models';

const {
  requests,
  total,
  pagination,
  loading,
  statusFilter,
  moduleFilter,
  branchFilter,
  statusOptions,
  moduleOptions,
  columns,
  supervisors,
  branches,
  createDialogOpen,
  decideDialogOpen,
  reassignDialogOpen,
  submitting,
  selectedRequest,
  loadRequests,
  clearFilters,
  openCreate,
  openDecide,
  openReassign,
  handleCreate,
  handleDecide,
  handleReassign,
} = useAuthorizationsView();

const branchOptions = computed(() =>
  branches.value.map((b) => ({
    label: `${b.code} — ${b.name}`,
    value: b.id,
  })),
);

function statusColor(status: string): string {
  if (status === 'APPROVED') return 'positive';
  if (status === 'REJECTED') return 'negative';
  return 'warning';
}

function statusLabel(status: string): string {
  if (status === 'APPROVED') return 'Autorizada';
  if (status === 'REJECTED') return 'Rechazada';
  return 'Pendiente';
}
</script>

<template>
  <BasePage
    title="Autorizaciones (Control Dual)"
    subtitle="Bandeja Maker-Checker de aprobación por supervisores y trazabilidad de autorizaciones"
  >
    <q-card flat bordered class="shadow-1 rounded-borders">
      <q-card-section>
        <div class="row q-col-gutter-md items-center">
          <div class="col-12 col-sm-3">
            <BaseSelect
              v-model="statusFilter"
              label="Estado"
              :options="statusOptions"
              emit-value
              map-options
              clearable
            />
          </div>
          <div class="col-12 col-sm-3">
            <BaseSelect
              v-model="moduleFilter"
              label="Módulo"
              :options="moduleOptions"
              emit-value
              map-options
              clearable
            />
          </div>
          <div class="col-12 col-sm-4">
            <BaseSelect
              v-model="branchFilter"
              label="Agencia"
              :options="branchOptions"
              emit-value
              map-options
              clearable
            />
          </div>
          <div class="col-12 col-sm-2 text-right">
            <BaseButton
              label="Limpiar"
              icon="filter_alt_off"
              color="grey-7"
              flat
              @click="clearFilters"
            />
          </div>
        </div>
      </q-card-section>
    </q-card>

    <q-card class="app-card" flat>
      <BaseTable
        :columns="columns"
        :rows="(requests as unknown as Record<string, unknown>[])"
        :loading="loading"
        :total-rows="total"
        :current-page="pagination.page"
        :rows-per-page="pagination.limit"
        :show-edit="false"
        :show-delete="false"
        :show-export-pdf="false"
        :show-export-excel="false"
        add-permission="autorizaciones:create"
        flat
        @request="loadRequests"
        @add="openCreate"
      >
        <template #body-cell-authorizationNumber="slotProps">
          <q-td :props="slotProps">
            <q-badge
              v-if="(slotProps.row as unknown as AuthorizationRequest).authorizationNumber"
              color="teal-1"
              text-color="primary"
              class="text-weight-bold"
            >
              {{ (slotProps.row as unknown as AuthorizationRequest).authorizationNumber }}
            </q-badge>
            <span v-else class="text-grey-5 text-caption">Pendiente</span>
          </q-td>
        </template>

        <template #body-cell-module="slotProps">
          <q-td :props="slotProps">
            <div class="text-weight-medium">{{ (slotProps.row as unknown as AuthorizationRequest).module }}</div>
            <div class="text-caption text-grey-6">
              {{ (slotProps.row as unknown as AuthorizationRequest).operationType }}
            </div>
          </q-td>
        </template>

        <template #body-cell-amount="slotProps">
          <q-td :props="slotProps" class="text-right text-weight-bold">
            {{ (slotProps.row as unknown as AuthorizationRequest).currency }}
            {{ Number((slotProps.row as unknown as AuthorizationRequest).amount).toLocaleString('es-BO', { minimumFractionDigits: 2 }) }}
          </q-td>
        </template>

        <template #body-cell-requestedBy="slotProps">
          <q-td :props="slotProps">
            <div>
              {{
                (slotProps.row as unknown as AuthorizationRequest).requestedBy
                  ? `${(slotProps.row as unknown as AuthorizationRequest).requestedBy?.firstName} ${(slotProps.row as unknown as AuthorizationRequest).requestedBy?.lastName}`
                  : '-'
              }}
            </div>
            <div class="text-caption text-grey-6">
              {{ (slotProps.row as unknown as AuthorizationRequest).branch?.name || 'Sin agencia' }}
            </div>
          </q-td>
        </template>

        <template #body-cell-status="slotProps">
          <q-td :props="slotProps">
            <q-chip
              :color="`${statusColor((slotProps.row as unknown as AuthorizationRequest).status)}-1`"
              :text-color="statusColor((slotProps.row as unknown as AuthorizationRequest).status)"
              size="sm"
              class="text-weight-bold"
            >
              {{ statusLabel((slotProps.row as unknown as AuthorizationRequest).status) }}
            </q-chip>
          </q-td>
        </template>

        <template #actions="slotProps">
          <BaseButton
            v-if="(slotProps.row as unknown as AuthorizationRequest).status === 'PENDING'"
            v-can="'autorizaciones:approve'"
            round
            icon="verified_user"
            color="positive"
            size="sm"
            @click.stop="openDecide(slotProps.row as unknown as AuthorizationRequest)"
          >
            <q-tooltip>Autorizar o rechazar</q-tooltip>
          </BaseButton>
          <BaseButton
            v-if="(slotProps.row as unknown as AuthorizationRequest).status === 'PENDING'"
            v-can="'autorizaciones:reassign'"
            round
            icon="swap_horiz"
            color="indigo"
            size="sm"
            @click.stop="openReassign(slotProps.row as unknown as AuthorizationRequest)"
          >
            <q-tooltip>Reasignar autorizador</q-tooltip>
          </BaseButton>
        </template>
      </BaseTable>
    </q-card>

    <CreateAuthorizationDialog
      v-model="createDialogOpen"
      :loading="submitting"
      :branches="branches"
      :supervisors="supervisors"
      @submit="handleCreate"
    />

    <DecideAuthorizationDialog
      v-model="decideDialogOpen"
      :request="selectedRequest"
      :loading="submitting"
      @decide="handleDecide"
    />

    <ReassignAuthorizerDialog
      v-model="reassignDialogOpen"
      :request="selectedRequest"
      :supervisors="supervisors"
      :loading="submitting"
      @reassign="handleReassign"
    />
  </BasePage>
</template>
