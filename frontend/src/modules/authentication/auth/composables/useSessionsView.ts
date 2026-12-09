import { onMounted } from 'vue';
import { useSessions } from './useSessions';
import { date } from 'quasar';

export function useSessionsView() {
  const { 
    sessions, 
    loading, 
    loadSessions, 
    revokeSession, 
    revokeAllOtherSessions,
    parseUserAgent 
  } = useSessions();

  onMounted(() => {
    loadSessions();
  });

  function formatDate(d: string) {
    return date.formatDate(d, 'DD/MM/YYYY HH:mm');
  }

  return {
    sessions,
    loading,
    revokeSession,
    revokeAllOtherSessions,
    parseUserAgent,
    formatDate
  };
}
