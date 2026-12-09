import { apiClient } from '@/core/http/api.client';
import type { LoginRequest, AuthResponse } from '@/models';

/**
 * Servicio de autenticación — consume endpoints /auth/*.
 */
export class AuthService {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return response.data;
  }

  async refresh(refreshToken: string): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/refresh', {
      refreshToken,
    });
    return response.data;
  }

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  }

  async getProfile(): Promise<AuthResponse['user']> {
    const response = await apiClient.get<AuthResponse['user']>('/auth/profile');
    return response.data;
  }
}

export const authService = new AuthService();
