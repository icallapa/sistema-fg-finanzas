import type { NavigationGuardNext, RouteLocationNormalized } from 'vue-router';
import { useAuthStore } from '@/core/store/auth.store';

/**
 * Auth Guard — verifica que el usuario esté autenticado.
 * Redirige a /login si no hay sesión activa.
 */
export function authGuard(
  to: RouteLocationNormalized,
  _from: RouteLocationNormalized,
  next: NavigationGuardNext,
): void {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth !== false && !authStore.isAuthenticated) {
    next({
      path: '/login',
      query: { redirect: to.fullPath },
    });
    return;
  }

  // Si ya está autenticado e intenta ir al login, redirigir al dashboard
  if (to.path === '/login' && authStore.isAuthenticated) {
    next({ path: '/' });
    return;
  }

  next();
}
