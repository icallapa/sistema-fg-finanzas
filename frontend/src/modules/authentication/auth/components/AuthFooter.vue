<script setup lang="ts">
import { computed } from 'vue';
import { useConfigurationStore } from '@/core/store/configuration.store';

/**
 * AuthFooter — Pie de página para vistas de autenticación alimentado desde configurations.
 */
interface Props {
  companyName?: string;
  year?: number;
}

const props = withDefaults(defineProps<Props>(), {
  companyName: undefined,
  year: () => new Date().getFullYear(),
});

const configStore = useConfigurationStore();

const resolvedCompanyName = computed(() => props.companyName || configStore.corporationName);
</script>

<template>
  <footer class="pane-footer row items-center justify-between text-caption text-blue-grey-4">
    <div>© {{ year }} {{ resolvedCompanyName }}</div>
  </footer>
</template>

<style scoped>
.pane-footer {
  padding-top: clamp(8px, 1.4vh, 14px);
  border-top: 1px solid rgba(255, 255, 255, 0.04);
  font-size: 0.72rem;
}

.support-link {
  color: #38bdf8;
  text-decoration: none;
  font-weight: 600;
}

.support-link:hover {
  text-decoration: underline;
}
</style>
