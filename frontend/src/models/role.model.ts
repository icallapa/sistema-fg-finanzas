import type { BaseEntity } from './base.model';
import type { Permission } from './permission.model';
import type { Menu } from './menu.model';

/**
 * Modelo de rol que refleja la entidad Role del backend.
 */
export interface Role extends BaseEntity {
  name: string;
  description: string | null;
  permissions: Permission[];
  menus?: Menu[];
}

export interface CreateRoleRequest {
  name: string;
  description?: string;
}

export interface UpdateRoleRequest {
  name?: string;
  description?: string;
}

export interface AssignPermissionsRequest {
  permissionIds: string[];
}

export interface AssignMenusRequest {
  menuIds: string[];
}
