import type { BaseEntity } from './base.model';

/**
 * Modelo de usuario que refleja UserResponseDto del backend.
 */
export interface UserRole {
  id: string;
  name: string;
  description: string | null;
}

export interface User extends BaseEntity {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  roles: UserRole[];
  forcePasswordChange?: boolean;
  avatarUrl?: string;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface UpdateUserRequest {
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
}

export interface UpdateStatusRequest {
  isActive: boolean;
}

export interface AssignRolesRequest {
  roleIds: string[];
}

/** Mapper: transforma respuesta raw del backend a modelo frontend */
export function mapToUser(raw: Record<string, unknown>): User {
  return {
    id: raw['id'] as string,
    username: (raw['username'] as string) || '',
    email: raw['email'] as string,
    firstName: raw['firstName'] as string,
    lastName: raw['lastName'] as string,
    isActive: raw['isActive'] as boolean,
    roles: (raw['roles'] as UserRole[]) || [],
    createdAt: raw['createdAt'] as string,
    updatedAt: raw['updatedAt'] as string,
    deletedAt: (raw['deletedAt'] as string) || null,
    createdBy: (raw['createdBy'] as string) || null,
    updatedBy: (raw['updatedBy'] as string) || null,
    deletedBy: (raw['deletedBy'] as string) || null,
    avatarUrl: (raw['avatarUrl'] as string) || undefined,
  };
}
