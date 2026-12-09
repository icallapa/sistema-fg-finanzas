<script setup lang="ts">
/**
 * AuthLayout — Layout fullscreen limpio y adaptativo sin scrollbars residuales.
 */
</script>

<template>
  <q-layout view="lHh Lpr lFf" class="auth-layout-root">
    <q-page-container class="auth-page-container">
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<style scoped>
.auth-layout-root {
  min-height: 100vh;
  height: 100vh;
  max-height: 100vh;
  width: 100%;
  max-width: 100vw;
  overflow: hidden;
  background-color: #060d17;
}

.auth-page-container {
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
  height: 100vh;
  max-height: 100vh;
  width: 100%;
  overflow: hidden;
}
</style>
