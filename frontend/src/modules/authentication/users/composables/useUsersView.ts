import { ref, onMounted } from 'vue';
import { apiClient } from '@/core/http/api.client';
import { useUsers } from './useUsers';
import { useUserForm } from './useUserForm';
import type { User } from '@/models';

export function useUsersView() {
  const {
    users,
    totalUsers,
    pagination,
    loading,
    loadUsers,
    deleteUser,
    toggleStatus,
    assignRolesToUser,
    assignBranchesToUser,
    forcePasswordChange,
    unlockUser
  } = useUsers();

  const {
    form,
    avatarPreview,
    isEditing,
    loading: formLoading,
    dialogOpen,
    dialogTitle,
    usernameRules,
    emailRules,
    passwordRules,
    confirmPasswordRules,
    nameRules,
    allowedIpRules,
    openCreate,
    openEdit,
    save,
    onAvatarSelected,
    closeDialog,
  } = useUserForm();

  const assignRolesDialogOpen = ref(false);
  const assignRolesLoading = ref(false);
  const assignBranchesDialogOpen = ref(false);
  const assignBranchesLoading = ref(false);
  const selectedUser = ref<User | null>(null);
  const detailsDialogOpen = ref(false);

  // Export states
  const exportPdfLoading = ref(false);
  const exportExcelLoading = ref(false);

  async function exportPdf() {
    exportPdfLoading.value = true;
    try {
      const response = await apiClient.get('/reports/administration/users/pdf', {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'reporte_usuarios.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error: any) {
      console.error('Error exportando PDF:', error);
    } finally {
      exportPdfLoading.value = false;
    }
  }

  async function exportExcel() {
    exportExcelLoading.value = true;
    try {
      const response = await apiClient.get('/reports/administration/users/excel', {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'reporte_usuarios.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error: any) {
      console.error('Error exportando Excel:', error);
    } finally {
      exportExcelLoading.value = false;
    }
  }

  function onPageChange(params: any): void {
    loadUsers(params);
  }

  function onViewDetails(user: User): void {
    selectedUser.value = user;
    detailsDialogOpen.value = true;
  }

  function onAdd(): void {
    openCreate();
  }

  function onEditUser(user: User): void {
    openEdit(user);
  }

  function onOpenAssignRoles(user: User): void {
    selectedUser.value = user;
    assignRolesDialogOpen.value = true;
  }

  function onOpenAssignBranches(user: User): void {
    selectedUser.value = user;
    assignBranchesDialogOpen.value = true;
  }

  async function handleAssignRoles(roleIds: string[]): Promise<void> {
    if (!selectedUser.value) return;
    assignRolesLoading.value = true;
    const success = await assignRolesToUser(selectedUser.value.id, roleIds);
    if (success) {
      assignRolesDialogOpen.value = false;
    }
    assignRolesLoading.value = false;
  }

  async function handleAssignBranches(branchIds: string[]): Promise<void> {
    if (!selectedUser.value) return;
    assignBranchesLoading.value = true;
    const success = await assignBranchesToUser(selectedUser.value.id, branchIds);
    if (success) {
      assignBranchesDialogOpen.value = false;
    }
    assignBranchesLoading.value = false;
  }

  async function onSaveUser(): Promise<void> {
    const success = await save();
    if (success) {
      await loadUsers();
    }
  }

  onMounted(() => {
    loadUsers();
  });

  return {
    // State from useUsers
    users,
    totalUsers,
    pagination,
    loading,
    
    // State from useUserForm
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
    allowedIpRules,
    
    // View state
    assignRolesDialogOpen,
    assignRolesLoading,
    assignBranchesDialogOpen,
    assignBranchesLoading,
    selectedUser,
    detailsDialogOpen,
    exportPdfLoading,
    exportExcelLoading,
    
    // Actions
    deleteUser,
    toggleStatus,
    forcePasswordChange,
    unlockUser,
    exportPdf,
    exportExcel,
    onPageChange,
    onViewDetails,
    onAdd,
    onEditUser,
    onOpenAssignRoles,
    onOpenAssignBranches,
    handleAssignRoles,
    handleAssignBranches,
    onSaveUser,
    onAvatarSelected,
    closeDialog
  };
}
