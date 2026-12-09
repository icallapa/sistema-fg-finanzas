import { ref } from 'vue';
import type { Permission, PaginationParams, PaginatedResponse } from '@/models';
import { createDefaultPagination } from '@/models';
import { permissionService } from '../services/permission.service';
import { handleError } from '@/core/http/error-handler';

/**
 * Composable para gestión de permisos.
 */
export function usePermissions() {
  const permissions = ref<Permission[]>([]);
  const totalPermissions = ref(0);
  const pagination = ref<PaginationParams>(createDefaultPagination());
  const loading = ref(false);

  async function loadPermissions(params?: PaginationParams): Promise<void> {
    loading.value = true;
    try {
      if (params) pagination.value = params;
      const response: PaginatedResponse<Permission> = await permissionService.getAll(pagination.value);
      permissions.value = response.data;
      totalPermissions.value = response.total;
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  return {
    permissions,
    totalPermissions,
    pagination,
    loading,
    loadPermissions,
  };
}
