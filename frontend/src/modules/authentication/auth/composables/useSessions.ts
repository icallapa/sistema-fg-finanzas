import { ref } from 'vue';
import { apiClient } from '@/core/http/api.client';
import { handleError, notifySuccess } from '@/core/http/error-handler';

export interface UserSession {
  id: string;
  ipAddress: string;
  userAgent: string;
  isRevoked: boolean;
  createdAt: string;
  isCurrent?: boolean;
  lastActivity?: string;
}

export function useSessions() {
  const sessions = ref<UserSession[]>([]);
  const loading = ref(false);

  async function loadSessions() {
    loading.value = true;
    try {
      const response = await apiClient.get<UserSession[]>('/sessions');
      sessions.value = response.data;
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  async function revokeSession(sessionId: string) {
    try {
      await apiClient.post(`/sessions/${sessionId}/revoke`);
      notifySuccess('Sesión cerrada correctamente');
      
      // Si el usuario cerró su propia sesión actual (poco probable por este medio, pero posible)
      // O simplemente actualizamos la lista
      await loadSessions();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function revokeAllOtherSessions() {
    try {
      await apiClient.post('/sessions/revoke-all');
      notifySuccess('Todas las demás sesiones han sido cerradas');
      await loadSessions();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  // Parse User agent to readable format (simplified)
  function parseUserAgent(ua: string) {
    if (ua.includes('Windows')) return { icon: 'laptop', label: 'Windows PC' };
    if (ua.includes('Android')) return { icon: 'smartphone', label: 'Android Phone' };
    if (ua.includes('iPhone')) return { icon: 'smartphone', label: 'iPhone' };
    if (ua.includes('Macintosh')) return { icon: 'laptop', label: 'MacBook' };
    if (ua.includes('Linux')) return { icon: 'laptop', label: 'Linux PC' };
    return { icon: 'devices', label: 'Dispositivo desconocido' };
  }

  return {
    sessions,
    loading,
    loadSessions,
    revokeSession,
    revokeAllOtherSessions,
    parseUserAgent,
  };
}
