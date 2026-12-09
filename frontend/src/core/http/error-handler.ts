import { Notify } from 'quasar';

/**
 * Mapa de códigos HTTP a mensajes legibles para el usuario.
 */
const HTTP_ERROR_MESSAGES: Record<number, string> = {
  400: 'Solicitud inválida. Verifique los datos enviados.',
  401: 'No autorizado. Inicie sesión nuevamente.',
  403: 'No tiene permisos para realizar esta acción.',
  404: 'Recurso no encontrado.',
  409: 'Conflicto. El recurso ya existe.',
  422: 'Los datos proporcionados no son válidos.',
  429: 'Demasiadas solicitudes. Intente más tarde.',
  500: 'Error interno del servidor. Intente más tarde.',
};

const FALLBACK_MESSAGE = 'Ocurrió un error inesperado. Intente nuevamente.';

interface ApiError {
  message?: string | string[];
  statusCode?: number;
  error?: string;
}

/**
 * Helper centralizado para manejo de errores HTTP.
 * Interpreta la respuesta del backend y muestra notificación al usuario.
 */
export function handleError(error: unknown): string {
  let message = FALLBACK_MESSAGE;

  if (isAxiosError(error)) {
    const status = error.response?.status;
    const data = error.response?.data as ApiError | undefined;

    if (data?.message) {
      message = Array.isArray(data.message)
        ? data.message.join(', ')
        : data.message;
    } else if (status && HTTP_ERROR_MESSAGES[status]) {
      message = HTTP_ERROR_MESSAGES[status];
    }
  } else if (error instanceof Error) {
    message = error.message;
  }

  Notify.create({
    type: 'negative',
    message,
    icon: 'error',
    timeout: 4000,
  });

  return message;
}

/**
 * Muestra una notificación de éxito.
 */
export function notifySuccess(message: string): void {
  Notify.create({
    type: 'positive',
    message,
    icon: 'check_circle',
    timeout: 3000,
  });
}

/**
 * Type guard para errores de Axios.
 */
function isAxiosError(
  error: unknown,
): error is {
  response?: { status: number; data: unknown };
  message: string;
  isAxiosError: boolean;
} {
  return (
    typeof error === 'object' &&
    error !== null &&
    'isAxiosError' in error &&
    (error as { isAxiosError: boolean }).isAxiosError === true
  );
}
