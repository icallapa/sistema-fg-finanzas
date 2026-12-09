import { BaseService } from '@/core/services/base.service';
import { apiClient } from '@/core/http/api.client';
import type {
  User,
  CreateUserRequest,
  UpdateUserRequest,
  UpdateStatusRequest,
  AssignRolesRequest,
} from '@/models';

/**
 * Servicio de usuarios — extiende BaseService con operaciones específicas.
 */
class UserService extends BaseService<User, CreateUserRequest, UpdateUserRequest> {
  constructor() {
    super('/users');
  }
  
  async update(id: string, data: UpdateUserRequest): Promise<User> {
    const response = await apiClient.patch<User>(`${this.basePath}/${id}`, data);
    return response.data;
  }

  async updateStatus(id: string, data: UpdateStatusRequest): Promise<User> {
    const response = await apiClient.patch<User>(`${this.basePath}/${id}/status`, data);
    return response.data;
  }

  async assignRoles(id: string, data: AssignRolesRequest): Promise<User> {
    const response = await apiClient.post<User>(`${this.basePath}/${id}/roles`, data);
    return response.data;
  }

  async forcePasswordChange(id: string, tempPassword: string): Promise<User> {
    const response = await apiClient.patch<User>(`${this.basePath}/${id}/force-password-change`, { tempPassword });
    return response.data;
  }
}

export const userService = new UserService();
