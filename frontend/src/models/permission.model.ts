import type { BaseEntity } from './base.model';

/**
 * Modelo de permiso que refleja la entidad Permission del backend.
 */
export interface Permission extends BaseEntity {
  name: string;
  description: string | null;
  resource: string;
  action: string;
}

export interface CreatePermissionRequest {
  name: string;
  description?: string;
}

export interface UpdatePermissionRequest {
  name?: string;
  description?: string;
}
