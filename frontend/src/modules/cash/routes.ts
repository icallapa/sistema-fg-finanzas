import type { RouteRecordRaw } from 'vue-router';

export const cashRoutes: RouteRecordRaw[] = [
  {
    path: 'cash/parameters',
    name: 'cash-parameters',
    component: () => import('@/modules/cash/views/CashParametersView.vue'),
    meta: { permissions: ['cajas:view'] },
  },
  {
    path: 'cash/registers',
    name: 'cash-registers',
    component: () => import('@/modules/cash/views/CashRegistersView.vue'),
    meta: { permissions: ['cajas:view'] },
  },
  {
    path: 'cash/operations',
    name: 'cash-operations',
    component: () => import('@/modules/cash/views/CashOperationsView.vue'),
    meta: { permissions: ['cajas:view'] },
  },
  {
    path: 'cash/reconciliation',
    name: 'cash-reconciliation',
    component: () => import('@/modules/cash/views/CashReconciliationView.vue'),
    meta: { permissions: ['cajas:view'] },
  },
  {
    path: 'cash/closing',
    name: 'cash-closing',
    component: () => import('@/modules/cash/views/CashClosingView.vue'),
    meta: { permissions: ['cajas:view'] },
  },
  {
    path: 'cash/orders',
    name: 'cash-orders',
    component: () => import('@/modules/cash/views/CashOrdersView.vue'),
    meta: { permissions: ['cajas:view'] },
  },
  {
    path: 'cash/reports',
    name: 'cash-reports',
    component: () => import('@/modules/cash/views/CashReportsView.vue'),
    meta: { permissions: ['cajas:view'] },
  },
];
