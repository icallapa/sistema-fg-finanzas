import { apiClient } from '@/core/http/api.client';

export interface Setup2FAResponse {
  secret: string;
  qrCodeDataUrl: string;
}

export const twoFactorService = {
  async generate(): Promise<Setup2FAResponse> {
    const response = await apiClient.get<Setup2FAResponse>('/auth/2fa/generate');
    return response.data;
  },

  async turnOn(code: string, secret: string): Promise<{ backupCodes: string[] }> {
    const response = await apiClient.post<{ backupCodes: string[] }>('/auth/2fa/turn-on', {
      code,
      secret,
    });
    return response.data;
  },

  async turnOff(): Promise<void> {
    await apiClient.post('/auth/2fa/turn-off');
  },
};
