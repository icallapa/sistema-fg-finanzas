import { ref } from 'vue';
import type { User, PaginationParams, PaginatedResponse } from '@/models';
import { createDefaultPagination } from '@/models';
import { userService } from '../services/user.service';
import { handleError, notifySuccess } from '@/core/http/error-handler';

/**
 * Composable para gestión de usuarios.
 * Encapsula carga, paginación y operaciones CRUD.
 */
export function useUsers() {
  const users = ref<User[]>([]);
  const totalUsers = ref(0);
  const pagination = ref<PaginationParams>(createDefaultPagination());
  const loading = ref(false);

  async function loadUsers(params?: PaginationParams): Promise<void> {
    loading.value = true;
    try {
      if (params) {
        pagination.value = params;
      }
      const response: PaginatedResponse<User> = await userService.getAll(pagination.value);
      users.value = response.data;
      totalUsers.value = response.total;
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  async function deleteUser(id: string): Promise<boolean> {
    try {
      await userService.delete(id);
      notifySuccess('Usuario eliminado correctamente');
      await loadUsers();
      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    }
  }

  async function toggleStatus(user: User): Promise<boolean> {
    try {
      await userService.updateStatus(user.id, { isActive: !user.isActive });
      notifySuccess(
        user.isActive ? 'Usuario desactivado' : 'Usuario activado',
      );
      await loadUsers();
      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    }
  }

  async function assignRolesToUser(id: string, roleIds: string[]): Promise<boolean> {
    try {
      await userService.assignRoles(id, { roleIds });
      notifySuccess('Roles asignados correctamente');
      await loadUsers();
      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    }
  }

  async function assignBranchesToUser(id: string, branchIds: string[]): Promise<boolean> {
    try {
      await userService.assignBranches(id, branchIds);
      notifySuccess('Agencias autorizadas actualizadas correctamente');
      await loadUsers();
      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    }
  }

  async function forcePasswordChange(id: string, tempPassword: string): Promise<boolean> {
    try {
      await userService.forcePasswordChange(id, tempPassword);
      notifySuccess('Contraseña temporal asignada y se requirió cambio de contraseña');
      await loadUsers();
      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    }
  }

  async function unlockUser(id: string, reason?: string): Promise<boolean> {
    try {
      await userService.unlockUser(id, reason);
      notifySuccess('Cuenta de usuario desbloqueada correctamente');
      await loadUsers();
      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    }
  }

  return {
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
    unlockUser,
  };
}
