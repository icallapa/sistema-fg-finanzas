<script setup lang="ts">
/**
 * UsersTable — Tabla de usuarios con acciones inline.
 */
import type { User } from '@/models';
import BaseTable from '@/components/base/BaseTable.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import { useQuasar } from 'quasar';

const props = withDefaults(defineProps<{
  users: User[];
  loading: boolean;
  total: number;
  currentPage: number;
  rowsPerPage: number;
  showEdit?: boolean;
  showDelete?: boolean;
  addPermission?: string;
  editPermission?: string;
  deletePermission?: string;
}>(), {
  showEdit: true,
  showDelete: true,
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
  (e: 'edit', user: User): void;
  (e: 'delete', id: string): void;
  (e: 'toggle-status', user: User): void;
  (e: 'assign-roles', user: User): void;
  (e: 'force-password-change', payload: { id: string, tempPassword: string }): void;
  (e: 'view', user: User): void;
  (e: 'export-pdf'): void;
  (e: 'export-excel'): void;
}>();

const $q = useQuasar();

const columns: any[] = [
  {
    name: 'actions',
    label: 'Acciones',
    field: 'actions',
    align: 'center',
  },
  {
    name: 'username',
    label: 'Usuario',
    field: 'username',
    align: 'left',
    sortable: true,
  },
  {
    name: 'firstName',
    label: 'Nombres',
    field: 'firstName',
    align: 'left',
    sortable: true,
  },
  {
    name: 'lastName',
    label: 'Apellidos',
    field: 'lastName',
    align: 'left',
    sortable: true,
  },
  {
    name: 'email',
    label: 'Correo Electrónico',
    field: 'email',
    align: 'left',
    sortable: true,
  },
  {
    name: 'roles',
    label: 'Roles',
    field: 'roles',
    align: 'left',
    sortable: false,
  },
  {
    name: 'isActive',
    label: 'Estado',
    field: 'isActive',
    align: 'center',
    sortable: true,
  },
];

function confirmDelete(user: User): void {
  $q.dialog({
    title: 'Confirmar eliminación',
    message: `¿Está seguro de eliminar al usuario "${user.firstName} ${user.lastName}"?`,
    cancel: { flat: true, color: 'grey-7' },
    ok: { unelevated: true, color: 'negative', label: 'Eliminar' },
    persistent: true,
  }).onOk(() => {
    emit('delete', user.id);
  });
}

function confirmForcePasswordChange(user: User): void {
  $q.dialog({
    title: 'Forzar cambio de contraseña',
    message: `Escriba una contraseña temporal para "${user.firstName} ${user.lastName}" que deberá entregarle para ingresar. Al aceptar, sus sesiones activas se cerrarán.`,
    prompt: {
      model: '',
      type: 'text',
      isValid: val => val.length >= 8,
    },
    cancel: { flat: true, color: 'grey-7' },
    ok: { unelevated: true, color: 'warning', label: 'Asignar', text: 'black' },
    persistent: true,
  }).onOk((tempPassword: string) => {
    emit('force-password-change', { id: user.id, tempPassword });
  });
}
</script>

<template>
  <BaseTable
    :columns="columns"
    :rows="(users as unknown as Record<string, unknown>[])"
    :loading="loading"
    :total-rows="total"
    :current-page="currentPage"
    :rows-per-page="rowsPerPage"
    :show-edit="showEdit"
    :show-delete="showDelete"
    :add-permission="addPermission"
    :edit-permission="editPermission"
    :delete-permission="deletePermission"
    flat
    @request="emit('request', $event)"
    @add="emit('add')"
    @edit="emit('edit', $event as User)"
    @delete="confirmDelete($event as User)"
    @export-pdf="emit('export-pdf')"
    @export-excel="emit('export-excel')"
  >
    <!-- Avatar column -->
    <template #body-cell-avatar="slotProps">
      <q-td :props="slotProps" auto-width>
        <q-avatar size="36px" color="blue-1">
          <img
            v-if="(slotProps.row as unknown as User).avatarUrl"
            :src="(slotProps.row as unknown as User).avatarUrl"
            style="object-fit:cover;width:100%;height:100%"
          />
          <q-icon v-else name="person" color="primary" />
        </q-avatar>
      </q-td>
    </template>

    <!-- FirstName column info -->
    <template #body-cell-firstName="slotProps">
      <q-td :props="slotProps">
        {{ (slotProps.row as unknown as User).firstName }}
        <q-icon 
          v-if="(slotProps.row as unknown as User).forcePasswordChange" 
          name="sync_problem" 
          color="warning" 
          size="xs" 
        >
          <q-tooltip>Cambio de contraseña pendiente</q-tooltip>
        </q-icon>
      </q-td>
    </template>

    <!-- Roles column -->
    <template #body-cell-roles="slotProps">
      <q-td :props="slotProps">
        <q-badge
          v-for="role in (slotProps.row as unknown as User).roles"
          :key="role.id"
          color="blue-1"
          text-color="primary"
          class="q-mr-xs"
        >
          {{ role.name }}
        </q-badge>
        <span
          v-if="!(slotProps.row as unknown as User).roles?.length"
          class="text-grey-5 text-caption"
        >
          Sin roles
        </span>
      </q-td>
    </template>

    <!-- Status column -->
    <template #body-cell-isActive="slotProps">
      <q-td :props="slotProps">
        <q-chip
          :color="(slotProps.row as unknown as User).isActive ? 'green-1' : 'red-1'"
          :text-color="(slotProps.row as unknown as User).isActive ? 'positive' : 'negative'"
          size="sm"
          class="text-weight-medium"
        >
          {{ (slotProps.row as unknown as User).isActive ? 'Activo' : 'Inactivo' }}
        </q-chip>
      </q-td>
    </template>

    <!-- Actions column -->
    <template #actions="slotProps">
        <BaseButton
          v-can="'usuarios:view'"
          round
          icon="visibility"
          color="teal"
          size="sm"
          @click.stop="emit('view', slotProps.row as unknown as User)"
        >
          <q-tooltip>Ver detalles y auditoría</q-tooltip>
        </BaseButton>
        <BaseButton
          v-can="'usuarios:update'"
          round
          :icon="(slotProps.row as unknown as User).isActive ? 'block' : 'check_circle'"
          :color="(slotProps.row as unknown as User).isActive ? 'warning' : 'positive'"
          size="sm"
          @click.stop="emit('toggle-status', slotProps.row as unknown as User)"
        >
          <q-tooltip>
            {{ (slotProps.row as unknown as User).isActive ? 'Desactivar' : 'Activar' }}
          </q-tooltip>
        </BaseButton>
        <BaseButton
          v-can="'usuarios:manage_roles'"
          round
          icon="key"
          color="purple"
          size="sm"
          @click.stop="emit('assign-roles', slotProps.row as unknown as User)"
        >
          <q-tooltip>Asignar roles</q-tooltip>
        </BaseButton>
        <BaseButton
          v-can="'usuarios:update'"
          round
          icon="lock_reset"
          color="black"
          size="sm"
          :disable="(slotProps.row as unknown as User).forcePasswordChange"
          @click.stop="confirmForcePasswordChange(slotProps.row as unknown as User)"
        >
          <q-tooltip>Forzar cambio de contraseña</q-tooltip>
        </BaseButton>
    </template>
  </BaseTable>
</template>
