/**
 * Configuración centralizada de variables de entorno.
 * Utiliza el estándar de Vite / Quasar (import.meta.env).
 */
export const envConfig = {
  apiBaseUrl: (import.meta.env.API_BASE_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000') as string,
  isDev: Boolean(import.meta.env.DEV || import.meta.env.QUASAR_DEV),
  isProd: Boolean(import.meta.env.PROD || import.meta.env.QUASAR_PROD),
} as const;
