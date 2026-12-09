<script setup lang="ts">
/**
 * BaseNoData — Componente para mostrar cuando no hay resultados en tablas o listas.
 */
defineProps<{
  icon?: string;
  message?: string;
  subMessage?: string;
  loading?: boolean;
}>();
</script>

<template>
  <div class="full-width row flex-center q-pa-xl anim-fade-in">
    <div class="text-center" v-if="!loading">
      <q-icon 
        :name="icon || 'cloud_off'" 
        size="84px" 
        color="grey-4" 
        class="q-mb-md" 
      />
      <div class="text-h6 text-grey-7 text-weight-medium">
        {{ message || 'No hay registros disponibles' }}
      </div>
      <div class="text-grey-5 q-mt-sm">
        {{ subMessage || 'Intente ajustar sus filtros o cree un nuevo registro.' }}
      </div>
    </div>
    <div v-else class="text-center">
      <q-spinner-dots color="primary" size="40px" />
      <div class="text-grey-6 q-mt-md">Cargando datos...</div>
    </div>
  </div>
</template>

<style scoped>
.anim-fade-in {
  animation: fadeIn 0.5s ease;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
