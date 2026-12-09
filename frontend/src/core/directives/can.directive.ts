import type { Directive } from 'vue';
import { useAuthStore } from '../store/auth.store';

/**
 * Directiva v-can
 * Elimina el elemento del DOM si el usuario no tiene el permiso requerido.
 * Uso: <button v-can="'users:create'">Nuevo</button>
 */
export const canDirective: Directive = {
  mounted(el: HTMLElement, binding) {
    const authStore = useAuthStore();
    const permission = binding.value;

    if (!permission) return;

    if (!authStore.hasPermission(permission)) {
      // Si no tiene el permiso, eliminamos el elemento
      el.parentElement?.removeChild(el);
    }
  },
  // También manejamos actualizaciones por si el estado cambia (raro pero posible)
  updated(el: HTMLElement, binding) {
    const authStore = useAuthStore();
    const permission = binding.value;

    if (!permission) return;

    if (!authStore.hasPermission(permission)) {
      el.style.display = 'none';
    } else {
      el.style.display = '';
    }
  }
};
