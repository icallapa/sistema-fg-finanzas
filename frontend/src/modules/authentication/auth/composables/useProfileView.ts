import { ref } from 'vue';
import { useAuthStore } from '@/core/store/auth.store';
import { twoFactorService } from '../services/two-factor.service';
import { useQuasar } from 'quasar';

export function useProfileView() {
  const $q = useQuasar();
  const authStore = useAuthStore();

  const loading = ref(false);
  const showSetupDialog = ref(false);
  const showBackupCodesDialog = ref(false);
  const setupData = ref<{ secret: string; qrCodeDataUrl: string } | null>(null);
  const verificationCode = ref('');
  const backupCodes = ref<string[]>([]);
  const tab = ref('security');

  const showPasswordDialog = ref(false);
  const passwordForm = ref({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const showCurrentPwd = ref(false);
  const showNewPwd = ref(false);

  async function startSetup() {
    loading.value = true;
    try {
      const data = await twoFactorService.generate();
      setupData.value = data;
      showSetupDialog.value = true;
    } catch (error) {
      console.error(error);
    } finally {
      loading.value = false;
    }
  }

  async function verifyAndEnable() {
    if (!setupData.value) return;
    loading.value = true;
    try {
      const data = await twoFactorService.turnOn(verificationCode.value, setupData.value.secret);
      backupCodes.value = data.backupCodes;
      showSetupDialog.value = false;
      showBackupCodesDialog.value = true;
      
      if (authStore.user) {
        authStore.user.isTwoFactorEnabled = true;
      }
      
      $q.notify({
        type: 'positive',
        message: 'Autenticación de doble factor habilitada correctamente',
      });
    } catch (error) {
      $q.notify({
        type: 'negative',
        message: 'El código de verificación es incorrecto',
      });
    } finally {
      loading.value = false;
      verificationCode.value = '';
    }
  }

  async function disable2FA() {
    $q.dialog({
      title: 'Desactivar 2FA',
      message: '¿Estás seguro de que deseas desactivar la autenticación de doble factor? Esto reducirá la seguridad de tu cuenta.',
      cancel: true,
      persistent: true,
      ok: {
        label: 'Desactivar',
        color: 'negative',
        flat: true
      }
    }).onOk(async () => {
      loading.value = true;
      try {
        await twoFactorService.turnOff();
        if (authStore.user) {
          authStore.user.isTwoFactorEnabled = false;
        }
        $q.notify({
          type: 'warning',
          message: '2FA desactivado correctamente',
        });
      } catch (error) {
        console.error(error);
      } finally {
        loading.value = false;
      }
    });
  }

  function copyBackupCodes() {
    const text = backupCodes.value.join('\n');
    navigator.clipboard.writeText(text);
    $q.notify({
      message: 'Códigos copiados al portapapeles',
      icon: 'content_copy'
    });
  }

  async function submitPasswordChange() {
    if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
      $q.notify({ type: 'negative', message: 'Las contraseñas nuevas no coinciden' });
      return;
    }

    loading.value = true;
    const success = await authStore.changePassword({
      currentPassword: passwordForm.value.currentPassword,
      newPassword: passwordForm.value.newPassword
    });

    if (success) {
      $q.notify({ type: 'positive', message: 'Contraseña actualizada correctamente' });
      showPasswordDialog.value = false;
      passwordForm.value = { currentPassword: '', newPassword: '', confirmPassword: '' };
    }
    loading.value = false;
  }

  return {
    authStore,
    loading,
    showSetupDialog,
    showBackupCodesDialog,
    setupData,
    verificationCode,
    backupCodes,
    tab,
    showPasswordDialog,
    passwordForm,
    showCurrentPwd,
    showNewPwd,
    startSetup,
    verifyAndEnable,
    disable2FA,
    copyBackupCodes,
    submitPasswordChange
  };
}
