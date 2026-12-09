import { ref } from 'vue';
import { apiClient } from '@/core/http/api.client';
import { handleError, notifySuccess } from '@/core/http/error-handler';

export function useResetPassword(token: string) {
  const form = ref({
    newPassword: '',
    confirmPassword: '',
  });
  const loading = ref(false);
  const showPassword = ref(false);

  const passwordRules = [
    (val: string) => !!val || 'La nueva contraseña es requerida',
    (val: string) => val.length >= 8 || 'Mínimo 8 caracteres',
    (val: string) => val.length <= 128 || 'Máximo 128 caracteres',
    (val: string) =>
      /((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/.test(val) ||
      'Debe contener mayúscula, minúscula y número/especial',
  ];

  const confirmPasswordRules = [
    (val: string) => !!val || 'Confirme su contraseña',
    (val: string) => val === form.value.newPassword || 'Las contraseñas no coinciden',
  ];

  async function submitResetPassword(): Promise<boolean> {
    loading.value = true;
    try {
      await apiClient.post('/auth/reset-password', {
        token,
        newPassword: form.value.newPassword,
        confirmPassword: form.value.confirmPassword,
      });
      notifySuccess('Contraseña actualizada correctamente. Ya puedes iniciar sesión.');
      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    } finally {
      loading.value = false;
    }
  }

  return {
    form,
    loading,
    showPassword,
    passwordRules,
    confirmPasswordRules,
    submitResetPassword,
  };
}
