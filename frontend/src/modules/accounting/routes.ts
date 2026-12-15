import type { RouteRecordRaw } from 'vue-router';

export const accountingRoutes: RouteRecordRaw[] = [
  {
    path: 'accounting/accounts',
    name: 'accounting-accounts',
    component: () => import('@/modules/accounting/views/AccountsView.vue'),
    meta: { permissions: ['contabilidad:view'] },
  },
  {
    path: 'accounting/currencies',
    name: 'accounting-currencies',
    component: () => import('@/modules/accounting/views/CurrenciesView.vue'),
    meta: { permissions: ['contabilidad:view'] },
  },
  {
    path: 'accounting/fiscal-years',
    name: 'accounting-fiscal-years',
    component: () => import('@/modules/accounting/views/FiscalYearsView.vue'),
    meta: { permissions: ['contabilidad:view'] },
  },
  {
    path: 'accounting/parameters',
    name: 'accounting-parameters',
    component: () => import('@/modules/accounting/views/AccountingParametersView.vue'),
    meta: { permissions: ['contabilidad:view'] },
  },
  {
    path: 'accounting/vouchers',
    name: 'accounting-vouchers',
    component: () => import('@/modules/accounting/views/VouchersView.vue'),
    meta: { permissions: ['contabilidad:view'] },
  },
  {
    path: 'accounting/templates',
    name: 'accounting-templates',
    component: () => import('@/modules/accounting/views/OperationTemplatesView.vue'),
    meta: { permissions: ['contabilidad:view'] },
  },
  {
    path: 'accounting/books',
    name: 'accounting-books',
    component: () => import('@/modules/accounting/views/AccountingBooksView.vue'),
    meta: { permissions: ['contabilidad:view_reports'] },
  },
  {
    path: 'accounting/statements',
    name: 'accounting-statements',
    component: () => import('@/modules/accounting/views/FinancialStatementsView.vue'),
    meta: { permissions: ['contabilidad:view_reports'] },
  },
  {
    path: 'accounting/processes',
    name: 'accounting-processes',
    component: () => import('@/modules/accounting/views/ProcessesView.vue'),
    meta: { permissions: ['contabilidad:view'] },
  },
];
