<script setup lang="ts">
import BaseButton from '@/components/base/BaseButton.vue';
import { useProfileView } from '../composables/useProfileView';

const {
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
} = useProfileView();
</script>

<template>
  <q-page class="q-pa-lg">
    <div class="row q-col-gutter-lg">
      <div class="col-12 col-md-4">
        <q-card flat bordered class="profile-card">
          <q-card-section class="text-center q-pa-xl">
            <q-avatar size="120px" font-size="52px" color="primary" text-color="white" class="shadow-10 q-mb-md">
              <img v-if="authStore.user?.avatarUrl" :src="authStore.user.avatarUrl" />
              <q-icon v-else name="person" />
            </q-avatar>
            <div class="text-h5 text-weight-bold">{{ authStore.userFullName }}</div>
            <div class="text-subtitle1 text-grey-7">{{ authStore.user?.email }}</div>
            
            <q-chip outline color="primary" class="q-mt-sm">
              {{ authStore.userRoles[0]?.name || 'Usuario' }}
            </q-chip>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-md-8">
        <q-card flat bordered class="settings-card shadow-1">
          <q-tabs
            v-model="tab"

            class="text-grey"
            active-color="primary"
            indicator-color="primary"
            align="justify"
            narrow-indicator
          >
            <q-tab name="security" label="Seguridad" icon="lock" />
            <q-tab name="info" label="Información Personal" icon="person" disabled />
          </q-tabs>

          <q-separator />

          <q-tab-panels v-model="tab" animated>
            <q-tab-panel name="security" class="q-pa-xl">
              <div class="row items-center q-mb-lg">
                <div class="col">
                  <div class="text-h6 text-weight-bold">Autenticación de Doble Factor (2FA)</div>
                  <div class="text-body2 text-grey-7">
                    Añade una capa extra de seguridad a tu cuenta usando una aplicación de autenticación (como Google Authenticator o Authy).
                  </div>
                </div>
                <div class="col-auto">
                  <q-icon
                    :name="authStore.user?.isTwoFactorEnabled ? 'verified_user' : 'security_update_warning'"
                    :color="authStore.user?.isTwoFactorEnabled ? 'positive' : 'warning'"
                    size="48px"
                  />
                </div>
              </div>

              <q-banner
                v-if="authStore.user?.isTwoFactorEnabled"
                rounded
                class="bg-positive text-white q-mb-xl"
              >
                <template v-slot:avatar>
                  <q-icon name="check_circle" color="white" />
                </template>
                La autenticación de doble factor está habilitada actualmente.
                <template v-slot:action>
                  <q-btn flat color="white" label="Desactivar" @click="disable2FA" :loading="loading" />
                </template>
              </q-banner>

              <q-banner
                v-else
                rounded
                class="bg-grey-2 text-grey-9 q-mb-xl border-dashed"
              >
                <template v-slot:avatar>
                  <q-icon name="info" color="primary" />
                </template>
                La autenticación de doble factor no está configurada. Te recomendamos activarla para proteger tu cuenta.
                <template v-slot:action>
                  <q-btn unelevated color="primary" label="Configurar 2FA" @click="startSetup" :loading="loading" />
                </template>
              </q-banner>

              <div class="text-h6 text-weight-bold q-mb-md">Contraseña</div>
              <p class="text-body2 text-grey-7 q-mb-lg">
                Última actualización: {{ authStore.user?.passwordUpdatedAt ? new Date(authStore.user.passwordUpdatedAt).toLocaleDateString() : 'Nunca' }}
              </p>
              <BaseButton
                outline
                color="primary"
                label="Cambiar Contraseña"
                icon="key"
                @click="showPasswordDialog = true"
              />
            </q-tab-panel>
          </q-tab-panels>
        </q-card>
      </div>
    </div>

    <!-- Setup 2FA Dialog -->
    <q-dialog v-model="showSetupDialog" persistent>
      <q-card style="width: 450px; max-width: 90vw; border-radius: 16px">
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6 text-weight-bold">Configurar 2FA</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-card-section class="q-pa-lg text-center">
          <p class="text-body2 text-grey-7 q-mb-lg">
            Escanea este código QR con tu aplicación de autenticación para vincular tu cuenta.
          </p>
          
          <div v-if="setupData" class="qr-container q-pa-md bg-white shadow-1 inline-block q-mb-lg">
            <q-img :src="setupData.qrCodeDataUrl" style="width: 200px" />
          </div>

          <div class="text-left q-mb-md">
            <div class="text-caption text-weight-bold grey-8">O ingresa el código manualmente:</div>
            <code class="block q-pa-sm bg-grey-2 rounded-borders text-center text-weight-bold">
              {{ setupData?.secret }}
            </code>
          </div>

          <q-separator class="q-my-lg" />

          <div class="text-left q-mb-sm">
            <div class="text-weight-bold">Código de verificación</div>
            <div class="text-caption text-grey-7">Ingresa el código de 6 dígitos que muestra tu app.</div>
          </div>
          
          <q-input
            v-model="verificationCode"
            outlined

            mask="######"
            placeholder="000000"
            class="q-mb-md text-h6"
            input-class="text-center text-weight-bolder letter-spacing-lg"
          />

          <BaseButton
            class="full-width"
            color="primary"
            label="Verificar y Activar"
            :loading="loading"
            :disabled="verificationCode.length !== 6"
            @click="verifyAndEnable"
          />
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- Backup Codes Dialog -->
    <q-dialog v-model="showBackupCodesDialog" persistent>
      <q-card style="width: 450px; max-width: 90vw; border-radius: 16px">
        <q-card-section class="bg-primary text-white q-pa-lg">
          <div class="text-h6 text-weight-bold">¡Doble Factor Activado!</div>
          <div class="text-subtitle2">Códigos de Respaldo Guardados</div>
        </q-card-section>

        <q-card-section class="q-pa-lg">
          <q-banner icon="warning" class="bg-warning text-white q-mb-lg rounded-borders">
            Guarda estos códigos en un lugar seguro. Solo se mostrarán esta vez. Puedes usarlos si pierdes acceso a tu aplicación de autenticación.
          </q-banner>

          <div class="row q-col-gutter-sm q-mb-lg">
            <div v-for="code in backupCodes" :key="code" class="col-6">
              <div class="q-pa-xs bg-grey-2 text-center rounded-borders font-mono text-weight-bold">
                {{ code }}
              </div>
            </div>
          </div>

          <div class="row q-gutter-sm">
            <BaseButton
              outline
              class="col"
              icon="content_copy"
              label="Copiar"
              @click="copyBackupCodes"
            />
            <BaseButton
              unelevated
              class="col"
              color="primary"
              label="Entendido"
              v-close-popup
            />
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- Change Password Dialog -->
    <q-dialog v-model="showPasswordDialog">
      <q-card style="width: 400px; max-width: 90vw; border-radius: 16px">
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6 text-weight-bold">Cambiar Contraseña</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-card-section class="q-pa-lg">
          <q-form @submit="submitPasswordChange" class="q-gutter-md">
            <q-input
              v-model="passwordForm.currentPassword"
              label="Contraseña Actual"
              :type="showCurrentPwd ? 'text' : 'password'"
              outlined

              required
            >
              <template v-slot:append>
                <q-icon
                  :name="showCurrentPwd ? 'visibility_off' : 'visibility'"
                  class="cursor-pointer"
                  @click="showCurrentPwd = !showCurrentPwd"
                />
              </template>
            </q-input>

            <q-input
              v-model="passwordForm.newPassword"
              label="Nueva Contraseña"
              :type="showNewPwd ? 'text' : 'password'"
              outlined

              required
              :rules="[val => val.length >= 8 || 'Mínimo 8 caracteres']"
            >
              <template v-slot:append>
                <q-icon
                  :name="showNewPwd ? 'visibility_off' : 'visibility'"
                  class="cursor-pointer"
                  @click="showNewPwd = !showNewPwd"
                />
              </template>
            </q-input>

            <q-input
              v-model="passwordForm.confirmPassword"
              label="Confirmar Nueva Contraseña"
              type="password"
              outlined

              required
              :rules="[val => val === passwordForm.newPassword || 'Las contraseñas no coinciden']"
            />

            <div class="row q-mt-lg">
              <BaseButton
                class="full-width"
                color="primary"
                label="Actualizar Contraseña"
                type="submit"
                :loading="loading"
              />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>

  </q-page>
</template>

<style scoped>
.profile-card {
  border-radius: 20px;
  background: white;
  height: 100%;
}

.settings-card {
  border-radius: 20px;
  background: white;
}

.border-dashed {
  border: 2px dashed #e0e0e0;
}

.qr-container {
  border-radius: 12px;
}

.letter-spacing-lg {
  letter-spacing: 0.5rem;
}

.font-mono {
  font-family: monospace;
}
</style>
