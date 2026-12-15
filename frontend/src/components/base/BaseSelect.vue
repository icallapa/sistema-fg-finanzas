<script setup lang="ts">
/**
 * BaseSelect — Wrapper base optimizado para búsqueda y filtrado.
 */
import { computed, getCurrentInstance } from 'vue';

defineOptions({
  inheritAttrs: false
});

const props = withDefaults(
  defineProps<{
    modelValue?: any;
    dense?: boolean;
    outlined?: boolean;
  }>(),
  {
    dense: true,
    outlined: false,
  },
);

const emit = defineEmits(['update:modelValue', 'filter', 'clear']);

const value = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});

const instance = getCurrentInstance();

const onFilter = (val: string, update: (fn: () => void) => void, abort: () => void) => {
  if (instance?.vnode.props?.onFilter) {
    emit('filter', val, update, abort);
  } else {
    update(() => {});
  }
};
</script>

<template>
  <q-select
    v-bind="$attrs"
    v-model="value"
    :dense="props.dense"
    :outlined="props.outlined"
    @filter="onFilter"
    @clear="emit('clear')"
  >
    <!-- Slot por defecto para cuando no hay resultados (puede ser sobreescrito desde el padre) -->
    <template v-slot:no-option>
      <slot name="no-option">
        <q-item>
          <q-item-section class="text-grey">
            Sin resultados encontrados
          </q-item-section>
        </q-item>
      </slot>
    </template>

    <!-- Transparencia para todos los slots (option, selected-item, prepend, append, etc.) -->
    <template v-for="(_, name) in $slots" :key="name" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps || {}" />
    </template>
  </q-select>
</template>
