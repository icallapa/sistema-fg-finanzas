<script setup lang="ts">
/**
 * Página 403 — No autorizado.
 */
import { useRouter } from 'vue-router';

const router = useRouter();

function goBack(): void {
  router.push('/');
}
</script>

<template>
  <q-layout>
    <q-page-container>
      <q-page class="flex flex-center">
        <div class="text-center">
          <div class="text-h1 text-weight-bold text-negative q-mb-md">
            403
          </div>
          <div class="text-h5 text-grey-8 q-mb-sm">
            Acceso denegado
          </div>
          <p class="text-body1 text-grey-6 q-mb-lg">
            No tiene permisos para acceder a esta página.
          </p>
          <q-btn
            color="primary"
            label="Volver al inicio"
            icon="home"
            unelevated
            rounded
            @click="goBack"
          />
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>
