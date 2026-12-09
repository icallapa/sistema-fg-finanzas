import { ref } from 'vue';
import type { Role, PaginationParams, PaginatedResponse, CreateRoleRequest, UpdateRoleRequest } from '@/models';
import { createDefaultPagination } from '@/models';
import { roleService } from '../services/role.service';
import { handleError, notifySuccess } from '@/core/http/error-handler';

/**
 * Composable para gestión de roles.
 */
export function useRoles() {
  const roles = ref<Role[]>([]);
  const totalRoles = ref(0);
  const pagination = ref<PaginationParams>(createDefaultPagination());
  const loading = ref(false);
  const dialogOpen = ref(false);
  const isEditing = ref(false);
  const editingId = ref<string | null>(null);
  const formLoading = ref(false);

  const form = ref<CreateRoleRequest>({
    name: '',
    description: '',
  });

  async function loadRoles(params?: PaginationParams): Promise<void> {
    loading.value = true;
    try {
      if (params) pagination.value = params;
      const response: PaginatedResponse<Role> = await roleService.getAll(pagination.value);
      roles.value = response.data;
      totalRoles.value = response.total;
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  function openCreate(): void {
    isEditing.value = false;
    editingId.value = null;
    form.value = { name: '', description: '' };
    dialogOpen.value = true;
  }

  function openEdit(role: Role): void {
    isEditing.value = true;
    editingId.value = role.id;
    form.value = { name: role.name, description: role.description ?? '' };
    dialogOpen.value = true;
  }

  async function save(): Promise<boolean> {
    formLoading.value = true;
    try {
      if (isEditing.value && editingId.value) {
        const data: UpdateRoleRequest = { name: form.value.name, description: form.value.description };
        await roleService.update(editingId.value, data);
        notifySuccess('Rol actualizado correctamente');
      } else {
        await roleService.create(form.value);
        notifySuccess('Rol creado correctamente');
      }
      dialogOpen.value = false;
      await loadRoles();
      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    } finally {
      formLoading.value = false;
    }
  }

  async function deleteRole(id: string): Promise<boolean> {
    try {
      await roleService.delete(id);
      notifySuccess('Rol eliminado correctamente');
      await loadRoles();
      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    }
  }

  async function assignPermissions(roleId: string, permissionIds: string[]): Promise<boolean> {
    try {
      await roleService.assignPermissions(roleId, { permissionIds });
      notifySuccess('Permisos asignados correctamente');
      await loadRoles();
      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    }
  }

  async function assignMenus(roleId: string, menuIds: string[]): Promise<boolean> {
    try {
      await roleService.assignMenus(roleId, { menuIds });
      notifySuccess('Menús asignados correctamente');
      await loadRoles();
      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    }
  }

  return {
    roles,
    totalRoles,
    pagination,
    loading,
    dialogOpen,
    isEditing,
    form,
    formLoading,
    loadRoles,
    openCreate,
    openEdit,
    save,
    deleteRole,
    assignPermissions,
    assignMenus,
  };
}
