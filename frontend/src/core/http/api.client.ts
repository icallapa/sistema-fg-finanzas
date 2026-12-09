import axios from 'axios';
import type { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { envConfig } from '@/config/env.config';

/**
 * Cliente HTTP centralizado con Axios.
 * - Interceptor request: adjunta Authorization Bearer token
 * - Interceptor response: manejo automático de refresh en 401
 *
 * El token se obtiene lazy para evitar dependencia circular con Pinia.
 */

let getAuthStore: (() => {
  accessToken: string | null;
  refreshToken: string | null;
  setTokens: (access: string, refresh: string) => void;
  logout: () => Promise<void>;
}) | null = null;

/**
 * Registra el getter del auth store para uso en interceptores.
 * Se invoca desde el boot file de axios.
 */
export function registerAuthStore(
  getter: () => {
    accessToken: string | null;
    refreshToken: string | null;
    setTokens: (access: string, refresh: string) => void;
    logout: () => Promise<void>;
  },
): void {
  getAuthStore = getter;
}

const apiClient: AxiosInstance = axios.create({
  baseURL: envConfig.apiBaseUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Cola de peticiones que esperan refresh del token.
 */
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null = null): void {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
}

/**
 * Request interceptor: adjunta token de autenticación.
 */
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (getAuthStore) {
      const store = getAuthStore();
      if (store.accessToken) {
        config.headers.Authorization = `Bearer ${store.accessToken}`;
      }
    }
    return config;
  },
  (error: unknown) => Promise.reject(error),
);

/**
 * Response interceptor: manejo automático de refresh token en 401.
 */
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: unknown) => {
    const axiosError = error as {
      config: InternalAxiosRequestConfig & { _retry?: boolean };
      response?: { status: number };
    };

    const originalRequest = axiosError.config;

    // Solo intentar refresh si es un 401 y no es un endpoint de auth sensible
    if (
      axiosError.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh') &&
      !originalRequest.url?.includes('/auth/logout') &&
      !originalRequest.url?.includes('/auth/2fa/authenticate')
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token as string}`;
          return apiClient(originalRequest);
        }).catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        if (!getAuthStore) {
          throw new Error('Auth store not initialized');
        }

        const store = getAuthStore();
        if (!store.refreshToken) {
          throw new Error('No refresh token available');
        }

        const response = await axios.post<{ accessToken: string; refreshToken: string }>(
          `${envConfig.apiBaseUrl}/auth/refresh`,
          { refreshToken: store.refreshToken },
        );

        const { accessToken, refreshToken } = response.data;
        store.setTokens(accessToken, refreshToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        processQueue(null, accessToken);

        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        if (getAuthStore) {
          await getAuthStore().logout();
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export { apiClient };
