<script setup lang="ts">
/**
 * BaseInput — Componente base para inputs con estilo corporativo.
 */
import { computed } from 'vue';

const props = withDefaults(defineProps<{
  modelValue?: string | number | null;
  label?: string;
  placeholder?: string;
  type?: 'text' | 'password' | 'email' | 'number' | 'textarea' | 'date' | 'time';
  outlined?: boolean;
  dense?: boolean;
  rounded?: boolean;
  rules?: ((val: any) => string | true)[];
  lazyRules?: boolean | 'ondemand';
  readonly?: boolean;
  disable?: boolean;
  loading?: boolean;
  clearable?: boolean;
  debounce?: string | number;
  autogrow?: boolean;
  autocomplete?: string;
  filled?: boolean;
}>(), {
  outlined: false,
  dense: true,
  filled: false
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number | null): void;
  (e: 'clear'): void;
  (e: 'focus', event: Event): void;
  (e: 'blur', event: Event): void;
}>();

const value = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val ?? null),
});
</script>

<template>
  <q-input
    v-model="value"
    :label="label"
    :placeholder="placeholder"
    :type="type"
    :outlined="outlined"
    :dense="dense"
    :rounded="rounded"
    :rules="rules"
    :lazy-rules="lazyRules"
    :readonly="readonly"
    :disable="disable"
    :loading="loading"
    :clearable="clearable"
    :debounce="debounce"
    :autogrow="autogrow"
    :autocomplete="autocomplete"
    :filled="filled"
    @clear="emit('clear')"
    @focus="emit('focus', $event)"
    @blur="emit('blur', $event)"
  >
    <template v-for="(_, name) in $slots" :key="name" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps || {}" />
    </template>
  </q-input>
</template>
