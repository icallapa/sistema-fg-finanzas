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
  {
    path: 'branches',
    name: 'branches',
    component: () => import('@/modules/administration/branches/views/BranchesView.vue'),
    meta: { permissions: ['agencias:view'] },
  },
  {
    path: 'authorizations',
    name: 'authorizations',
    component: () =>
      import('@/modules/administration/authorizations/views/AuthorizationsView.vue'),
    meta: { permissions: ['autorizaciones:view'] },
  },
  {
    path: 'holidays',
    name: 'holidays',
    component: () => import('@/modules/administration/holidays/views/HolidaysView.vue'),
    meta: { permissions: ['feriados:view'] },
  },
  {
    path: 'admin-sessions',
    name: 'admin-sessions',
    component: () =>
      import('@/modules/administration/sessions/views/AdminSessionsView.vue'),
    meta: { permissions: ['sesiones:view'] },
  },
];
