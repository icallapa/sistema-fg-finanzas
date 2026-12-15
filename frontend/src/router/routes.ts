import type { RouteRecordRaw } from 'vue-router';
import { authRoutes, adminRoutes } from '@/modules/authentication/routes';
import { administrationRoutes } from '@/modules/administration/routes';
import { accountingRoutes } from '@/modules/accounting/routes';
import { cashRoutes } from '@/modules/cash/routes';

/**
 * Definición de rutas con lazy loading por módulo.
 * Cada ruta protegida declara meta.requiresAuth y opcionalmente meta.permissions.
 */
const routes: RouteRecordRaw[] = [
  // ---- Auth Routes (sin sidebar) ----
  ...authRoutes,

  // ---- Main App Routes (con sidebar) ----
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      // Integración de rutas del módulo administration
      ...administrationRoutes,
      
      // Integración de rutas del módulo authentication
      ...adminRoutes,

      // Integración de rutas del módulo contabilidad
      ...accountingRoutes,

      // Integración de rutas del módulo cajas
      ...cashRoutes,
    ],
  },

  // ---- Error Pages ----
  {
    path: '/unauthorized',
    name: 'unauthorized',
    component: () => import('@/pages/UnauthorizedPage.vue'),
    meta: { requiresAuth: false },
  },

  // 404 — siempre al final
  {
    path: '/:catchAll(.*)*',
    name: 'not-found',
    component: () => import('@/pages/NotFoundPage.vue'),
    meta: { requiresAuth: false },
  },
];

export default routes;
