import type { RouteRecordRaw } from 'vue-router';

// Rutas de autenticación pública / especial (sin MainLayout)
export const authRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      {
        path: '',
        name: 'login',
        component: () => import('@/modules/authentication/auth/views/LoginView.vue'),
        meta: { requiresAuth: false },
      },
      {
        path: 'forgot-password',
        name: 'forgot-password',
        component: () => import('@/modules/authentication/auth/views/ForgotPasswordView.vue'),
        meta: { requiresAuth: false },
      },
      {
        path: 'reset-password',
        name: 'reset-password',
        component: () => import('@/modules/authentication/auth/views/ResetPasswordView.vue'),
        meta: { requiresAuth: false },
      },
    ],
  },
  {
    path: '/force-change-password',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      {
        path: '',
        name: 'force-change-password',
        component: () => import('@/modules/authentication/auth/views/ForceChangePasswordView.vue'),
        meta: { requiresAuth: true, skipForcePasswordCheck: true },
      },
    ],
  },
];

// Rutas administrativas protegidas (dentro de MainLayout)
export const adminRoutes: RouteRecordRaw[] = [
  {
    path: 'users',
    name: 'users',
    component: () => import('@/modules/authentication/users/views/UsersView.vue'),
    meta: { permissions: ['usuarios:view'] },
  },
  {
    path: 'roles',
    name: 'roles',
    component: () => import('@/modules/authentication/roles/views/RolesView.vue'),
    meta: { permissions: ['roles:view'] },
  },
  {
    path: 'permissions',
    name: 'permissions',
    component: () => import('@/modules/authentication/permissions/views/PermissionsView.vue'),
    meta: { permissions: ['permisos:view'] },
  },
  {
    path: 'sessions',
    name: 'sessions',
    component: () => import('@/modules/authentication/auth/views/SessionsView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: 'profile',
    name: 'profile',
    component: () => import('@/modules/authentication/auth/views/ProfileView.vue'),
    meta: { requiresAuth: true },
  },
];
