import { useAuthStore } from '../store/auth.store';

/**
 * Composable para gestionar permisos en componentes de Vue.
 * Permite verificar si el usuario tiene acceso a recursos específicos.
 */
export function usePermissions() {
  const authStore = useAuthStore();

  /**
   * Verifica si el usuario tiene un permiso específico.
   * @param permission Slug del permiso (ej: 'users:create')
   */
  const can = (permission: string): boolean => {
    return authStore.hasPermission(permission);
  };

  /**
   * Verifica si el usuario tiene CUALQUIERA de los permisos listados.
   * @param permissions Array de slugs
   */
  const canAny = (permissions: string[]): boolean => {
    return authStore.hasAnyPermission(permissions);
  };

  /**
   * Verifica si el usuario tiene TODOS los permisos listados.
   */
  const canAll = (permissions: string[]): boolean => {
    return permissions.every(p => authStore.hasPermission(p));
  };

  return {
    can,
    canAny,
    canAll,
    userPermissions: authStore.userPermissions,
  };
}
