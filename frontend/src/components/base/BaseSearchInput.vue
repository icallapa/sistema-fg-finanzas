<script setup lang="ts">
/**
 * BaseSearchInput — Autocompletado basado en QInput + QMenu.
 * Se comporta como un input de texto pero despliega coincidencias del servidor.
 */
import { ref, watch } from 'vue';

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
   // Valor a mostrar inicialmente si ya hay un ID
  initialDisplayValue?: string;
  disable?: boolean;
}>(), {
  dense: true,
  clearable: true,
  optionLabel: 'nombre',
  optionValue: 'id',
  disable: false,
});

const emit = defineEmits(['update:modelValue', 'selected']);

const searchText = ref(props.initialDisplayValue || '');
const options = ref<any[]>([]);
const loading = ref(false);
const showMenu = ref(false);
const inputRef = ref<any>(null); // Ref para el QInput
let timeout: any = null;

// Sincronizar texto de búsqueda si cambia el valor inicial externamente
watch(() => props.initialDisplayValue, (val) => {
  if (val) searchText.value = val;
});

// Limpiar texto visual cuando el modelo se limpia (ej: tras agregar línea)
watch(() => props.modelValue, (newVal) => {
  if (!newVal) {
    searchText.value = '';
    options.value = [];
  }
});

const onInput = (val: string | number | null) => {
  const searchVal = String(val || '');
  searchText.value = searchVal;
  
  if (timeout) clearTimeout(timeout);
  
  if (searchVal.length < 2) {
    options.value = [];
    showMenu.value = false;
    return;
  }

  timeout = setTimeout(async () => {
    loading.value = true;
    try {
      const res = await props.searchFn({ search: searchVal, limit: 10, page: 1 });
      options.value = res.data;
      showMenu.value = options.value.length > 0;
    } catch (err) {
      options.value = [];
    } finally {
      loading.value = false;
    }
  }, 400);
};

const selectOption = (opt: any) => {
  searchText.value = opt[props.optionLabel];
  showMenu.value = false;
  emit('update:modelValue', opt[props.optionValue]);
  emit('selected', opt);
  // Devolver el foco al input
  inputRef.value?.focus();
};

const onClear = () => {
  searchText.value = '';
  options.value = [];
  emit('update:modelValue', null);
  emit('selected', null);
  // Devolver el foco al input
  inputRef.value?.focus();
};

defineExpose({
  focus: () => inputRef.value?.focus(),
});
</script>

<template>
  <div class="relative-position">
    <q-input
      ref="inputRef"
      v-model="searchText"
      :label="label"
      :placeholder="placeholder"
      :dense="dense"
      :loading="loading"
      :clearable="clearable && !disable"
      :rules="rules"
      :disable="disable"
      hide-bottom-space
      @update:model-value="onInput"
      @clear="onClear"
      autocomplete="off"
    >
      <template v-slot:append>
        <q-icon name="search" size="xs" />
      </template>
    </q-input>

    <q-menu
      v-model="showMenu"
      fit
      no-parent-event
      no-focus
      no-refocus
      anchor="bottom left"
      self="top left"
      transition-show="jump-down"
      transition-hide="jump-up"
      class="bg-white"
    >
      <q-list style="min-width: 100px">
        <q-item
          v-for="opt in options"
          :key="opt[optionValue]"
          clickable
          v-ripple
          @click="selectOption(opt)"
        >
          <slot name="option" :option="opt">
            <q-item-section>
              <q-item-label>{{ opt[optionLabel] }}</q-item-label>
              <q-item-label caption v-if="opt.skuCodigo || opt.ruc">
                {{ opt.skuCodigo || opt.ruc }}
              </q-item-label>
            </q-item-section>
          </slot>
        </q-item>
      </q-list>
    </q-menu>
  </div>
</template>
