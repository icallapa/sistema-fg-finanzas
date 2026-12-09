import { BaseService } from '@/core/services/base.service';
import type { Permission, CreatePermissionRequest, UpdatePermissionRequest } from '@/models';

/**
 * Servicio de permisos.
 */
class PermissionService extends BaseService<Permission, CreatePermissionRequest, UpdatePermissionRequest> {
  constructor() {
    super('/permissions');
  }
}

export const permissionService = new PermissionService();
