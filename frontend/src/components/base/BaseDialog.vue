<script setup lang="ts">
/**
 * BaseDialog — Wrapper reutilizable de QDialog con API consistente.
 */
const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    title: string;
    persistent?: boolean;
    maxWidth?: string;
    showConfirm?: boolean;
    showCancel?: boolean;
    confirmLabel?: string;
    cancelLabel?: string;
  }>(),
  {
    persistent: false,
    showConfirm: true,
    showCancel: true,
    confirmLabel: 'Guardar',
    cancelLabel: 'Cancelar',
  },
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'save'): void;
  (e: 'confirm'): void;
  (e: 'cancel'): void;
}>();

function onConfirm(): void {
  emit('save');
  emit('confirm');
}

function closeDialog(): void {
  emit('update:modelValue', false);
  emit('cancel');
}
</script>

<template>
  <q-dialog
    :model-value="modelValue"
    :persistent="persistent"
    transition-show="slide-up"
    transition-hide="slide-down"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <q-card
      :style="{
        minWidth: maxWidth ? `min(${maxWidth}, 95vw)` : '500px',
        maxWidth: '95vw',
      }"
    >
      <!-- Header -->
      <q-card-section class="row items-center q-pb-sm">
        <div class="text-h6 text-weight-bold">
          {{ title }}
        </div>
        <q-space />
        <slot name="header-actions" />
        <q-btn
          v-close-popup
          icon="close"
          flat
          round
          dense
          color="grey-6"
          @click="closeDialog"
        />
      </q-card-section>

      <q-separator />

      <!-- Content -->
      <q-card-section class="q-pa-lg">
        <slot />
      </q-card-section>

      <!-- Actions -->
      <q-separator />
      <q-card-actions
        align="right"
        class="q-pa-md"
      >
        <slot name="actions">
          <q-btn
            v-if="showCancel"
            flat
            :label="cancelLabel"
            color="grey-7"
            @click="closeDialog"
          />
          <q-btn
            v-if="showConfirm"
            unelevated
            :label="confirmLabel"
            color="primary"
            @click="onConfirm"
          />
        </slot>
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
