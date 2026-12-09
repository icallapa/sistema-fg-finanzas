<script setup lang="ts">
import BaseInput from '@/components/base/BaseInput.vue';
import AuthHeader from '../components/AuthHeader.vue';
import AuthFooter from '../components/AuthFooter.vue';
import AuthSecurityBadge from '../components/AuthSecurityBadge.vue';
import { useForceChangePasswordView } from '../composables/useForceChangePasswordView';

const {
  form,
  showPassword,
  showConfirmPassword,
  isSubmitting,
  passwordRules,
  confirmPasswordRules,
  currentLang,
  togglePasswordVisibility,
  toggleConfirmPasswordVisibility,
  onSubmit,
  handleLogout,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  formRef,
} = useForceChangePasswordView();
</script>

<template>
  <div class="erp-login-page">
    <div class="erp-grid erp-grid--centered">
      <!-- ================= CENTERED COLUMN: CAMBIO OBLIGATORIO ================= -->
      <section class="erp-left-pane">
        <!-- Top Navigation Bar -->
        <AuthHeader v-model:lang="currentLang" />

        <!-- Center Form Content -->
        <main class="pane-center-content">
          <div class="form-wrapper">
            <div class="fade-in">
              <div class="q-mb-md">
                <div class="status-pill q-mb-sm">
                  <span class="pulse-dot"></span>
                  <span>Política de Seguridad</span>
                </div>
                <h1 class="page-main-title">Cambio Obligatorio</h1>
                <p class="page-main-desc">
                  Por políticas de seguridad o por solicitud de un administrador, debes actualizar tu contraseña antes de continuar.
                </p>
              </div>

              <!-- Form -->
              <q-form
                :ref="(el) => { formRef = el as never }"
                greedy
                @submit.prevent="onSubmit"
              >
                <!-- New Password -->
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
                        @click="togglePasswordVisibility"
                      />
                    </template>
                  </BaseInput>
                </div>

                <!-- Confirm Password -->
                <div class="form-field-group">
                  <label class="field-label">CONFIRMAR CONTRASEÑA</label>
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
                        @click="toggleConfirmPasswordVisibility"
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
                  <span>Actualizar Contraseña</span>
                  <q-icon name="arrow_forward" size="18px" class="q-ml-sm" />
                </button>

                <!-- Cancel / Logout Button -->
                <button
                  type="button"
                  class="btn-secondary-link full-width q-mt-sm row items-center justify-center"
                  :disabled="isSubmitting"
                  @click="handleLogout"
                >
                  <q-icon name="logout" size="16px" class="q-mr-xs" />
                  <span>Cancelar y Cerrar Sesión</span>
                </button>

                <!-- Security Trust Badge -->
                <div class="q-mt-md">
                  <AuthSecurityBadge />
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
