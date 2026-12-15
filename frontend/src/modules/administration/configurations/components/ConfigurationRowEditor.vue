<script setup lang="ts">
import { computed, ref } from 'vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import { useFilterSelect } from '@/composables/useFilterSelect';
import type { ConfigurationItem, ConfigurationSelectOption } from '@/models';

const props = defineProps<{
  item: ConfigurationItem;
  modelValue: string | null;
  readonly?: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | null): void;
  (e: 'delete', item: ConfigurationItem): void;
}>();

const isDisabled = computed(() => Boolean(props.readonly) || !props.item.isEditable);

const booleanModel = computed<boolean>({
  get: () => props.modelValue === 'true',
  set: (val: boolean) => emit('update:modelValue', val ? 'true' : 'false'),
});

const textModel = computed<string>({
  get: () => props.modelValue ?? '',
  set: (val: string | number | null) =>
    emit('update:modelValue', val === null ? '' : String(val)),
});

const isSecret = computed(() => Boolean(props.item.metadata?.isSecret));
const showSecret = ref(false);

const inputType = computed<'text' | 'email' | 'number' | 'password'>(() => {
  if (isSecret.value) return showSecret.value ? 'text' : 'password';
  if (props.item.valueType === 'EMAIL') return 'email';
  if (props.item.valueType === 'NUMBER') return 'number';
  return 'text';
});

const toggleIcon = computed(() => props.item.metadata?.icon || 'tune');
const toggleColor = computed(() => props.item.metadata?.color || 'primary');

const selectOptions = computed<ConfigurationSelectOption[]>(
  () => props.item.metadata?.options ?? [],
);
const { filteredOptions: filteredSelectOptions, filterFn: filterSelectOptions } =
  useFilterSelect<ConfigurationSelectOption>(selectOptions, 'label');
</script>

<template>
  <!-- BOOLEAN ROW -->
  <q-item
    v-if="item.valueType === 'BOOLEAN'"
    tag="label"
    class="rounded-borders q-py-md config-row-card q-mb-sm"
    :disable="isDisabled"
  >
    <q-item-section avatar>
      <q-avatar size="38px" :color="`${toggleColor}-1`" :text-color="toggleColor">
        <q-icon :name="toggleIcon" size="20px" />
      </q-avatar>
    </q-item-section>

    <q-item-section>
      <q-item-label class="row items-center q-gutter-x-sm">
        <span class="text-weight-medium">{{ item.label }}</span>
        <q-badge color="grey-3" text-color="grey-8" class="text-caption">
          {{ item.key }}
        </q-badge>
        <q-badge
          :color="item.isPublic ? 'teal-1' : 'amber-1'"
          :text-color="item.isPublic ? 'teal-9' : 'amber-10'"
        >
          {{ item.isPublic ? 'Público' : 'Privado' }}
        </q-badge>
      </q-item-label>
      <q-item-label v-if="item.description" caption class="q-mt-xs">
        {{ item.description }}
      </q-item-label>
    </q-item-section>

    <q-item-section side class="row items-center no-wrap">
      <div class="row items-center no-wrap q-gutter-x-xs">
        <q-toggle
          v-model="booleanModel"
          :color="toggleColor"
          :disable="isDisabled"
        />
        <q-btn
          v-if="!item.isCoreKey && !isDisabled"
          v-can="'configuracion:update'"
          icon="delete_outline"
          color="negative"
          flat
          round
          dense
          @click.prevent="emit('delete', item)"
        />
      </div>
    </q-item-section>
  </q-item>

  <!-- COLOR / JSON / TEXT / EMAIL / NUMBER ROW -->
  <div v-else class="config-row-card rounded-borders q-pa-md q-mb-sm">
    <div class="row items-center justify-between q-mb-xs">
      <div class="row items-center q-gutter-x-sm">
        <span class="text-subtitle2 text-weight-bold">{{ item.label }}</span>
        <q-badge color="grey-3" text-color="grey-8">
          {{ item.key }}
        </q-badge>
        <q-badge
          :color="item.isPublic ? 'teal-1' : 'amber-1'"
          :text-color="item.isPublic ? 'teal-9' : 'amber-10'"
        >
          {{ item.isPublic ? 'Público' : 'Privado' }}
        </q-badge>
      </div>

      <q-btn
        v-if="!item.isCoreKey && !isDisabled"
        v-can="'configuracion:update'"
        icon="delete_outline"
        color="negative"
        flat
        round
        dense
        @click="emit('delete', item)"
      >
        <q-tooltip>Eliminar parámetro</q-tooltip>
      </q-btn>
    </div>

    <div v-if="item.description" class="text-caption text-grey-7 q-mb-sm">
      {{ item.description }}
    </div>

    <!-- SELECT DROPDOWN -->
    <BaseSelect
      v-if="item.valueType === 'SELECT' && selectOptions.length"
      v-model="textModel"
      :options="filteredSelectOptions"
      emit-value
      map-options
      use-input
      hide-selected
      fill-input
      input-debounce="0"
      :disable="isDisabled"
      @filter="filterSelectOptions"
    />

    <!-- COLOR PICKER -->
    <BaseInput
      v-else-if="item.valueType === 'COLOR'"
      v-model="textModel"
      :disable="isDisabled"
    >
      <template #prepend>
        <div
          class="color-swatch"
          :style="{ backgroundColor: textModel || '#1976D2' }"
        />
      </template>
      <template #append>
        <q-icon name="colorize" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-color v-model="textModel" />
          </q-popup-proxy>
        </q-icon>
      </template>
    </BaseInput>

    <!-- JSON TEXTAREA -->
    <BaseInput
      v-else-if="item.valueType === 'JSON'"
      v-model="textModel"
      type="textarea"
      autogrow
      :disable="isDisabled"
      :placeholder="item.metadata?.placeholder || '{ }'"
    />

    <!-- STRING / EMAIL / NUMBER / SECRET INPUT -->
    <BaseInput
      v-else
      v-model="textModel"
      :type="inputType"
      :disable="isDisabled"
      :placeholder="item.metadata?.placeholder || ''"
    >
      <template v-if="isSecret" #append>
        <q-icon
          :name="showSecret ? 'visibility_off' : 'visibility'"
          class="cursor-pointer"
          @click="showSecret = !showSecret"
        />
      </template>
    </BaseInput>
  </div>
</template>

<style scoped>
.config-row-card {
  border: 1px solid #e2e8f0;
  background-color: #ffffff;
  transition: border-color 0.2s ease;
}

.config-row-card:hover {
  border-color: #cbd5e1;
}

.color-swatch {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid rgba(0, 0, 0, 0.18);
}
</style>
