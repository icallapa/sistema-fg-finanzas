import { envConfig } from '@/config/env.config';
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useLoginForm } from './useLoginForm';
import { Notify, type QForm } from 'quasar';
import { useAuthStore } from '@/core/store/auth.store';
import { useConfigurationStore } from '@/core/store/configuration.store';
import { apiClient } from '@/core/http/api.client';

export function useLoginView() {
  const router = useRouter();
  const route = useRoute();
  const formRef = ref<QForm | null>(null);

  const {
    form,
    showPassword,
    isSubmitting,
    loginField,
    isEmailOnlyMode,
    identifierLabel,
    identifierPlaceholder,
    identifierInputType,
    identifierAutocomplete,
    identifierRules,
    passwordRules,
    submitLogin,
    togglePasswordVisibility,
  } = useLoginForm();

  const authStore = useAuthStore();
  const corpStore = useConfigurationStore();
  const twoFactorCode = ref('');
  const socialError = ref<string | null>(null);

  // Computed delegados del store para desvincular el acceso a Pinia en el template
  const enableGoogleAuth = computed(() => corpStore.enableGoogleAuth);
  const enableQrAuth = computed(() => corpStore.enableQrAuth);
  const enableEmailOtp = computed(() => corpStore.enableEmailOtp);
  const corporationName = computed(() => corpStore.corporationName);
  const logoUrl = computed(() => corpStore.logoUrl);

  const timeLeft = ref(300);
  let timerInterval: any = null;

  const isQrLoginMode = ref(false);
  const qrToken = ref<string | null>(null);
  let qrPollingInterval: any = null;

  function startCountdown() {
    stopCountdown();
    timeLeft.value = 300;
    timerInterval = setInterval(() => {
      if (timeLeft.value > 0) {
        timeLeft.value--;
      } else {
        stopCountdown();
      }
    }, 1000);
  }

  function stopCountdown() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  function cancel2FA() {
    authStore.requires2FA = false;
    stopCountdown();
  }

  async function handleResendCode() {
    if (authStore.tempToken) {
      const ok = await authStore.resend2FACode();
      if (ok) {
        startCountdown();
        Notify.create({
          type: 'positive',
          message: 'Se ha enviado un nuevo código de 6 dígitos a tu correo.',
          position: 'top',
        });
      }
    } else {
      const success = await submitLogin();
      if (success && authStore.requires2FA) {
        startCountdown();
      }
    }
  }

  async function switchToQrLogin() {
    isQrLoginMode.value = true;
    await generateQrLoginSession();
  }

  async function generateQrLoginSession() {
    stopQrPolling();
    qrToken.value = null;
    
    try {
      const response = await apiClient.post<{ token: string }>('/auth/qr/generate-session');
      qrToken.value = response.data.token;
      startCountdown();
      startQrPolling();
    } catch (error: any) {
      console.error('Error al generar sesión QR', error);
    }
  }

  function startQrPolling() {
    stopQrPolling();
    qrPollingInterval = setInterval(async () => {
      if (!qrToken.value) return;
      
      try {
        const response = await apiClient.get(`/auth/qr/status/${qrToken.value}`);
        const data = response.data;
        
        if (data.status === 'AUTHORIZED') {
          stopQrPolling();
          stopCountdown();
          
          authStore.setTokens(data.accessToken, data.refreshToken);
          authStore.user = data.user;
          
          const redirect = (route.query.redirect as string) || '/';
          await router.push(redirect);
        } else if (data.status === 'EXPIRED') {
          stopQrPolling();
          timeLeft.value = 0;
        }
      } catch (error) {
        console.error('Error en sondeo de QR', error);
      }
    }, 3000);
  }

  function stopQrPolling() {
    if (qrPollingInterval) {
      clearInterval(qrPollingInterval);
      qrPollingInterval = null;
    }
  }

  function cancelQrLogin() {
    isQrLoginMode.value = false;
    stopQrPolling();
    stopCountdown();
  }

  onBeforeUnmount(() => {
    stopCountdown();
    stopQrPolling();
  });

  onMounted(async () => {
    await corpStore.loadConfiguration();
    
    const { error, accessToken, refreshToken, user } = route.query;
    
    if (error) {
      socialError.value = String(error);
    }
    
    if (accessToken && refreshToken && user) {
      try {
        const userData = JSON.parse(String(user));
        authStore.setTokens(String(accessToken), String(refreshToken));
        authStore.user = userData;
        await router.replace('/login');
        const redirect = (route.query.redirect as string) || '/';
        await router.push(redirect);
      } catch (e) {
        console.error('Error parsing social login user data', e);
      }
    }
  });

  function loginWithGoogle() {
    const apiBaseUrl = envConfig.apiBaseUrl || 'http://localhost:3000';
    window.location.href = `${apiBaseUrl}/auth/google`;
  }

  async function onSubmit(): Promise<void> {
    const valid = await formRef.value?.validate();
    if (!valid) return;

    const success = await submitLogin();
    if (success) {
      if (!authStore.requires2FA) {
        const redirect = (route.query.redirect as string) || '/';
        await router.push(redirect);
      } else {
        startCountdown();
      }
    }
  }

  async function onVerify2FA(): Promise<void> {
    if (twoFactorCode.value.length !== 6) return;
    
    const success = await authStore.authenticate2FA(twoFactorCode.value);
    if (success) {
      stopCountdown();
      const redirect = (route.query.redirect as string) || '/';
      await router.push(redirect);
    }
  }

  return {
    form,
    showPassword,
    isSubmitting,
    loginField,
    isEmailOnlyMode,
    identifierLabel,
    identifierPlaceholder,
    identifierInputType,
    identifierAutocomplete,
    identifierRules,
    passwordRules,
    formRef,
    authStore,
    corpStore,
    enableGoogleAuth,
    enableQrAuth,
    enableEmailOtp,
    corporationName,
    logoUrl,
    twoFactorCode,
    socialError,
    timeLeft,
    isQrLoginMode,
    qrToken,
    formatTime,
    cancel2FA,
    handleResendCode,
    switchToQrLogin,
    generateQrLoginSession,
    cancelQrLogin,
    loginWithGoogle,
    onSubmit,
    onVerify2FA,
    togglePasswordVisibility
  };
}
