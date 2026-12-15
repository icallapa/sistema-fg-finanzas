import { apiClient } from '@/core/http/api.client';
import type { PaginatedResponse, PaginationParams } from '@/models';

export interface AdminActiveSession {
  id: string;
  userId: string;
  ipAddress: string | null;
  userAgent: string | null;
  lastActivityAt: string;
  expiresAt: string;
  createdAt: string;
  user?: {
    id: string;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    userType?: string;
    branch?: {
      id: string;
      code: string;
      name: string;
    } | null;
  };
}

class AdminSessionService {
  private readonly basePath = '/sessions/admin';

  async getAllActive(params: PaginationParams): Promise<PaginatedResponse<AdminActiveSession>> {
    const response = await apiClient.get<PaginatedResponse<AdminActiveSession>>(this.basePath, {
      params,
    });
    return response.data;
  }

  async revokeSession(sessionId: string): Promise<void> {
    await apiClient.post(`${this.basePath}/session/${sessionId}/revoke`);
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await apiClient.post(`${this.basePath}/${userId}/revoke-all`);
  }
}

export const adminSessionService = new AdminSessionService();
