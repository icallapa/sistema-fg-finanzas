import type { NavigationGuardNext, RouteLocationNormalized } from 'vue-router';
import { useAuthStore } from '@/core/store/auth.store';

/**
 * Permission Guard — verifica que el usuario tenga los permisos requeridos por la ruta.
 * Las rutas definen permisos requeridos en meta.permissions: string[].
 */
export function permissionGuard(
  to: RouteLocationNormalized,
  _from: RouteLocationNormalized,
  next: NavigationGuardNext,
): void {
  const authStore = useAuthStore();
  const requiredPermissions = to.meta.permissions as string[] | undefined;

  if (!requiredPermissions || requiredPermissions.length === 0) {
    next();
    return;
  }

  if (authStore.hasAnyPermission(requiredPermissions)) {
    next();
    return;
  }

  next({ path: '/unauthorized' });
}
