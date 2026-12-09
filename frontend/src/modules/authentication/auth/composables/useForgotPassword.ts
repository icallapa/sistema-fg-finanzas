import { ref } from 'vue';
import { apiClient } from '@/core/http/api.client';
import { handleError, notifySuccess } from '@/core/http/error-handler';

export function useForgotPassword() {
  const email = ref('');
  const loading = ref(false);

  const emailRules = [
    (val: string) => !!val || 'El correo es obligatorio',
    (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || 'Formato de correo inválido',
  ];

  async function submitForgotPassword(): Promise<boolean> {
    loading.value = true;
    try {
      await apiClient.post('/auth/forgot-password', { email: email.value });
      notifySuccess('Si el correo está registrado, recibirás instrucciones pronto.');
      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    } finally {
      loading.value = false;
    }
  }

  return {
    email,
    loading,
    emailRules,
    submitForgotPassword,
  };
}
