import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { LocalStorage, setCssVar } from 'quasar';
import type { PublicConfiguration } from '@/models';
import { configurationService } from '@/modules/administration/configurations/services/configuration.service';

export const useConfigurationStore = defineStore('configuration', () => {
  const CONFIG_STORAGE_KEY = 'sys_public_config';

  const config = ref<PublicConfiguration | null>(
    LocalStorage.getItem<PublicConfiguration>(CONFIG_STORAGE_KEY),
  );
  const loading = ref(false);

  const corporationName = computed(() => config.value?.corpName || 'Mi Empresa');
  const logoUrl = computed(() => config.value?.logoUrl ?? undefined);
  const systemName = computed(() => config.value?.systemName || 'ERP Corporativo');
  const systemDescription = computed(
    () => config.value?.systemDescription || 'Plataforma de Gestión y Seguridad',
  );
  const supportEmail = computed(() => config.value?.supportEmail || 'soporte@empresa.com');
  const primaryColor = computed(() => config.value?.primaryColor || '#029686');
  const secondaryColor = computed(() => config.value?.secondaryColor || '#26A69A');
  const loginField = computed(() => config.value?.loginField || 'EMAIL');
  const enableGoogleAuth = computed(() => config.value?.enableGoogleAuth ?? false);
  const enableTwoFactor = computed(() => config.value?.enableTwoFactor ?? false);
  const enableQrAuth = computed(() => config.value?.enableQrAuth ?? false);
  const enableEmailOtp = computed(() => config.value?.enableEmailOtp ?? false);
  const sessionInactivityMinutes = computed(
    () => config.value?.sessionInactivityMinutes ?? 15,
  );
  const passwordMinLength = computed(() => config.value?.passwordMinLength ?? 8);
  const passwordRequireComplexity = computed(
    () => config.value?.passwordRequireComplexity ?? true,
  );

  function applyThemeColors(data: PublicConfiguration | null): void {
    if (!data) return;
    if (data.primaryColor) {
      setCssVar('primary', data.primaryColor);
    }
    if (data.secondaryColor) {
      setCssVar('secondary', data.secondaryColor);
    }
  }

  function getParam(key: string, fallback = ''): string {
    const raw = config.value?.params?.[key];
    return raw ?? fallback;
  }

  async function loadConfiguration(force = false): Promise<void> {
    if (config.value && !force) {
      applyThemeColors(config.value);
    }

    loading.value = true;
    try {
      const fresh = await configurationService.getPublicConfiguration();
      config.value = fresh;
      LocalStorage.set(CONFIG_STORAGE_KEY, fresh);
      applyThemeColors(fresh);
    } catch {
      // Mantiene configuración en caché si ocurre un fallo temporal de red
    } finally {
      loading.value = false;
    }
  }

  return {
    config,
    loading,
    corporationName,
    logoUrl,
    systemName,
    systemDescription,
    supportEmail,
    primaryColor,
    secondaryColor,
    loginField,
    enableGoogleAuth,
    enableTwoFactor,
    enableQrAuth,
    enableEmailOtp,
    sessionInactivityMinutes,
    passwordMinLength,
    passwordRequireComplexity,
    getParam,
    loadConfiguration,
  };
});
