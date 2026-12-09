<script setup lang="ts">
/**
 * AuthSecurityBadge — Insignia de seguridad criptográfica con cifrado TLS 1.3.
 */
interface Props {
  text?: string;
  icon?: string;
}

withDefaults(defineProps<Props>(), {
  text: 'Conexión segura de grado médico con cifrado TLS 1.3 de 256 bits',
  icon: 'verified_user',
});
</script>

<template>
  <div class="security-badge-pill row items-center justify-center">
    <q-icon :name="icon" size="15px" color="teal-3" class="q-mr-xs" />
    <span>{{ text }}</span>
  </div>
</template>

<style scoped>
.security-badge-pill {
  font-size: 0.66rem;
  color: #64748b;
  text-align: center;
  background: rgba(15, 23, 42, 0.4);
  padding: clamp(4px, 0.8vh, 6px) 10px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.04);
}
</style>
