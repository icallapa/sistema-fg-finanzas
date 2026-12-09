import { ref, computed } from 'vue';
import type { LoginRequest } from '@/models';
import { useAuthStore } from '@/core/store/auth.store';
import { useConfigurationStore } from '@/core/store/configuration.store';

/**
 * Composable para el formulario de login.
 * Adapta dinámicamente etiquetas, iconos y reglas según auth.login_field.
 */
export function useLoginForm() {
  const authStore = useAuthStore();
  const configStore = useConfigurationStore();

  const form = ref<LoginRequest>({
    identifier: '',
    password: '',
  });

  const showPassword = ref(false);
  const isSubmitting = computed(() => authStore.loading);
  const loginField = computed(() => configStore.loginField);
  const isEmailOnlyMode = computed(() => loginField.value === 'EMAIL');

  const identifierLabel = computed(() => {
    if (loginField.value === 'USERNAME') return 'NOMBRE DE USUARIO';
    if (loginField.value === 'BOTH') return 'CORREO O NOMBRE DE USUARIO';
    return 'CORREO ELECTRÓNICO';
  });

  const identifierPlaceholder = computed(() => {
    if (loginField.value === 'USERNAME') return 'ej. jperez';
    if (loginField.value === 'BOTH') return 'usuario o correo@email.com';
    return 'usuario@email.com';
  });

  const identifierInputType = computed<'email' | 'text'>(() =>
    loginField.value === 'EMAIL' ? 'email' : 'text',
  );

  const identifierAutocomplete = computed(() =>
    loginField.value === 'EMAIL' ? 'email' : 'username',
  );

  const identifierRules = computed<Array<(val: string) => true | string>>(() => {
    if (loginField.value === 'USERNAME') {
      return [
        (val: string): true | string =>
          Boolean(val && val.trim()) ? true : 'El nombre de usuario es requerido',
        (val: string): true | string =>
          val.trim().length >= 3 ? true : 'Mínimo 3 caracteres',
      ];
    }

    if (loginField.value === 'BOTH') {
      return [
        (val: string): true | string =>
          Boolean(val && val.trim()) ? true : 'El usuario o correo es requerido',
      ];
    }

    return [
      (val: string): true | string =>
        Boolean(val && val.trim()) ? true : 'El correo electrónico es requerido',
      (val: string): true | string =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? true : 'Correo electrónico inválido',
    ];
  });

  const passwordRules: Array<(val: string) => true | string> = [
    (val: string): true | string => (Boolean(val) ? true : 'La contraseña es requerida'),
    (val: string): true | string => (val.length >= 6 ? true : 'Mínimo 6 caracteres'),
  ];

  async function submitLogin(): Promise<boolean> {
    return await authStore.login({
      identifier: form.value.identifier.trim(),
      password: form.value.password,
    });
  }

  function togglePasswordVisibility(): void {
    showPassword.value = !showPassword.value;
  }

  function resetForm(): void {
    form.value = { identifier: '', password: '' };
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
    submitLogin,
    togglePasswordVisibility,
    resetForm,
  };
}
