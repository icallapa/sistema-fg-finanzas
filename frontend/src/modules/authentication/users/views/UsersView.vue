<template>
  <BasePage
    title="Usuarios"
    subtitle="GestiÃ³n de usuarios del sistema"
  >
    <q-card class="app-card" flat>
      <UsersTable
        :users="users"
        :loading="loading"
        :total="totalUsers"
        :current-page="pagination.page"
        :rows-per-page="pagination.limit"
        add-permission="usuarios:create"
        edit-permission="usuarios:update"
        delete-permission="usuarios:delete"
        @request="onPageChange"
        @add="onAdd"
        @edit="onEditUser"
        @delete="deleteUser"
        @toggle-status="toggleStatus"
        @assign-roles="onOpenAssignRoles"
        @force-password-change="(payload: { id: string; tempPassword: string }) => forcePasswordChange(payload.id, payload.tempPassword)"
        @view="onViewDetails"
        @export-pdf="exportPdf"
        @export-excel="exportExcel"
      />
    </q-card>

    <!-- User Form Dialog -->
    <UserFormDialog
      v-model="dialogOpen"
      :title="dialogTitle"
      :form="form"
      :is-editing="isEditing"
      :loading="formLoading"
      :avatar-preview="avatarPreview"
      :username-rules="usernameRules"
      :email-rules="emailRules"
      :password-rules="passwordRules"
      :confirm-password-rules="confirmPasswordRules"
      :name-rules="nameRules"
      @save="onSaveUser"
      @cancel="closeDialog"
      @avatar-selected="onAvatarSelected"
    />

    <!-- Assign Roles Dialog -->
    <AssignRolesDialog
      v-model="assignRolesDialogOpen"
      :user="selectedUser"
      :loading="assignRolesLoading"
      @assign="handleAssignRoles"
    />

    <!-- User Details Dialog -->
    <UserDetailsDialog
      v-model="detailsDialogOpen"
      :user="selectedUser"
      @close="detailsDialogOpen = false"
    />
  </BasePage>
</template>

<script setup lang="ts">
/**
 * UsersView â€” Vista principal del mÃ³dulo de usuarios.
 * Orquesta tabla, diÃ¡logos y acciones CRUD.
 */
import UsersTable from '../components/UsersTable.vue';
import UserFormDialog from '../components/UserFormDialog.vue';
import AssignRolesDialog from '../components/AssignRolesDialog.vue';
import UserDetailsDialog from '../components/UserDetailsDialog.vue';
import BasePage from '@/components/base/BasePage.vue';
import { useUsersView } from '../composables/useUsersView';

const {
  users,
  totalUsers,
  pagination,
  loading,
  form,
  avatarPreview,
  isEditing,
  formLoading,
  dialogOpen,
  dialogTitle,
  usernameRules,
  emailRules,
  passwordRules,
  confirmPasswordRules,
  nameRules,
  assignRolesDialogOpen,
  assignRolesLoading,
  selectedUser,
  detailsDialogOpen,
  deleteUser,
  toggleStatus,
  forcePasswordChange,
  exportPdf,
  exportExcel,
  onPageChange,
  onViewDetails,
  onAdd,
  onEditUser,
  onOpenAssignRoles,
  handleAssignRoles,
  onSaveUser,
  onAvatarSelected,
  closeDialog
} = useUsersView();
</script>