import { computed } from 'vue';
import { useAuthStore } from '@/core/store/auth.store';
import { SYSTEM_ROLES } from '@/core/constants/auth.constants';

/**
 * Composable global para gestión de permisos y autorizaciones.
 * Implementa la Regla 8 de Frontend: validación centralizada y desacoplada de la vista.
 */
export function useAuthPermissions() {
  const authStore = useAuthStore();

  /**
   * Verifica si el usuario tiene un permiso específico.
   * @param permission Nombre del permiso (ej. 'ventas.crear')
   */
  const can = (permission: string): boolean => {
    return authStore.hasPermission(permission);
  };

  /**
   * Verifica si el usuario tiene alguno de los permisos listados.
   * @param permissions Arreglo de nombres de permisos
   */
  const canAny = (permissions: string[]): boolean => {
    return authStore.hasAnyPermission(permissions);
  };

  /**
   * Verifica si el usuario tiene TODOS los permisos listados.
   * @param permissions Arreglo de nombres de permisos
   */
  const canAll = (permissions: string[]): boolean => {
    if (!authStore.isAuthenticated) return false;
    
    // Bypass para SuperAdmin
    const isSuperAdmin = authStore.userRoles.some(r => r.name === SYSTEM_ROLES.SUPER_ADMIN);
    if (isSuperAdmin) return true;

    return permissions.every((p) => authStore.userPermissions.includes(p));
  };

  /**
   * Verifica si el usuario tiene un rol específico.
   * @param role Nombre del rol
   */
  const hasRole = (role: string): boolean => {
    return authStore.userRoles.some(r => r.name === role);
  };

  return {
    // Computed properties para subscripción reactiva
    userPermissions: computed(() => authStore.userPermissions),
    userRoles: computed(() => authStore.userRoles),
    isAuthenticated: computed(() => authStore.isAuthenticated),
    
    // Métodos de validación
    can,
    canAny,
    canAll,
    hasRole,
  };
}
