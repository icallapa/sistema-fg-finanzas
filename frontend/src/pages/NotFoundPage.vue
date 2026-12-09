<script setup lang="ts">
/**
 * Página 404 — No encontrado.
 */
import { useRouter } from 'vue-router';

const router = useRouter();

function goHome(): void {
  router.push('/');
}
</script>

<template>
  <q-layout>
    <q-page-container>
      <q-page class="flex flex-center">
        <div class="text-center">
          <div class="text-h1 text-weight-bold text-grey-4 q-mb-md">
            404
          </div>
          <div class="text-h5 text-grey-8 q-mb-sm">
            Página no encontrada
          </div>
          <p class="text-body1 text-grey-6 q-mb-lg">
            La página que busca no existe o fue movida.
          </p>
          <q-btn
            color="primary"
            label="Ir al inicio"
            icon="home"
            unelevated
            rounded
            @click="goHome"
          />
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>
