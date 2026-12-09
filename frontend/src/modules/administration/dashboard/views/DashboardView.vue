<script setup lang="ts">
/**
 * Dashboard — Página principal tras login.
 */
import { useAuthStore } from '@/core/store/auth.store';
import { useAuthPermissions } from '@/core/composables/useAuthPermissions';

const authStore = useAuthStore();
const { userRoles, userPermissions } = useAuthPermissions();
</script>

<template>
  <q-page class="app-page">
    <div class="app-page-title">
      Bienvenido, {{ authStore.userFullName }}
    </div>
    <div class="app-page-subtitle">
      Panel de administración del sistema
    </div>

    <div class="row q-col-gutter-md q-mt-sm">
      <!-- Quick Stats Cards -->
      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="app-card">
          <q-card-section>
            <div class="row items-center no-wrap">
              <div class="col">
                <div class="text-caption text-grey-6 text-uppercase">
                  Roles
                </div>
                <div class="text-h5 text-weight-bold text-grey-9">
                  {{ userRoles.length }}
                </div>
              </div>
              <q-avatar
                color="blue-1"
                text-color="primary"
                icon="badge"
                size="48px"
              />
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="app-card">
          <q-card-section>
            <div class="row items-center no-wrap">
              <div class="col">
                <div class="text-caption text-grey-6 text-uppercase">
                  Permisos
                </div>
                <div class="text-h5 text-weight-bold text-grey-9">
                  {{ userPermissions.length }}
                </div>
              </div>
              <q-avatar
                color="green-1"
                text-color="positive"
                icon="verified_user"
                size="48px"
              />
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="app-card">
          <q-card-section>
            <div class="row items-center no-wrap">
              <div class="col">
                <div class="text-caption text-grey-6 text-uppercase">
                  Estado
                </div>
                <div class="text-h6 text-weight-bold text-positive">
                  Activo
                </div>
              </div>
              <q-avatar
                color="green-1"
                text-color="positive"
                icon="check_circle"
                size="48px"
              />
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="app-card">
          <q-card-section>
            <div class="row items-center no-wrap">
              <div class="col">
                <div class="text-caption text-grey-6 text-uppercase">
                  Email
                </div>
                <div
                  class="text-body2 text-weight-medium text-grey-8 ellipsis"
                  style="max-width: 160px"
                >
                  {{ authStore.user?.email }}
                </div>
              </div>
              <q-avatar
                color="orange-1"
                text-color="warning"
                icon="email"
                size="48px"
              />
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Welcome Card -->
    <q-card class="app-card q-mt-lg">
      <q-card-section>
        <div class="text-h6 text-weight-bold q-mb-sm">
          Inicio rápido
        </div>
        <p class="text-body2 text-grey-7">
          Desde este panel puedes gestionar usuarios, roles, permisos y visualizar la auditoría del sistema.
          Utiliza el menú lateral para navegar entre las secciones disponibles.
        </p>
      </q-card-section>
    </q-card>
  </q-page>
</template>
