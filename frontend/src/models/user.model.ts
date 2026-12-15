import type { BaseEntity } from './base.model';
import type { Branch } from './branch.model';

export type UserType = 'ADMIN' | 'SUPERVISOR' | 'OPERATOR' | 'CASHIER' | 'AUDITOR';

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
  isLocked?: boolean;
  failedLoginAttempts?: number;
  lockedAt?: string | null;
  lockedReason?: string | null;
  roles: UserRole[];
  forcePasswordChange?: boolean;
  avatarUrl?: string;
  allowedIp?: string | null;
  code?: string | null;
  birthDate?: string | null;
  address?: string | null;
  phone?: string | null;
  internalPhone?: string | null;
  userType?: UserType;
  branchId?: string | null;
  branch?: Branch | null;
  authorizedBranches?: Branch[];
  cashRegisterNumber?: string | null;
  depositLimit?: number;
  withdrawalLimit?: number;
  maxApprovalAmount?: number;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  allowedIp?: string | null;
  code?: string | null;
  phone?: string | null;
  internalPhone?: string | null;
  address?: string | null;
  userType?: UserType;
  branchId?: string | null;
  cashRegisterNumber?: string | null;
  depositLimit?: number;
  withdrawalLimit?: number;
  maxApprovalAmount?: number;
}

export interface UpdateUserRequest {
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  allowedIp?: string | null;
  code?: string | null;
  phone?: string | null;
  internalPhone?: string | null;
  address?: string | null;
  userType?: UserType;
  branchId?: string | null;
  cashRegisterNumber?: string | null;
  depositLimit?: number;
  withdrawalLimit?: number;
  maxApprovalAmount?: number;
}

export interface UpdateStatusRequest {
  isActive: boolean;
  reason?: string;
}

export interface UserStatusHistory {
  id: string;
  userId: string;
  previousStatus: 'ACTIVE' | 'INACTIVE' | 'LOCKED';
  newStatus: 'ACTIVE' | 'INACTIVE' | 'LOCKED';
  reason: string | null;
  changedByUserId: string | null;
  createdAt: string;
  createdBy: string | null;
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
    isLocked: Boolean(raw['isLocked']),
    failedLoginAttempts: Number(raw['failedLoginAttempts'] ?? 0),
    lockedAt: (raw['lockedAt'] as string | null) ?? null,
    lockedReason: (raw['lockedReason'] as string | null) ?? null,
    roles: (raw['roles'] as UserRole[]) || [],
    createdAt: raw['createdAt'] as string,
    updatedAt: raw['updatedAt'] as string,
    deletedAt: (raw['deletedAt'] as string) || null,
    createdBy: (raw['createdBy'] as string) || null,
    updatedBy: (raw['updatedBy'] as string) || null,
    deletedBy: (raw['deletedBy'] as string) || null,
    avatarUrl: (raw['avatarUrl'] as string) || undefined,
    allowedIp: (raw['allowedIp'] as string | null) ?? null,
    code: (raw['code'] as string | null) ?? null,
    phone: (raw['phone'] as string | null) ?? null,
    internalPhone: (raw['internalPhone'] as string | null) ?? null,
    address: (raw['address'] as string | null) ?? null,
    userType: (raw['userType'] as UserType) || 'OPERATOR',
    branchId: (raw['branchId'] as string | null) ?? null,
    branch: (raw['branch'] as Branch | null) ?? null,
    authorizedBranches: (raw['authorizedBranches'] as Branch[]) || [],
    cashRegisterNumber: (raw['cashRegisterNumber'] as string | null) ?? null,
    depositLimit: Number(raw['depositLimit'] ?? 0),
    withdrawalLimit: Number(raw['withdrawalLimit'] ?? 0),
    maxApprovalAmount: Number(raw['maxApprovalAmount'] ?? 0),
  };
}
