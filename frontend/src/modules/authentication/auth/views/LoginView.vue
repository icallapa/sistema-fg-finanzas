<script setup lang="ts">
import { ref } from 'vue';
import BaseInput from '@/components/base/BaseInput.vue';
import AuthHeader from '../components/AuthHeader.vue';
import AuthFooter from '../components/AuthFooter.vue';
import { useLoginView } from '../composables/useLoginView';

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
  formRef,
  authStore,
  enableGoogleAuth,
  enableQrAuth,
  twoFactorCode,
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
  togglePasswordVisibility,
} = useLoginView();

const currentLang = ref('ES');
</script>

<template>
  <div class="erp-login-page">
    <div class="erp-grid erp-grid--centered">
      <!-- ================= CENTERED COLUMN: FORMULARIO ================= -->
      <section class="erp-left-pane">
        <!-- Top Navigation Bar -->
        <AuthHeader v-model:lang="currentLang" />

        <!-- Center Form Content -->
        <main class="pane-center-content">
          <div class="form-wrapper">

            <!-- ================= 2FA STEP ================= -->
            <div v-if="authStore.requires2FA" class="fade-in">
              <div class="q-mb-lg">
                <div class="status-pill status-pill-active q-mb-md">
                  <span class="pulse-dot"></span>
                  <span>Verificación en Dos Pasos</span>
                </div>
                <h1 class="page-main-title q-mb-xs">Seguridad Adicional</h1>
                <p class="page-main-desc">
                  Hemos enviado un código seguro de 6 dígitos a tu bandeja de correo electrónico.
                </p>
              </div>

              <q-form @submit.prevent="onVerify2FA" class="q-gutter-y-md">
                <div class="form-field-group">
                  <label class="field-label">CÓDIGO DE VERIFICACIÓN</label>
                  <BaseInput
                    v-model="twoFactorCode"
                    placeholder="000000"
                    mask="######"
                    filled
                    autofocus
                    input-class="text-center text-h5 text-weight-bolder text-white"
                    input-style="letter-spacing: 0.35em;"
                  />
                </div>

                <div class="row justify-between items-center text-caption text-blue-grey-4">
                  <span>{{ timeLeft > 0 ? `Expira en: ${formatTime(timeLeft)}` : 'Código expirado' }}</span>
                  <button
                    v-if="timeLeft === 0"
                    type="button"
                    class="btn-text-link"
                    :disabled="isSubmitting"
                    @click="handleResendCode"
                  >
                    Reenviar código
                  </button>
                </div>

                <button
                  type="submit"
                  class="btn-primary-action full-width row items-center justify-center"
                  :disabled="twoFactorCode.length !== 6 || isSubmitting"
                >
                  <q-spinner-dots v-if="authStore.loading" size="20px" class="q-mr-sm" />
                  <span>Verificar y Acceder</span>
                  <q-icon name="arrow_forward" size="18px" class="q-ml-sm" />
                </button>

                <button
                  type="button"
                  class="btn-secondary-link full-width q-mt-sm"
                  :disabled="isSubmitting"
                  @click="cancel2FA"
                >
                  Volver al inicio de sesión
                </button>
              </q-form>
            </div>

            <!-- ================= QR LOGIN STEP ================= -->
            <div v-else-if="isQrLoginMode" class="fade-in text-center">
              <div class="q-mb-md">
                <div class="status-pill status-pill-active q-mb-sm inline-block">
                  <span class="pulse-dot"></span>
                  <span>Acceso Instantáneo</span>
                </div>
                <h1 class="page-main-title q-mb-xs">Escanear Código QR</h1>
                <p class="page-main-desc">
                  Abre la app móvil institucional para autorizar la sesión automáticamente.
                </p>
              </div>

              <div class="qr-container-box q-my-md">
                <q-spinner-dots v-if="!qrToken" size="40px" color="cyan-5" />
                <img
                  v-else
                  :src="`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrToken)}`"
                  alt="QR Code"
                  class="qr-image"
                />
              </div>

              <p class="text-caption text-blue-grey-4 q-mb-md">
                El código se actualiza periódicamente para garantizar la máxima seguridad.
              </p>

              <div class="row q-gutter-x-sm justify-center">
                <button
                  type="button"
                  class="btn-secondary-link"
                  @click="generateQrLoginSession"
                >
                  <q-icon name="refresh" size="16px" class="q-mr-xs" />
                  <span>Generar nuevo QR</span>
                </button>
                <button
                  type="button"
                  class="btn-secondary-link"
                  @click="cancelQrLogin"
                >
                  <span>Usar contraseña</span>
                </button>
              </div>
            </div>

            <!-- ================= REGULAR CREDENTIALS LOGIN ================= -->
            <div v-else class="fade-in">
              <div class="q-mb-md">
                <h1 class="page-main-title">Iniciar Sesión</h1>
                <p class="page-main-desc" >
                  Ingresa tus credenciales para acceder al sistema.
                </p>
              </div>

              <!-- Social Identity Buttons -->
              <div v-if="enableGoogleAuth" class="social-login-stack q-mb-md">
                <button
                  type="button"
                  class="btn-social-outline row items-center justify-center no-wrap full-width"
                  :disabled="isSubmitting"
                  @click="loginWithGoogle"
                >
                  <svg class="q-mr-sm" width="18" height="18" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  <span>Continuar con Google Workspace</span>
                </button>

                <button
                  type="button"
                  class="btn-social-outline row items-center justify-center no-wrap full-width"
                  :disabled="isSubmitting"
                >
                  <svg class="q-mr-sm" width="18" height="18" viewBox="0 0 21 21">
                    <rect x="1" y="1" width="9" height="9" fill="#f25022" />
                    <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
                    <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
                    <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
                  </svg>
                  <span>Ingresar con Microsoft 365</span>
                </button>
              </div>

              <!-- Divider -->
              <div class="erp-divider row items-center no-wrap" v-if="enableGoogleAuth">
                <div class="col divider-line"></div>
                <span class="divider-text">O CON TUS CREDENCIALES</span>
                <div class="col divider-line"></div>
              </div>

              <!-- Form Credentials -->
              <q-form :ref="(el) => { formRef = el as any }" @submit.prevent="onSubmit">
                <!-- Identifier Field (Email or Username) -->
                <div class="form-field-group">
                  <label class="field-label">{{ identifierLabel }}</label>
                  <BaseInput
                    :key="loginField"
                    v-model="form.identifier"
                    :type="identifierInputType"
                    :placeholder="identifierPlaceholder"
                    :rules="identifierRules"
                    lazy-rules
                    :autocomplete="identifierAutocomplete"
                    class="custom-field-input"
                  >
                    <template #prepend>
                      <span v-if="isEmailOnlyMode" class="input-prefix-icon">@</span>
                      <q-icon
                        v-else
                        name="person_outline"
                        size="18px"
                        class="input-prefix-icon text-blue-grey-4"
                      />
                    </template>
                  </BaseInput>
                </div>

                <!-- Password Field -->
                <div class="form-field-group">
                  <div class="row items-center justify-between q-mb-xs">
                    <label class="field-label q-mb-none">CONTRASEÑA</label>
                    <router-link to="/login/forgot-password" class="forgot-link">
                      ¿Olvidaste tu contraseña?
                    </router-link>
                  </div>
                  <BaseInput
                    v-model="form.password"
                    :type="showPassword ? 'text' : 'password'"
                    placeholder="••••••••••••"
                    :rules="passwordRules"
                    lazy-rules
                    autocomplete="current-password"
                    class="custom-field-input"
                  >
                    <template #prepend>
                      <q-icon name="lock_outline" size="18px" class="input-prefix-icon text-blue-grey-4" />
                    </template>
                    <template #append>
                      <q-icon
                        :name="showPassword ? 'visibility_off' : 'visibility'"
                        size="18px"
                        class="cursor-pointer text-blue-grey-4 input-suffix-action"
                        @click="togglePasswordVisibility"
                      />
                    </template>
                  </BaseInput>
                </div>

                <!-- Submit Button -->
                <button
                  type="submit"
                  class="btn-primary-action full-width row items-center justify-center no-wrap q-mt-md"
                  :disabled="isSubmitting"
                >
                  <q-spinner-dots v-if="isSubmitting" size="20px" class="q-mr-sm" />
                  <span>Acceder al Sistema</span>
                  <q-icon name="arrow_forward" size="18px" class="q-ml-sm" />
                </button>

                <!-- Optional QR Switch -->
                <div v-if="enableQrAuth" class="q-mt-md">
                  <button
                    type="button"
                    class="btn-social-outline full-width row items-center justify-center"
                    @click="switchToQrLogin"
                  >
                    <q-icon name="qr_code_scanner" size="18px" class="q-mr-sm text-cyan-4" />
                    <span>Acceder mediante Código QR</span>
                  </button>
                </div>
              </q-form>
            </div>

          </div>
        </main>

        <!-- Bottom Pane Footer -->
        <AuthFooter />
      </section>
    </div>
  </div>
</template>

<style scoped src="../styles/login.css"></style>
