import { ref, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import type { PaginationParams } from '@/models';
import { createDefaultPagination } from '@/models';
import {
  adminSessionService,
  type AdminActiveSession,
} from '../services/admin-session.service';
import { handleError, notifySuccess } from '@/core/http/error-handler';

export function useAdminSessionsView() {
  const $q = useQuasar();
  const sessions = ref<AdminActiveSession[]>([]);
  const total = ref(0);
  const pagination = ref<PaginationParams>(createDefaultPagination());
  const loading = ref(false);

  const columns = [
    { name: 'actions', label: 'Acciones', field: 'actions', align: 'center' as const },
    { name: 'user', label: 'Usuario / Agencia', field: 'user', align: 'left' as const },
    { name: 'ipAddress', label: 'IP Conexión', field: 'ipAddress', align: 'left' as const },
    { name: 'userAgent', label: 'Dispositivo / Navegador', field: 'userAgent', align: 'left' as const },
    { name: 'lastActivityAt', label: 'Última Actividad', field: 'lastActivityAt', align: 'left' as const },
    { name: 'createdAt', label: 'Inicio de Sesión', field: 'createdAt', align: 'left' as const },
  ];

  async function loadSessions(params?: PaginationParams): Promise<void> {
    loading.value = true;
    try {
      if (params) pagination.value = params;
      const res = await adminSessionService.getAllActive(pagination.value);
      sessions.value = res.data;
      total.value = res.total;
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  function confirmRevokeSession(session: AdminActiveSession): void {
    const userName = session.user
      ? `${session.user.firstName} ${session.user.lastName} (${session.user.username})`
      : session.userId;

    $q.dialog({
      title: 'Expulsar sesión activa',
      message: `¿Desea cerrar inmediatamente la sesión de "${userName}" desde la IP ${session.ipAddress || 'desconocida'}?`,
      cancel: { flat: true, color: 'grey-7' },
      ok: { unelevated: true, color: 'negative', label: 'Expulsar' },
      persistent: true,
    }).onOk(() => {
      void revokeSession(session.id);
    });
  }

  function confirmRevokeAllUser(session: AdminActiveSession): void {
    const userName = session.user
      ? `${session.user.firstName} ${session.user.lastName}`
      : session.userId;

    $q.dialog({
      title: 'Cerrar todas las sesiones del usuario',
      message: `¿Desea revocar TODAS las sesiones activas de "${userName}"?`,
      cancel: { flat: true, color: 'grey-7' },
      ok: { unelevated: true, color: 'deep-orange', label: 'Cerrar todas' },
      persistent: true,
    }).onOk(() => {
      void revokeAllUser(session.userId);
    });
  }

  async function revokeSession(id: string): Promise<void> {
    try {
      await adminSessionService.revokeSession(id);
      notifySuccess('Sesión revocada correctamente');
      await loadSessions();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  async function revokeAllUser(userId: string): Promise<void> {
    try {
      await adminSessionService.revokeAllForUser(userId);
      notifySuccess('Todas las sesiones del usuario fueron cerradas');
      await loadSessions();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  onMounted(() => {
    void loadSessions();
  });

  return {
    sessions,
    total,
    pagination,
    loading,
    columns,
    loadSessions,
    confirmRevokeSession,
    confirmRevokeAllUser,
  };
}
