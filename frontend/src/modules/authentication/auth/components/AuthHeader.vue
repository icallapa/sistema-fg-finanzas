<script setup lang="ts">
import { computed } from 'vue';
import { useConfigurationStore } from '@/core/store/configuration.store';

/**
 * AuthHeader — Encabezado corporativo de autenticación alimentado desde configurations.
 */
interface Props {
  lang?: string;
  clickableBrand?: boolean;
  systemName?: string;
  systemDescription?: string;
  logoUrl?: string;
}

const props = withDefaults(defineProps<Props>(), {
  lang: 'ES',
  clickableBrand: false,
  systemName: undefined,
  systemDescription: undefined,
  logoUrl: undefined,
});

const emit = defineEmits<{
  (e: 'update:lang', value: string): void;
  (e: 'brand-click'): void;
}>();

const configStore = useConfigurationStore();

const resolvedSystemName = computed(() => props.systemName || configStore.systemName);
const resolvedSystemDescription = computed(
  () => props.systemDescription || configStore.systemDescription,
);
const resolvedLogoUrl = computed(() => props.logoUrl || configStore.logoUrl);
</script>

<template>
  <header class="pane-header row items-center justify-between">
    <div
      class="row items-center no-wrap brand-badge-wrapper"
      :class="{ 'cursor-pointer': clickableBrand }"
      @click="emit('brand-click')"
    >
      <div class="brand-avatar-box q-mr-sm">
        <img
          v-if="resolvedLogoUrl"
          :src="resolvedLogoUrl"
          alt="Logo"
          class="brand-logo-img"
        />
        <q-icon v-else name="verified_user" color="cyan-3" size="20px" />
      </div>
      <div>
        <div class="row items-center no-wrap q-gutter-x-xs">
          <span class="erp-badge">{{ resolvedSystemName }}</span>
        </div>
        <div class="text-caption text-blue-grey-4 brand-subtitle">
          {{ resolvedSystemDescription }}
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.pane-header {
  margin-bottom: clamp(8px, 1.6vh, 20px);
}

.brand-avatar-box {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: rgba(14, 165, 233, 0.12);
  border: 1px solid rgba(56, 189, 248, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.brand-logo-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 3px;
}

.erp-badge {
  font-size: 0.62rem;
  font-weight: 700;
  color: #38bdf8;
  background: rgba(56, 189, 248, 0.12);
  border: 1px solid rgba(56, 189, 248, 0.25);
  border-radius: 4px;
  padding: 1px 5px;
  letter-spacing: 0.05em;
}

.brand-subtitle {
  font-size: 0.7rem;
  letter-spacing: 0.01em;
  margin-top: 1px;
}
</style>
