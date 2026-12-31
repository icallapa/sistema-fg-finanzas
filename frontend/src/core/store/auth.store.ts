import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { LocalStorage } from 'quasar';
import type { AuthUser, LoginRequest, AuthResponse } from '@/models';
import { apiClient } from '@/core/http/api.client';
import { handleError } from '@/core/http/error-handler';
import { SYSTEM_ROLES } from '@/core/constants/auth.constants';

/**
 * Auth Store — Setup Store pattern.
 * Gestiona autenticación, tokens y perfil del usuario.
 * Se utiliza LocalStorage para persistencia de sesión entre recargas (F5).
 */
export const useAuthStore = defineStore('auth', () => {
  // ---- Local Storage Keys ----
  const ACCESS_TOKEN_KEY = 'auth_access_token';
  const REFRESH_TOKEN_KEY = 'auth_refresh_token';
  const USER_KEY = 'auth_user_data';

  const FORCE_PASSWORD_KEY = 'auth_force_password';
  const LOGIN_METHOD_KEY = 'auth_login_method';

  // ---- State ----
  const user = ref<AuthUser | null>(LocalStorage.getItem<AuthUser>(USER_KEY));
  const accessToken = ref<string | null>(LocalStorage.getItem<string>(ACCESS_TOKEN_KEY));
  const refreshTokenValue = ref<string | null>(LocalStorage.getItem<string>(REFRESH_TOKEN_KEY));
  const forcePasswordChange = ref<boolean>(LocalStorage.getItem<boolean>(FORCE_PASSWORD_KEY) || false);
  const loginMethod = ref<'email' | 'username' | null>(
    LocalStorage.getItem<'email' | 'username'>(LOGIN_METHOD_KEY),
  );
  const loading = ref(false);
  const isReady = ref(false);

  // 2FA state (no persistente)
  const requires2FA = ref(false);
  const tempTokenValue = ref<string | null>(null);

  // ---- Getters ----
  const isAuthenticated = computed(() => !!accessToken.value && !!user.value);
  const mustChangePassword = computed(() => forcePasswordChange.value === true);
  const userFullName = computed(() =>
    user.value ? `${user.value.firstName} ${user.value.lastName}` : '',
  );
  const userPermissions = computed(() => user.value?.permissions ?? []);
  const userRoles = computed(() => user.value?.roles ?? []);

  // ---- Actions ----

  /**
   * Establece tokens en memoria e intenta persistirlos.
   */
  function setTokens(access: string, refresh: string): void {
    accessToken.value = access;
    refreshTokenValue.value = refresh;
    LocalStorage.set(ACCESS_TOKEN_KEY, access);
    LocalStorage.set(REFRESH_TOKEN_KEY, refresh);
  }

  /**
   * Login con email y contraseña.
   */
  async function login(credentials: LoginRequest): Promise<boolean> {
    loading.value = true;
    try {
      const method: 'email' | 'username' = credentials.identifier.includes('@')
        ? 'email'
        : 'username';
      loginMethod.value = method;
      LocalStorage.set(LOGIN_METHOD_KEY, method);

      const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
      const data = response.data;

      if (data.requires2FA) {
        requires2FA.value = true;
        tempTokenValue.value = data.tempToken || null;
        return true; // Retornamos true pero el UI debe manejar requires2FA
      }

      user.value = data.user!;
      setTokens(data.accessToken!, data.refreshToken!);
      LocalStorage.set(USER_KEY, data.user);

      if (data.forcePasswordChange) {        forcePasswordChange.value = true;
        LocalStorage.set(FORCE_PASSWORD_KEY, true);
      } else {
        forcePasswordChange.value = false;
        LocalStorage.remove(FORCE_PASSWORD_KEY);
      }

      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Ejecuta el cambio de contraseña obligatorio.
   */
  async function submitForceChangePassword(payload: { newPassword: string; confirmPassword: string }): Promise<boolean> {
    loading.value = true;
    try {
      const response = await apiClient.post<AuthResponse>('/auth/force-change-password', payload);
      const data = response.data;

      user.value = data.user || null;
      setTokens(data.accessToken || '', data.refreshToken || '');
      LocalStorage.set(USER_KEY, data.user);
      
      forcePasswordChange.value = false;
      LocalStorage.remove(FORCE_PASSWORD_KEY);

      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Completa la autenticación 2FA usando el código y el token temporal.
   */
  async function authenticate2FA(code: string): Promise<boolean> {
    if (!tempTokenValue.value) return false;
    loading.value = true;
    try {
      const response = await apiClient.post<AuthResponse>('/auth/2fa/authenticate', {
        tempToken: tempTokenValue.value,
        code,
      });
      const data = response.data;

      user.value = data.user || null;
      setTokens(data.accessToken || '', data.refreshToken || '');
      LocalStorage.set(USER_KEY, data.user);

      requires2FA.value = false;
      tempTokenValue.value = null;

      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Reenvía el código de verificación 2FA al correo usando el token temporal.
   */
  async function resend2FACode(): Promise<boolean> {
    if (!tempTokenValue.value) return false;
    loading.value = true;
    try {
      await apiClient.post('/auth/2fa/resend', {
        tempToken: tempTokenValue.value,
      });
      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Cambia la contraseña voluntariamente desde el perfil.
   */
  async function changePassword(payload: any): Promise<boolean> {
    loading.value = true;
    try {
      await apiClient.post('/auth/change-password', payload);
      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Logout — invalida sesión en backend y limpia estado local.
   */
  async function logout(): Promise<void> {
    try {
      if (accessToken.value) {
        await apiClient.post('/auth/logout');
      }
    } catch {
      // Silently fail — igualmente limpiamos estado
    } finally {
      clearState();
      // Eliminar historial para evitar volver atrás
      window.location.href = '/login';
    }
  }

  /**
   * Carga perfil del usuario autenticado.
   */
  async function loadProfile(): Promise<void> {
    try {
      const response = await apiClient.get<AuthUser>('/auth/profile');
      user.value = response.data;
      LocalStorage.set(USER_KEY, response.data);

      if (response.data.forcePasswordChange) {
        forcePasswordChange.value = true;
        LocalStorage.set(FORCE_PASSWORD_KEY, true);
      } else {
        forcePasswordChange.value = false;
        LocalStorage.remove(FORCE_PASSWORD_KEY);
      }
    } catch (error: unknown) {
      if (refreshTokenValue.value) {
        // Si falla el profile pero hay refresh, el interceptor hará el trabajo
      } else {
        clearState();
        throw error;
      }
    }
  }

  /**
   * Inicialización de sesión al arrancar la app.
   */
  async function initAuth(): Promise<void> {
    if (accessToken.value) {
      try {
        await loadProfile();
      } catch {
        // Si falla con access_token, el interceptor de axios puede intentar el refresh.
        // Si el interceptor también falla, hará el logout.
      }
    } else if (refreshTokenValue.value) {
      // Si solo hay refresh_token, intentamos regenerar access_token
      try {
        const response = await apiClient.post<{ accessToken: string; refreshToken: string }>(
          '/auth/refresh',
          { refreshToken: refreshTokenValue.value },
        );
        setTokens(response.data.accessToken, response.data.refreshToken);
        await loadProfile();
      } catch {
        clearState();
      }
    }
    isReady.value = true;
  }

  /**
   * Verifica si el usuario tiene un permiso específico.
   */
  function hasPermission(permission: string): boolean {
    const isSuperAdmin = userRoles.value.some((r) => r.name === SYSTEM_ROLES.SUPER_ADMIN);
    if (isSuperAdmin) return true;
    return userPermissions.value.includes(permission);
  }

  /**
   * Verifica si el usuario tiene alguno de los permisos dados.
   */
  function hasAnyPermission(permissions: string[]): boolean {
    const isSuperAdmin = userRoles.value.some((r) => r.name === SYSTEM_ROLES.SUPER_ADMIN);
    if (isSuperAdmin) return true;
    return permissions.some((p) => userPermissions.value.includes(p));
  }

  /**
   * Limpia completamente el estado de autenticación.
   */
  function clearState(): void {
    user.value = null;
    accessToken.value = null;
    refreshTokenValue.value = null;
    forcePasswordChange.value = false;
    loginMethod.value = null;
    LocalStorage.remove(ACCESS_TOKEN_KEY);
    LocalStorage.remove(REFRESH_TOKEN_KEY);
    LocalStorage.remove(USER_KEY);
    LocalStorage.remove(FORCE_PASSWORD_KEY);
    LocalStorage.remove(LOGIN_METHOD_KEY);
  }

  return {
    // State
    user,
    accessToken,
    refreshToken: refreshTokenValue,
    forcePasswordChange,
    loginMethod,
    loading,
    isReady,
    requires2FA,
    tempToken: computed(() => tempTokenValue.value),
    // Getters
    isAuthenticated,
    mustChangePassword,
    userFullName,
    userPermissions,
    userRoles,
    // Actions
    setTokens,
    login,
    submitForceChangePassword,
    logout,
    loadProfile,
    initAuth,
    hasPermission,
    hasAnyPermission,
    authenticate2FA,
    resend2FACode,
    changePassword,
    clearState,
  };
});

