<script setup lang="ts">
import { ref } from 'vue';
import { useQuasar } from 'quasar';
import BaseButton from '@/components/base/BaseButton.vue';

const props = withDefaults(
  defineProps<{
    logoUrl: string | null;
    corpName: string;
    systemName: string;
    maxSizeMb?: number;
    readonly?: boolean;
  }>(),
  {
    maxSizeMb: 2,
    readonly: false,
  },
);

const emit = defineEmits<{
  (e: 'update:logoUrl', value: string | null): void;
}>();

const $q = useQuasar();
const fileInputRef = ref<HTMLInputElement | null>(null);

function triggerUpload(): void {
  fileInputRef.value?.click();
}

function handleFileSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  const maxBytes = props.maxSizeMb * 1024 * 1024;
  if (file.size > maxBytes) {
    $q.notify({
      type: 'negative',
      message: `La imagen no debe superar los ${props.maxSizeMb} MB`,
    });
    input.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = (e: ProgressEvent<FileReader>): void => {
    const result = typeof e.target?.result === 'string' ? e.target.result : null;
    emit('update:logoUrl', result);
  };
  reader.readAsDataURL(file);
  input.value = '';
}

function clearLogo(): void {
  emit('update:logoUrl', null);
}
</script>

<template>
  <q-card flat bordered class="rounded-borders q-pa-lg">
    <div class="column items-center text-center">
      <q-avatar
        size="148px"
        square
        class="q-mb-md shadow-2 bg-grey-1 logo-preview-box"
      >
        <img
          v-if="logoUrl"
          :src="logoUrl"
          alt="Logo corporativo"
          class="logo-preview-img"
        />
        <q-icon v-else name="business" size="76px" color="grey-4" />
      </q-avatar>

      <div class="text-h6 text-primary text-weight-bold q-mb-xs">
        {{ corpName }}
      </div>
      <q-badge outline color="primary" class="q-mb-sm">
        {{ systemName }}
      </q-badge>
      <div class="text-caption text-grey-7 q-mb-md">
        Parámetro <code>corp.logo_url</code> para barra superior y reportes PDF
      </div>

      <input
        ref="fileInputRef"
        type="file"
        accept="image/*"
        class="hidden"
        @change="handleFileSelected"
      />

      <div v-if="!readonly" class="row q-gutter-sm justify-center">
        <BaseButton
          v-can="'configuracion:update'"
          label="Cambiar Logo"
          icon="upload"
          color="primary"
          unelevated
          :flat="false"
          @click="triggerUpload"
        />
        <BaseButton
          v-if="logoUrl"
          v-can="'configuracion:update'"
          label="Quitar"
          icon="delete_outline"
          color="negative"
          @click="clearLogo"
        />
      </div>
    </div>
  </q-card>
</template>

<style scoped>
.logo-preview-box {
  border: 2px dashed #cbd5e1;
  border-radius: 12px;
}

.logo-preview-img {
  object-fit: contain;
  width: 100%;
  height: 100%;
  padding: 8px;
}
</style>
