import { ref, computed, watch } from 'vue';

/**
 * useFilterSelect — Composable para manejar lógica de filtrado local en QSelect/BaseSelect.
 * 
 * @param allOptions Lista completa de opciones (estática o reactiva).
 * @param searchField Campo por el cual filtrar (opcional, si es array de objetos).
 */
export function useFilterSelect<T>(allOptions: T[] | { value: T[] }, searchField?: keyof T) {
  const filteredOptions = ref<T[]>([]);

  const optionsRaw = computed(() => {
    return Array.isArray(allOptions) ? allOptions : allOptions.value;
  });

  watch(optionsRaw, (newVal) => {
    filteredOptions.value = newVal;
  }, { deep: true, immediate: true });

  const filterFn = (val: string, update: (callback: () => void) => void) => {
    if (val === '') {
      update(() => {
        filteredOptions.value = optionsRaw.value;
      });
      return;
    }

    update(() => {
      const needle = val.toLowerCase();
      filteredOptions.value = optionsRaw.value.filter((v: any) => {
        const text = searchField ? String(v[searchField]) : String(v);
        return text.toLowerCase().indexOf(needle) > -1;
      });
    });
  };

  return {
    filteredOptions,
    filterFn
  };
}
