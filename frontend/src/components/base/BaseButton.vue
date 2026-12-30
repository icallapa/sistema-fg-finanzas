<script setup lang="ts">
/**
 * BaseButton — Componente base para botones con estilo estándar (flat por defecto).
 */
interface Props {
  label?: string;
  icon?: string;
  color?: string;
  flat?: boolean;
  loading?: boolean;
  type?: 'button' | 'submit' | 'reset';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  unelevated?: boolean;
  round?: boolean;
  dense?: boolean;
  noCaps?: boolean;
}

withDefaults(defineProps<Props>(), {
  color: 'primary',
  flat: true,
  type: 'button',
  dense: true,
  noCaps: true,
});

defineEmits<{
  (e: 'click', event: Event): void;
}>();
</script>

<template>
  <q-btn
    :label="label"
    :icon="icon"
    :color="color"
    :flat="flat"
    :loading="loading"
    :type="type"
    :size="size"
    :unelevated="unelevated"
    :round="round"
    :dense="dense"
    :no-caps="noCaps"
    class="text-weight-bold q-px-md"
    @click="$emit('click', $event)"
  >
    <template v-for="(_, name) in $slots" :key="name" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps || {}" />
    </template>
  </q-btn>
</template>
