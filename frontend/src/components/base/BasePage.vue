<script setup lang="ts">
/**
 * BasePage — Container de página con título, subtítulo y toolbar.
 */
defineProps<{
  title: string;
  subtitle?: string;
}>();
</script>

<template>
  <q-page class="q-py-md q-px-none">
    <div class="row items-center q-mb-none q-px-lg">
      <div class="col">
        <h1 class="text-h5 text-weight-bold q-my-none">
          {{ title }}
        </h1>
        <p
          v-if="subtitle"
          class="text-subtitle2 text-grey-7 q-mb-sm"
        >
          {{ subtitle }}
        </p>
      </div>
      <div class="col-auto">
        <slot name="actions" />
      </div>
    </div>

    <slot />
  </q-page>
</template>
