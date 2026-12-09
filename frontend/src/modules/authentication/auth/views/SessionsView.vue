<script setup lang="ts">
import BaseButton from '@/components/base/BaseButton.vue';
import { useSessionsView } from '../composables/useSessionsView';

const {
  sessions,
  loading,
  revokeSession,
  revokeAllOtherSessions,
  parseUserAgent,
  formatDate
} = useSessionsView();
</script>

<template>
  <q-page class="q-pa-lg">
    <div class="row items-center q-mb-xl">
      <div class="col">
        <h1 class="text-h4 text-weight-bold q-mb-xs">Sesiones Activas</h1>
        <p class="text-subtitle1 text-grey-7">Gestiona los dispositivos con acceso a tu cuenta.</p>
      </div>
      <div class="col-auto">
        <BaseButton 
          label="Cerrar todas las demás sesiones" 
          color="negative" 
          flat
          icon="logout"
          @click="revokeAllOtherSessions"
          :disable="sessions.length <= 1"
        />
      </div>
    </div>

    <div class="row q-col-gutter-lg">
      <div v-if="loading" class="col-12 text-center q-pa-xl">
        <q-spinner-dots color="primary" size="40px" />
      </div>

      <template v-else>
        <div v-for="session in sessions" :key="session.id" class="col-12 col-md-6 col-lg-4">
          <q-card flat bordered class="session-card">
            <q-card-section class="row items-center no-wrap">
              <q-avatar :icon="parseUserAgent(session.userAgent).icon" color="blue-1" text-color="primary" />
              
              <div class="q-ml-md">
                <div class="text-subtitle1 text-weight-bold">
                  {{ parseUserAgent(session.userAgent).label }}
                </div>
                <div class="text-caption text-grey-7">
                  <q-icon name="public" size="14px" class="q-mr-xs" />
                  {{ session.ipAddress }}
                </div>
              </div>
              
              <q-space />
              
              <q-badge v-if="session.isCurrent" color="positive" label="Actual" rounded />
            </q-card-section>

            <q-separator />

            <q-card-section class="q-py-md">
              <div class="row justify-between q-mb-sm">
                <span class="text-caption text-grey-6">Iniciada:</span>
                <span class="text-caption text-weight-medium">{{ formatDate(session.createdAt) }}</span>
              </div>
              <div class="row justify-between">
                <span class="text-caption text-grey-6">Última actividad:</span>
                <span class="text-caption text-weight-medium">{{ session.lastActivity ? formatDate(session.lastActivity) : 'Ahora' }}</span>
              </div>
            </q-card-section>

            <q-card-actions align="right" class="q-px-md q-pb-md">
              <BaseButton 
                label="Cerrar sesión" 
                color="negative" 
                flat 

                size="sm"
                icon="cancel"
                @click="revokeSession(session.id)"
              />
            </q-card-actions>
          </q-card>
        </div>

        <div v-if="sessions.length === 0" class="col-12 text-center q-pa-xl">
          <q-icon name="devices" size="100px" color="grey-3" />
          <div class="text-h6 text-grey-5 q-mt-md">No hay sesiones activas registradas.</div>
        </div>
      </template>
    </div>
  </q-page>
</template>

<style scoped>
.session-card {
  border-radius: 16px;
  transition: transform 0.2s;
}
.session-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 20px rgba(0,0,0,0.05) !important;
}
</style>
