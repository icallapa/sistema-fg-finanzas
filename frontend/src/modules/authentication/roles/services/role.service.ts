import { BaseService } from '@/core/services/base.service';
import { apiClient } from '@/core/http/api.client';
import type { Role, CreateRoleRequest, UpdateRoleRequest, AssignPermissionsRequest, AssignMenusRequest } from '@/models';

/**
 * Servicio de roles — extiende BaseService con asignación de permisos.
 */
class RoleService extends BaseService<Role, CreateRoleRequest, UpdateRoleRequest> {
  constructor() {
    super('/roles');
  }
  
  async update(id: string, data: UpdateRoleRequest): Promise<Role> {
    const response = await apiClient.patch<Role>(`${this.basePath}/${id}`, data);
    return response.data;
  }

  async assignPermissions(id: string, data: AssignPermissionsRequest): Promise<Role> {
    const response = await apiClient.post<Role>(`${this.basePath}/${id}/permissions`, data);
    return response.data;
  }

  async assignMenus(id: string, data: AssignMenusRequest): Promise<Role> {
    const response = await apiClient.post<Role>(`${this.basePath}/${id}/menus`, data);
    return response.data;
  }
}

export const roleService = new RoleService();
