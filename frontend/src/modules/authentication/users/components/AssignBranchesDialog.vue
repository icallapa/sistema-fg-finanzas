<script setup lang="ts">
import { ref, watch } from 'vue';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import { branchService } from '@/modules/administration/branches/services/branch.service';
import type { Branch, User } from '@/models';

const props = defineProps<{
  modelValue: boolean;
  user: User | null;
  loading: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'assign', branchIds: string[]): void;
}>();

const branches = ref<Branch[]>([]);
const selectedBranchIds = ref<string[]>([]);
const loadingBranches = ref(false);

watch(
  () => [props.modelValue, props.user] as const,
  async ([open, user]) => {
    if (!open) return;
    selectedBranchIds.value = (user?.authorizedBranches || []).map((b) => b.id);
    loadingBranches.value = true;
    try {
      branches.value = await branchService.getActive();
    } finally {
      loadingBranches.value = false;
    }
  },
);

function handleSave(): void {
  emit('assign', selectedBranchIds.value);
}
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    :title="`Agencias autorizadas — ${user ? `${user.firstName} ${user.lastName}` : ''}`"
    persistent
    @update:model-value="emit('update:modelValue', $event)"
    @cancel="emit('update:modelValue', false)"
  >
    <div class="text-caption text-grey-7 q-mb-md">
      Seleccione las agencias sobre las cuales el usuario puede consultar reportes y movimientos (Sección 1.6).
    </div>

    <div v-if="loadingBranches" class="flex flex-center q-pa-lg">
      <q-spinner color="primary" size="3em" />
    </div>

    <q-list v-else bordered separator class="rounded-borders">
      <q-item v-for="branch in branches" :key="branch.id" tag="label" clickable>
        <q-item-section side>
          <q-checkbox v-model="selectedBranchIds" :val="branch.id" color="primary" />
        </q-item-section>
        <q-item-section>
          <q-item-label class="text-weight-medium">
            {{ branch.code }} — {{ branch.name }}
          </q-item-label>
          <q-item-label caption>
            {{ branch.city || 'Sin ciudad' }} {{ branch.isHeadquarters ? '· Oficina Central' : '' }}
          </q-item-label>
        </q-item-section>
      </q-item>
    </q-list>

    <template #actions>
      <BaseButton label="Cancelar" color="grey-7" icon="close" @click="emit('update:modelValue', false)" />
      <BaseButton label="Guardar Agencias" color="primary" icon="save" :loading="loading" @click="handleSave" />
    </template>
  </BaseDialog>
</template>
