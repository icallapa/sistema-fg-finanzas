import { defineBoot } from '#q-app';
import { registerAuthStore } from '@/core/http/api.client';
import { useAuthStore } from '@/core/store/auth.store';
import { useMenuStore } from '@/core/store/menu.store';

/**
 * Boot file de Axios.
 * Registra el auth store en el cliente HTTP para que los interceptores
 * puedan acceder a los tokens de autenticación.
 */
export default defineBoot(async ({ store }) => {
  const authStore = useAuthStore(store);
  const menuStore = useMenuStore(store);

  registerAuthStore(() => {
    return {
      accessToken: authStore.accessToken,
      refreshToken: authStore.refreshToken,
      setTokens: authStore.setTokens,
      logout: authStore.logout,
    };
  });

  // Intentar restaurar sesión antes de que el router tome control
  await authStore.initAuth();

  // Si se restauró la sesión, cargar los menús correspondientes
  if (authStore.isAuthenticated) {
    await menuStore.loadMenus();
  }
});
