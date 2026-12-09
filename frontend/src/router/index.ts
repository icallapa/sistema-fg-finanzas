import { defineRouter } from '#q-app';
import { createRouter, createMemoryHistory, createWebHistory, createWebHashHistory } from 'vue-router';
import type { Router } from 'vue-router';
import type { Pinia } from 'pinia';
import routes from './routes';
import { useAuthStore } from '@/core/store/auth.store';
import { useMenuStore } from '@/core/store/menu.store';
import { SYSTEM_ROLES } from '@/core/constants/auth.constants';

function setupGuards(Router: Router, store: Pinia): void {
  /**
   * Auth Guard — verifica que el usuario esté autenticado.
   */
  Router.beforeEach((to) => {
    const authStore = useAuthStore(store);

    // Permitir acceso a login si no está autenticado
    if (to.meta.requiresAuth !== false && !authStore.isAuthenticated) {
      return {
        path: '/login',
        query: { redirect: to.fullPath },
      };
    }

    if (authStore.isAuthenticated) {
      // Si debe cambiar password y NO va a la página de cambio de password
      if (authStore.mustChangePassword && to.path !== '/force-change-password') {
        return { path: '/force-change-password' };
      }

      // Si NO debe cambiar password pero intenta ir a la página de cambio
      if (!authStore.mustChangePassword && to.path === '/force-change-password') {
        return { path: '/' };
      }

      // Evitar que usuarios autenticados vayan a /login
      if (to.path === '/login') {
        return { path: '/' };
      }
    }
  });

  /**
   * Permission Guard — verifica permisos por ruta.
   */
  Router.beforeEach((to) => {
    const authStore = useAuthStore(store);
    const requiredPermissions = to.meta.permissions as string[] | undefined;

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return;
    }

    if (authStore.hasAnyPermission(requiredPermissions)) {
      return;
    }

    return { path: '/unauthorized' };
  });

  /**
   * Menu Guard — verifica que la ruta que intenta acceder esté en sus menús asignados.
   */
  Router.beforeEach(async (to) => {
    const authStore = useAuthStore(store);
    const menuStore = useMenuStore(store);

    // Solo validar si está autenticado y no es una ruta básica/error
    const isBasicRoute = ['/', '/login', '/unauthorized', '/force-change-password', '/sessions', '/profile'].includes(to.path);
    
    if (authStore.isAuthenticated && !isBasicRoute) {
      // Asegurar que los menús estén cargados
      if (!menuStore.loaded) {
        await menuStore.loadMenus();
      }

      // Si es SuperAdmin, tiene acceso total
      const isSuperAdmin = authStore.userRoles.some(r => r.name === SYSTEM_ROLES.SUPER_ADMIN);
      if (isSuperAdmin) {
        return;
      }

      // Verificar si el path existe en la lista de menús (recursivo)
      const checkAccess = (menus: any[], path: string): boolean => {
        for (const m of menus) {
          // Si el path coincide o es subruta del menú (ej: /users/create -> /users)
          if (m.route && (path === m.route || path.startsWith(`${m.route}/`))) {
            return true;
          }
          if (m.children && checkAccess(m.children, path)) {
            return true;
          }
        }
        return false;
      };

      if (!checkAccess(menuStore.menus, to.path)) {
        console.warn(`Acceso denegado a ruta no asignada: ${to.path}`);
        return { path: '/unauthorized' };
      }
    }
  });
}

export default defineRouter(function ({ store }) {
  const createHistory = import.meta.env.QUASAR_SERVER
    ? createMemoryHistory
    : (import.meta.env.QUASAR_VUE_ROUTER_MODE === 'history' || import.meta.env.VUE_ROUTER_MODE === 'history')
      ? createWebHistory
      : createWebHashHistory;

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE || import.meta.env.VUE_ROUTER_BASE || '/'),
  });

  // Registrar guards con acceso al store de Pinia
  setupGuards(Router, store);

  return Router;
});
