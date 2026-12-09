import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useForgotPassword } from './useForgotPassword';
import { useConfigurationStore } from '@/core/store/configuration.store';
import type { QForm } from 'quasar';

export function useForgotPasswordView() {
  const router = useRouter();
  const configStore = useConfigurationStore();
  const formRef = ref<QForm | null>(null);
  const isSubmitted = ref(false);
  const currentLang = ref('ES');
  const { email, loading, emailRules, submitForgotPassword } = useForgotPassword();

  onMounted(() => {
    void configStore.loadConfiguration();
  });

  async function onSubmit() {
    const valid = await formRef.value?.validate();
    if (!valid) return;

    const success = await submitForgotPassword();
    if (success) {
      isSubmitted.value = true;
    }
  }

  function goBack() {
    router.push('/login');
  }

  function resetState() {
    isSubmitted.value = false;
  }

  return {
    email,
    loading,
    emailRules,
    formRef,
    isSubmitted,
    currentLang,
    onSubmit,
    goBack,
    resetState,
  };
}
