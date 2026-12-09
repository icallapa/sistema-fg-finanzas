import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useForceChangePassword } from './useForceChangePassword';
import { useAuthStore } from '@/core/store/auth.store';
import { useConfigurationStore } from '@/core/store/configuration.store';
import type { QForm } from 'quasar';

export function useForceChangePasswordView() {
  const router = useRouter();
  const authStore = useAuthStore();
  const configStore = useConfigurationStore();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const formRef = ref<QForm | null>(null);
  const currentLang = ref('ES');

  const {
    form,
    showPassword,
    showConfirmPassword,
    isSubmitting,
    passwordRules,
    confirmPasswordRules,
    togglePasswordVisibility,
    toggleConfirmPasswordVisibility,
    submitForceChangePassword,
  } = useForceChangePassword();

  onMounted(() => {
    void configStore.loadConfiguration();
  });

  async function onSubmit(): Promise<void> {
    const valid = await formRef.value?.validate();
    if (!valid) return;

    const success = await submitForceChangePassword();
    if (success) {
      await router.push('/');
    }
  }

  async function handleLogout(): Promise<void> {
    await authStore.logout();
  }

  return {
    form,
    showPassword,
    showConfirmPassword,
    isSubmitting,
    passwordRules,
    confirmPasswordRules,
    formRef,
    currentLang,
    togglePasswordVisibility,
    toggleConfirmPasswordVisibility,
    onSubmit,
    handleLogout,
  };
}
