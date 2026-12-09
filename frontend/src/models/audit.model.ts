import type { BaseEntity } from './base.model';
import type { User } from './user.model';

/**
 * Modelo de log de auditoría que refleja AuditLog del backend.
 */
export enum AuditAction {
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  REFRESH = 'REFRESH',
  ACCESS = 'ACCESS',
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
}

export interface AuditLog extends BaseEntity {
  userId: string | null;
  user?: User | null;
  action: AuditAction;
  resource: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  metadata: Record<string, unknown> | null;
}

export interface AuditFilters {
  userId?: string;
  action?: AuditAction;
}
