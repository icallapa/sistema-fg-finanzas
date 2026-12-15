import type { BaseEntity } from './base.model';

export type AuthorizationModule =
  | 'CONTABILIDAD'
  | 'CAJA'
  | 'CREDITOS'
  | 'AHORROS'
  | 'DPF'
  | 'TESORERIA'
  | 'ADMINISTRACION';

export type AuthorizationStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'EXPIRED';

export interface AuthorizationUserSummary {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  userType?: string;
  maxApprovalAmount?: number;
}

export interface AuthorizationBranchSummary {
  id: string;
  code: string;
  name: string;
}

export interface AuthorizationRequest extends BaseEntity {
  authorizationNumber?: string | null;
  module: AuthorizationModule;
  operationType: string;
  operationReference?: string | null;
  title: string;
  description?: string | null;
  clientReference?: string | null;
  currency: string;
  amount: number;
  exchangeRate?: number | null;
  status: AuthorizationStatus;
  branchId?: string | null;
  branch?: AuthorizationBranchSummary | null;
  requestedById: string;
  requestedBy?: AuthorizationUserSummary;
  assignedAuthorizerId?: string | null;
  assignedAuthorizer?: AuthorizationUserSummary | null;
  authorizedById?: string | null;
  authorizedBy?: AuthorizationUserSummary | null;
  authorizedAt?: string | null;
  rejectionReason?: string | null;
}

export interface CreateAuthorizationPayload {
  module: AuthorizationModule;
  operationType: string;
  operationReference?: string;
  title: string;
  description?: string;
  clientReference?: string;
  currency?: string;
  amount: number;
  exchangeRate?: number;
  branchId?: string;
  assignedAuthorizerId?: string;
}

export interface DecideAuthorizationPayload {
  decision: 'APPROVED' | 'REJECTED';
  supervisorPassword: string;
  rejectionReason?: string;
}

export interface ReassignAuthorizerPayload {
  assignedAuthorizerId: string;
  reason?: string;
}
