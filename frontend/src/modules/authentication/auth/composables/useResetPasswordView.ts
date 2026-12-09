import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useResetPassword } from './useResetPassword';
import { useConfigurationStore } from '@/core/store/configuration.store';
import type { QForm } from 'quasar';

export function useResetPasswordView() {
  const router = useRouter();
  const route = useRoute();
  const configStore = useConfigurationStore();
  const token = (route.query.token as string) || '';
  const formRef = ref<QForm | null>(null);
  const showConfirmPassword = ref(false);
  const isSuccess = ref(false);
  const currentLang = ref('ES');

  const {
    form,
    loading,
    showPassword,
    passwordRules,
    confirmPasswordRules,
    submitResetPassword,
  } = useResetPassword(token);

  onMounted(() => {
    void configStore.loadConfiguration();
    if (!token) {
      router.push('/login');
    }
  });

  async function onSubmit() {
    const valid = await formRef.value?.validate();
    if (!valid) return;

    const success = await submitResetPassword();
    if (success) {
      isSuccess.value = true;
    }
  }

  function goBack() {
    router.push('/login');
  }

  return {
    form,
    loading,
    showPassword,
    showConfirmPassword,
    isSuccess,
    currentLang,
    passwordRules,
    confirmPasswordRules,
    formRef,
    onSubmit,
    goBack,
  };
}
