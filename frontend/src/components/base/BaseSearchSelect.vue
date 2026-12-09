<script setup lang="ts">
/**
 * BaseSearchSelect — Selector con búsqueda en servidor (Server-Side Filter).
 * Útil para catálogos grandes (Productos, Proveedores).
 */
import { ref } from 'vue';

const props = withDefaults(defineProps<{
  modelValue?: any;
  label?: string;
  placeholder?: string;
  searchFn: (query: { search: string, limit: number, page: number }) => Promise<{ data: any[] }>;
  optionLabel?: string;
  optionValue?: string;
  dense?: boolean;
  clearable?: boolean;
  rules?: any[];
  mapOptions?: boolean;
  emitValue?: boolean;
}>(), {
  dense: true,
  clearable: true,
  optionLabel: 'nombre',
  optionValue: 'id',
  mapOptions: true,
  emitValue: true,
});

const emit = defineEmits(['update:modelValue', 'selected']);

const options = ref<any[]>([]);
const loading = ref(false);

const filterFn = async (val: string, update: Function, abort: Function) => {
  // Solo buscar si hay al menos 2 caracteres o si está vacío para cargar iniciales
  if (val.length < 2 && val !== '') {
    abort();
    return;
  }

  loading.value = true;
  try {
    const res = await props.searchFn({ search: val, limit: 50, page: 1 });
    update(() => {
      options.value = res.data;
    });
  } catch (err) {
    abort();
  } finally {
    loading.value = false;
  }
};

const onUpdate = (val: any) => {
  emit('update:modelValue', val);
  // Si no emitimos value, podemos emitir el objeto completo
  if (!props.emitValue) {
    const obj = options.value.find(o => o[props.optionValue] === val);
    emit('selected', obj);
  }
};
</script>

<template>
  <q-select
    :model-value="modelValue"
    @update:model-value="onUpdate"
    use-input
    fill-input
    hide-selected
    :options="options"
    :label="label"
    :placeholder="placeholder"
    :loading="loading"
    :dense="dense"
    :clearable="clearable"
    :option-label="optionLabel"
    :option-value="optionValue"
    :emit-value="emitValue"
    :map-options="mapOptions"
    :rules="rules"
    input-debounce="400"
    @filter="filterFn"
  >
    <template v-slot:no-option>
      <q-item>
        <q-item-section class="text-grey">
          {{ loading ? 'Buscando...' : 'Sin resultados' }}
        </q-item-section>
      </q-item>
    </template>
    
    <!-- Custom slots from parent -->
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps" />
    </template>
  </q-select>
</template>
