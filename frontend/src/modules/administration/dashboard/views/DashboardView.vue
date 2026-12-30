<script setup lang="ts">
/**
 * Dashboard — Página principal tras login.
 */
import { onMounted } from 'vue';
import { useConfigurationStore } from '@/core/store/configuration.store';

const configStore = useConfigurationStore();

onMounted(() => {
  void configStore.loadConfiguration();
});
</script>

<template>
  <q-page class="app-page column">
    <!-- Centered Logo & System Name Card -->
    <q-card class="app-card col column full-width">
      <q-card-section class="col column items-center justify-center text-center q-py-xl">
        <img
          src="/images/logo.png"
          :alt="configStore.systemName"
          style="max-width: 240px; max-height: 160px; object-fit: contain"
          class="q-mb-md"
        />
        <div class="text-h4 text-weight-bold text-primary">
          {{ configStore.systemName }}
        </div>
        <div v-if="configStore.systemDescription" class="text-subtitle1 text-grey-7 q-mt-xs">
          {{ configStore.systemDescription }}
        </div>
      </q-card-section>
    </q-card>
  </q-page>
</template>
