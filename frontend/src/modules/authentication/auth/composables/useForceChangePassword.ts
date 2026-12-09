import { ref, computed } from 'vue';
import type { ForceChangePasswordRequest } from '@/models';
import { useAuthStore } from '@/core/store/auth.store';

/**
 * Composable para el formulario de cambio obligatorio de contraseña.
 * Encapsula estado, validación y envío.
 */
export function useForceChangePassword() {
  const authStore = useAuthStore();

  const form = ref<ForceChangePasswordRequest>({
    newPassword: '',
    confirmPassword: '',
  });

  const showPassword = ref(false);
  const showConfirmPassword = ref(false);
  const isSubmitting = computed(() => authStore.loading);

  const passwordRules = [
    (val: string) => !!val || 'La nueva contraseña es requerida',
    (val: string) => val.length >= 8 || 'Mínimo 8 caracteres',
    (val: string) => val.length <= 128 || 'Máximo 128 caracteres',
    (val: string) =>
      /((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/.test(val) ||
      'Debe contener mayúscula, minúscula y número/especial',
  ];

  const confirmPasswordRules = [
    (val: string) => !!val || 'Debe confirmar su contraseña',
    (val: string) => val === form.value.newPassword || 'Las contraseñas no coinciden',
  ];

  function togglePasswordVisibility(): void {
    showPassword.value = !showPassword.value;
  }

  function toggleConfirmPasswordVisibility(): void {
    showConfirmPassword.value = !showConfirmPassword.value;
  }

  async function submitForceChangePassword(): Promise<boolean> {
    if (form.value.newPassword !== form.value.confirmPassword) {
      return false;
    }
    return await authStore.submitForceChangePassword(form.value);
  }

  return {
    form,
    showPassword,
    showConfirmPassword,
    isSubmitting,
    passwordRules,
    confirmPasswordRules,
    togglePasswordVisibility,
    toggleConfirmPasswordVisibility,
    submitForceChangePassword,
  };
}
