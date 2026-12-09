<script setup lang="ts">
import BaseInput from '@/components/base/BaseInput.vue';
import AuthHeader from '../components/AuthHeader.vue';
import AuthFooter from '../components/AuthFooter.vue';
import AuthSecurityBadge from '../components/AuthSecurityBadge.vue';
import { useResetPasswordView } from '../composables/useResetPasswordView';

const {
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
} = useResetPasswordView();
</script>

<template>
  <div class="erp-login-page">
    <div class="erp-grid erp-grid--centered">
      <!-- ================= CENTERED COLUMN: FORMULARIO ================= -->
      <section class="erp-left-pane">
        <!-- Top Navigation Bar -->
        <AuthHeader
          v-model:lang="currentLang"
          :clickable-brand="true"
          @brand-click="goBack"
        />

        <!-- Center Form Content -->
        <main class="pane-center-content">
          <div class="form-wrapper">

            <!-- ================= FORM STATE: INPUT ================= -->
            <div v-if="!isSuccess" class="fade-in">
              <div class="q-mb-md">
                <div class="status-pill q-mb-sm">
                  <span class="pulse-dot"></span>
                  <span>Credencial Maestra</span>
                </div>
                <h1 class="page-main-title">Restablecer Contraseña</h1>
                <p class="page-main-desc">
                  Define una contraseña robusta para recuperar el acceso seguro al sistema.
                </p>
              </div>

              <!-- Form -->
              <q-form :ref="(el) => { formRef = el as any }" @submit.prevent="onSubmit">
                <!-- New Password Field -->
                <div class="form-field-group">
                  <label class="field-label">NUEVA CONTRASEÑA</label>
                  <BaseInput
                    v-model="form.newPassword"
                    :type="showPassword ? 'text' : 'password'"
                    placeholder="••••••••••••"
                    :rules="passwordRules"
                    lazy-rules
                    autofocus
                    autocomplete="new-password"
                    class="custom-field-input"
                  >
                    <template #prepend>
                      <q-icon name="lock" size="18px" class="input-prefix-icon text-blue-grey-4" />
                    </template>
                    <template #append>
                      <q-icon
                        :name="showPassword ? 'visibility_off' : 'visibility'"
                        size="18px"
                        class="cursor-pointer text-blue-grey-4 input-suffix-action"
                        @click="showPassword = !showPassword"
                      />
                    </template>
                  </BaseInput>
                </div>

                <!-- Confirm Password Field -->
                <div class="form-field-group">
                  <label class="field-label">CONFIRMAR NUEVA CONTRASEÑA</label>
                  <BaseInput
                    v-model="form.confirmPassword"
                    :type="showConfirmPassword ? 'text' : 'password'"
                    placeholder="••••••••••••"
                    :rules="confirmPasswordRules"
                    lazy-rules
                    autocomplete="new-password"
                    class="custom-field-input"
                  >
                    <template #prepend>
                      <q-icon name="lock_outline" size="18px" class="input-prefix-icon text-blue-grey-4" />
                    </template>
                    <template #append>
                      <q-icon
                        :name="showConfirmPassword ? 'visibility_off' : 'visibility'"
                        size="18px"
                        class="cursor-pointer text-blue-grey-4 input-suffix-action"
                        @click="showConfirmPassword = !showConfirmPassword"
                      />
                    </template>
                  </BaseInput>
                </div>

                <!-- Submit Button -->
                <button
                  type="submit"
                  class="btn-primary-action full-width row items-center justify-center no-wrap q-mt-md"
                  :disabled="loading"
                >
                  <q-spinner-dots v-if="loading" size="20px" class="q-mr-sm" />
                  <span>Actualizar y Acceder</span>
                  <q-icon name="arrow_forward" size="18px" class="q-ml-sm" />
                </button>

                <!-- Back to Login Button -->
                <button
                  type="button"
                  class="btn-secondary-link full-width q-mt-sm row items-center justify-center"
                  :disabled="loading"
                  @click="goBack"
                >
                  <q-icon name="arrow_back" size="16px" class="q-mr-xs" />
                  <span>Cancelar y Volver al Login</span>
                </button>

                <!-- Security Trust Badge -->
                <div class="q-mt-lg">
                  <AuthSecurityBadge />
                </div>
              </q-form>
            </div>

            <!-- ================= CONFIRMATION STATE: SUCCESS ================= -->
            <div v-else class="fade-in text-center">
              <div class="success-avatar-box q-mb-md">
                <q-icon name="check_circle" size="32px" class="text-positive" />
              </div>

              <h1 class="page-main-title q-mb-xs">¡Contraseña Actualizada!</h1>
              <p class="page-main-desc q-mb-md">
                Tu clave ha sido restablecida exitosamente. Las credenciales anteriores han sido revocadas por seguridad.
              </p>

              <!-- Helpful Note Card -->
              <div class="erp-info-card text-left q-mb-lg row items-start no-wrap">
                <q-icon name="verified" size="18px" color="teal-3" class="q-mr-sm q-mt-xs" />
                <div class="text-caption text-blue-grey-3" style="line-height: 1.45;">
                  Tu cuenta ahora está protegida con la nueva credencial. Ya puedes iniciar sesión en cualquiera de las terminales autorizadas.
                </div>
              </div>

              <!-- Action Button -->
              <button
                type="button"
                class="btn-primary-action full-width row items-center justify-center no-wrap"
                @click="goBack"
              >
                <span>Iniciar Sesión Ahora</span>
                <q-icon name="arrow_forward" size="18px" class="q-ml-sm" />
              </button>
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
