<script setup lang="ts">
import BaseInput from '@/components/base/BaseInput.vue';
import AuthHeader from '../components/AuthHeader.vue';
import AuthFooter from '../components/AuthFooter.vue';
import AuthSecurityBadge from '../components/AuthSecurityBadge.vue';
import { useForgotPasswordView } from '../composables/useForgotPasswordView';

const {
  email,
  loading,
  emailRules,
  formRef,
  isSubmitted,
  currentLang,
  onSubmit,
  goBack,
  resetState,
} = useForgotPasswordView();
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
            <div v-if="!isSubmitted" class="fade-in">
              <div class="q-mb-md">
                <div class="status-pill q-mb-sm">
                  <span class="pulse-dot"></span>
                  <span>Recuperación de Acceso</span>
                </div>
                <h1 class="page-main-title">¿Olvidaste tu contraseña?</h1>
                <p class="page-main-desc">
                  Ingresa tu correo institucional registrado y te enviaremos las instrucciones para restablecer tu acceso.
                </p>
              </div>

              <!-- Form -->
              <q-form :ref="(el) => { formRef = el as any }" @submit.prevent="onSubmit">
                <!-- Email Field -->
                <div class="form-field-group">
                  <label class="field-label">CORREO ELECTRÓNICO REGISTRADO</label>
                  <BaseInput
                    v-model="email"
                    type="email"
                    placeholder="usuario@email.com"
                    :rules="emailRules"
                    lazy-rules
                    autofocus
                    autocomplete="email"
                    class="custom-field-input"
                  >
                    <template #prepend>
                      <span class="input-prefix-icon">@</span>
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
                  <span>Enviar Instrucciones</span>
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
                  <span>Volver al Inicio de Sesión</span>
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
                <q-icon name="mark_email_read" size="28px" class="text-positive" />
              </div>

              <h1 class="page-main-title q-mb-xs">Instrucciones Enviadas</h1>
              <p class="page-main-desc q-mb-md">
                Si el correo <strong class="text-white">{{ email }}</strong> está registrado, hemos enviado un enlace de recuperación.
              </p>

              <!-- Helpful Note Card -->
              <div class="erp-info-card text-left q-mb-lg row items-start no-wrap">
                <q-icon name="info" size="18px" color="cyan-3" class="q-mr-sm q-mt-xs" />
                <div class="text-caption text-blue-grey-3" style="line-height: 1.45;">
                  Por seguridad, el enlace expira en <strong>15 minutos</strong>. Si no lo visualizas en tu bandeja principal, revisa la carpeta de <strong>spam</strong> o correo no deseado.
                </div>
              </div>

              <!-- Action Buttons -->
              <button
                type="button"
                class="btn-primary-action full-width row items-center justify-center no-wrap q-mb-sm"
                @click="goBack"
              >
                <span>Volver al Inicio de Sesión</span>
                <q-icon name="arrow_forward" size="18px" class="q-ml-sm" />
              </button>

              <button
                type="button"
                class="btn-secondary-link full-width row items-center justify-center"
                @click="resetState"
              >
                <q-icon name="refresh" size="16px" class="q-mr-xs" />
                <span>Reintentar con otro correo</span>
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
