<script setup lang="ts">
/**
 * RolesView — Vista principal del módulo de roles.
 */
import BasePage from '@/components/base/BasePage.vue';
import BaseTable from '@/components/base/BaseTable.vue';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import AssignPermissionsDialog from '../components/AssignPermissionsDialog.vue';
import AssignMenusDialog from '../components/AssignMenusDialog.vue';
import RoleDetailsDialog from '../components/RoleDetailsDialog.vue';
import type { Role } from '@/models';
import { useRolesView } from '../composables/useRolesView';

const {
  roles,
  totalRoles,
  pagination,
  loading,
  dialogOpen,
  isEditing,
  form,
  formLoading,
  assignDialogOpen,
  assignMenusDialogOpen,
  detailsDialogOpen,
  selectedRole,
  columns,
  nameRules,
  onPageChange,
  handleAdd,
  handleSave,
  confirmDelete,
  openEdit,
  openAssignPermissions,
  handleAssignPermissions,
  openAssignMenus,
  handleAssignMenus,
  onViewDetails,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  formRef
} = useRolesView();
</script>

<template>
  <BasePage
    title="Roles"
    subtitle="Gestión de roles del sistema"
  >
    <div class="shadow-1 rounded-borders bg-white">
      <BaseTable
        :columns="columns"
        :rows="(roles as unknown as Record<string, unknown>[])"
        :loading="loading"
        :total-rows="totalRoles"
        :current-page="pagination.page"
        :rows-per-page="pagination.limit"
        :show-edit="true"
        :show-delete="true"
        add-permission="roles:create"
        edit-permission="roles:update"
        delete-permission="roles:delete"
        @request="onPageChange"
        @add="handleAdd"
        @edit="openEdit($event as Role)"
        @delete="confirmDelete($event as Role)"
      >
        <template #actions="slotProps">
            <BaseButton
              v-can="'roles:view'"
              round
              icon="visibility"
              color="teal"
              size="sm"
              @click.stop="onViewDetails(slotProps.row as unknown as Role)"
            >
              <q-tooltip>Ver detalles y auditoría</q-tooltip>
            </BaseButton>
            <BaseButton
              v-can="'roles:assign_permissions'"
              round
              icon="key"
              color="purple"
              size="sm"
              @click.stop="openAssignPermissions(slotProps.row as unknown as Role)"
            >
              <q-tooltip>Asignar permisos</q-tooltip>
            </BaseButton>
            <BaseButton
              v-can="'roles:assign_menus'"
              round
              icon="menu"
              color="primary"
              size="sm"
              @click.stop="openAssignMenus(slotProps.row as unknown as Role)"
            >
              <q-tooltip>Asignar menús</q-tooltip>
            </BaseButton>
        </template>
      </BaseTable>
    </div>

    <!-- Role Form Dialog -->
    <BaseDialog
      v-model="dialogOpen"
      :title="isEditing ? 'Editar rol' : 'Crear rol'"
      persistent
    >
      <q-form
        :ref="(el) => { formRef = el as any }"
        greedy
        class="q-gutter-y-sm"
      >
        <BaseInput
          v-model="form.name"
          label="Nombre del rol"
          :rules="nameRules"
          lazy-rules
        />
        <BaseInput
          v-model="form.description"
          label="Descripción"
          type="textarea"
          autogrow
        />
      </q-form>

      <template #actions>
        <BaseButton
          label="Cancelar"
          color="grey-7"
          icon="close"
          @click="dialogOpen = false"
        />
        <BaseButton
          label="Guardar"
          color="primary"
          icon="save"
          :loading="formLoading"
          @click="handleSave"
        />
      </template>
    </BaseDialog>

    <!-- Assign Permissions Dialog -->
    <AssignPermissionsDialog
      v-model="assignDialogOpen"
      :role="selectedRole"
      @assign="handleAssignPermissions"
    />

    <!-- Assign Menus Dialog -->
    <AssignMenusDialog
      v-model="assignMenusDialogOpen"
      :role="selectedRole"
      @assign="handleAssignMenus"
    />

    <!-- Role Details Dialog -->
    <RoleDetailsDialog
      v-model="detailsDialogOpen"
      :role="selectedRole"
      @close="detailsDialogOpen = false"
    />
  </BasePage>
</template>
