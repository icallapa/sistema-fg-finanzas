<script setup lang="ts">
/**
 * BaseDateInput â€” Input de fecha con selector de calendario (Quasar QDate).
 * Muestra el formato DD/MM/YYYY pero maneja internamente YYYY-MM-DD.
 */
import { ref, watch, onMounted } from 'vue';
import { date } from 'quasar';

const props = withDefaults(defineProps<{
  modelValue?: string | null; // Formato esperado YYYY-MM-DD
  label?: string;
  dense?: boolean;
  rules?: any[];
  clearable?: boolean;
  disable?: boolean;
}>(), {
  dense: true,
  clearable: false,
});

const emit = defineEmits(['update:modelValue']);

// Valor para mostrar en el input (DD/MM/YYYY)
const displayValue = ref('');

// Sincronizar hacia afuera cuando cambia el input manual (si el usuario escribe)
const onInputChange = (val: string | number | null) => {
  const text = String(val || '');
  if (text.length === 10) {
    // Intentar extraer DD/MM/YYYY a objeto Date
    const d = date.extractDate(text, 'DD/MM/YYYY');
    if (d instanceof Date && !isNaN(d.getTime())) {
      emit('update:modelValue', date.formatDate(d, 'YYYY-MM-DD'));
    }
  } else if (!text) {
    emit('update:modelValue', null);
  }
};

// Sincronizar desde adentro hacia el input cuando cambia el modelo u options
watch(() => props.modelValue, (newVal) => {
  if (newVal) {
    // Convertir de YYYY-MM-DD a DD/MM/YYYY
    const d = date.extractDate(newVal, 'YYYY-MM-DD');
    displayValue.value = date.formatDate(d, 'DD/MM/YYYY');
  } else {
    displayValue.value = '';
  }
}, { immediate: true });

onMounted(() => {
  if (props.modelValue) {
    const d = date.extractDate(props.modelValue, 'YYYY-MM-DD');
    displayValue.value = date.formatDate(d, 'DD/MM/YYYY');
  }
});
</script>

<template>
  <q-input
    v-model="displayValue"
    :label="label"
    :dense="dense"
    :clearable="clearable"
    :rules="rules"
    :disable="disable"
    mask="##/##/####"
    fill-mask
    placeholder="DD/MM/YYYY"
    @update:model-value="onInputChange"
  >
    <template v-slot:append>
      <q-icon name="event" class="cursor-pointer">
        <q-popup-proxy cover transition-show="scale" transition-hide="scale">
          <q-date
            :model-value="modelValue"
            @update:model-value="(val) => emit('update:modelValue', val)"
            mask="YYYY-MM-DD"
            minimal
          >
            <div class="row items-center justify-end">
              <q-btn v-close-popup label="Cerrar" color="primary" flat />
            </div>
          </q-date>
        </q-popup-proxy>
      </q-icon>
    </template>
  </q-input>
</template>
