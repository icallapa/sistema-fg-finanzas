import { apiClient } from '@/core/http/api.client';
import type {
  AuthorizationRequest,
  AuthorizationUserSummary,
  CreateAuthorizationPayload,
  DecideAuthorizationPayload,
  PaginatedResponse,
  PaginationParams,
  ReassignAuthorizerPayload,
} from '@/models';

export interface AuthorizationQueryParams extends PaginationParams {
  status?: string;
  module?: string;
  branchId?: string;
}

class AuthorizationService {
  private readonly basePath = '/authorizations';

  async getAll(params: AuthorizationQueryParams): Promise<PaginatedResponse<AuthorizationRequest>> {
    const response = await apiClient.get<PaginatedResponse<AuthorizationRequest>>(this.basePath, {
      params,
    });
    return response.data;
  }

  async getSupervisors(): Promise<AuthorizationUserSummary[]> {
    const response = await apiClient.get<AuthorizationUserSummary[]>(
      `${this.basePath}/supervisors`,
    );
    return response.data;
  }

  async create(payload: CreateAuthorizationPayload): Promise<AuthorizationRequest> {
    const response = await apiClient.post<AuthorizationRequest>(this.basePath, payload);
    return response.data;
  }

  async decide(id: string, payload: DecideAuthorizationPayload): Promise<AuthorizationRequest> {
    const response = await apiClient.patch<AuthorizationRequest>(
      `${this.basePath}/${id}/decide`,
      payload,
    );
    return response.data;
  }

  async reassign(id: string, payload: ReassignAuthorizerPayload): Promise<AuthorizationRequest> {
    const response = await apiClient.patch<AuthorizationRequest>(
      `${this.basePath}/${id}/reassign`,
      payload,
    );
    return response.data;
  }
}

export const authorizationService = new AuthorizationService();
