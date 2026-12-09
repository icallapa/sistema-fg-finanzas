<script setup lang="ts">
/**
 * BaseHelp — Componente reutilizable para mostrar ayuda o información contextual.
 * Puede usarse con un mensaje simple o contenido personalizado vía slot.
 */
interface Props {
  title?: string;
  message?: string | string[];
  icon?: string;
  color?: string;
  size?: string;
  tooltip?: boolean; // Si es true, usa QTooltip. Si es false (default), usa QMenu/Popup.
}

const props = withDefaults(defineProps<Props>(), {
  icon: 'help_outline',
  color: 'grey-7',
  size: 'sm',
  tooltip: false,
});
</script>

<template>
  <div class="display-inline-block cursor-help">
    <q-icon
      :name="icon"
      :color="color"
      :size="size"
      class="q-ml-xs"
    >
      <q-tooltip v-if="tooltip" class="bg-grey-9 text-body2 q-pa-sm" style="max-width: 300px">
        <div v-if="title" class="text-weight-bold q-mb-xs">{{ title }}</div>
        <div v-if="typeof message === 'string'">{{ message }}</div>
        <div v-else-if="Array.isArray(message)">
          <div v-for="(msg, index) in message" :key="index" class="q-mb-xs">• {{ msg }}</div>
        </div>
        <slot />
      </q-tooltip>

      <q-menu v-else class="q-pa-md" style="max-width: 350px">
        <div v-if="title" class="text-subtitle2 text-weight-bold q-mb-sm text-primary">
          {{ title }}
        </div>
        <div class="text-body2 text-grey-8">
          <div v-if="typeof message === 'string'">{{ message }}</div>
          <div v-else-if="Array.isArray(message)">
            <div v-for="(msg, index) in message" :key="index" class="q-mb-sm">• {{ msg }}</div>
          </div>
          <slot />
        </div>
      </q-menu>
    </q-icon>
  </div>
</template>

<style scoped>
.display-inline-block {
  display: inline-block;
  vertical-align: middle;
}
</style>
