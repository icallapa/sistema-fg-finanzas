import type { RouteRecordRaw } from 'vue-router';

// Rutas de administración y control (dentro de MainLayout)
export const administrationRoutes: RouteRecordRaw[] = [
  {
    path: '',
    name: 'dashboard',
    component: () => import('@/modules/administration/dashboard/views/DashboardView.vue'),
  },
  {
    path: 'audit',
    name: 'audit',
    component: () => import('@/modules/administration/audit/views/AuditView.vue'),
    meta: { permissions: ['audit:view'] },
  },
  {
    path: 'configuration',
    name: 'configuration',
    component: () => import('@/modules/administration/configurations/views/ConfigurationsView.vue'),
    meta: { permissions: ['configuracion:view'] },
  },
];
