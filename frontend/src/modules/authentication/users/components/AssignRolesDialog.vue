<script setup lang="ts">
/**
 * AssignRolesDialog — Permite asignar roles a un usuario mediante selección múltiple.
 */
import { ref, watch, onMounted } from 'vue';
import type { User, Role } from '@/models';
import { roleService } from '../../roles/services/role.service';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import { handleError } from '@/core/http/error-handler';

const props = defineProps<{
  modelValue: boolean;
  user: User | null;
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'assign', roleIds: string[]): void;
}>();

const availableRoles = ref<Role[]>([]);
const rolesLoading = ref(false);
const selectedRoleIds = ref<string[]>([]);

async function fetchRoles(): Promise<void> {
  rolesLoading.value = true;
  try {
    // Para simplificar, obtenemos todos los roles (asumiendo que no son miles)
    const response = await roleService.getAll({ page: 1, limit: 100 });
    availableRoles.value = response.data;
  } catch (error: unknown) {
    handleError(error);
  } finally {
    rolesLoading.value = false;
  }
}

watch(() => props.user, (newUser) => {
  if (newUser) {
    selectedRoleIds.value = newUser.roles?.map(r => r.id) || [];
  } else {
    selectedRoleIds.value = [];
  }
}, { immediate: true });

function handleSave(): void {
  emit('assign', selectedRoleIds.value);
}

onMounted(() => {
  fetchRoles();
});
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    :title="`Asignar roles a: ${user?.firstName} ${user?.lastName}`"
    persistent
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div v-if="rolesLoading" class="flex flex-center q-pa-lg">
      <q-spinner color="primary" size="3em" />
    </div>

    <q-list v-else bordered separator class="rounded-borders">
      <q-item v-for="role in availableRoles" :key="role.id" tag="label" v-ripple>
        <q-item-section avatar>
          <q-checkbox v-model="selectedRoleIds" :val="role.id" color="primary" />
        </q-item-section>
        <q-item-section>
          <q-item-label>{{ role.name }}</q-item-label>
          <q-item-label caption v-if="role.description">{{ role.description }}</q-item-label>
        </q-item-section>
      </q-item>
    </q-list>

    <template #actions>
      <BaseButton
        label="Cancelar"
        color="grey-7"
        icon="close"
        @click="emit('update:modelValue', false)"
      />
      <BaseButton
        label="Guardar"
        color="primary"
        icon="save"
        :loading="loading"
        @click="handleSave"
      />
    </template>
  </BaseDialog>
</template>
