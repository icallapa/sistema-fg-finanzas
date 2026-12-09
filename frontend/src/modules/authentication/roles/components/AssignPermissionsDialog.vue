<script setup lang="ts">
/**
 * AssignPermissionsDialog — Selector de permisos mejorado y escalable.
 * Agrupa permisos por recurso y permite filtrado rápido.
 */
import { ref, watch, computed } from 'vue';
import type { Permission, Role } from '@/models';
import { permissionService } from '@/modules/authentication/permissions/services/permission.service';
import { handleError } from '@/core/http/error-handler';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseInput from '@/components/base/BaseInput.vue';

const props = defineProps<{
  modelValue: boolean;
  role: Role | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'assign', permissionIds: string[]): void;
}>();

const allPermissions = ref<Permission[]>([]);
const selectedPermissionIds = ref<string[]>([]);
const loadingPermissions = ref(false);
const filter = ref('');

// Load all permissions when dialog opens
watch(() => props.modelValue, async (open) => {
  if (open) {
    filter.value = '';
    await loadPermissions();
    if (props.role?.permissions) {
      selectedPermissionIds.value = props.role.permissions.map((p) => p.id);
    }
  }
});

async function loadPermissions(): Promise<void> {
  loadingPermissions.value = true;
  try {
    // Aumentamos el límite para cargar todos los permisos disponibles
    const response = await permissionService.getAll({ page: 1, limit: 1000 });
    allPermissions.value = response.data;
  } catch (error: unknown) {
    handleError(error);
  } finally {
    loadingPermissions.value = false;
  }
}

// Lógica de agrupamiento y filtrado
const groupedPermissions = computed(() => {
  const filtered = allPermissions.value.filter(p => 
    p.name.toLowerCase().includes(filter.value.toLowerCase()) ||
    p.resource.toLowerCase().includes(filter.value.toLowerCase())
  );

  const groups: Record<string, Permission[]> = {};
  filtered.forEach(p => {
    const resource = p.resource || 'OTROS';
    if (!groups[resource]) groups[resource] = [];
    groups[resource].push(p);
  });
  
  return groups;
});

const resourceNames = computed(() => Object.keys(groupedPermissions.value).sort());

// Helpers para selección masiva por grupo
function isGroupSelected(resource: string): boolean {
  const groupIds = groupedPermissions.value[resource].map(p => p.id);
  return groupIds.every(id => selectedPermissionIds.value.includes(id));
}

function toggleGroup(resource: string): void {
  const groupIds = groupedPermissions.value[resource].map(p => p.id);
  const allSelected = isGroupSelected(resource);

  if (allSelected) {
    // Deseleccionar todos los del grupo
    selectedPermissionIds.value = selectedPermissionIds.value.filter(id => !groupIds.includes(id));
  } else {
    // Seleccionar todos los del grupo (evitando duplicados)
    const newIds = groupIds.filter(id => !selectedPermissionIds.value.includes(id));
    selectedPermissionIds.value = [...selectedPermissionIds.value, ...newIds];
  }
}

function handleAssign(): void {
  emit('assign', selectedPermissionIds.value);
}
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    :title="`Gestión de Permisos: ${role?.name ?? ''}`"
    persistent
    max-width="900px"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <!-- Search Bar -->
    <div class="q-px-md q-pt-md">
      <BaseInput
        v-model="filter"
        placeholder="Buscar permiso por nombre o módulo..."

        outlined
        clearable
      >
        <template #prepend>
          <q-icon name="search" />
        </template>
      </BaseInput>
    </div>

    <!-- Content -->
    <div class="q-pa-md scroll" style="max-height: 65vh;">
      <div v-if="loadingPermissions" class="q-gutter-y-sm">
        <q-skeleton v-for="n in 6" :key="n" type="rect" height="45px" />
      </div>

      <div v-else-if="allPermissions.length === 0" class="text-center q-py-xl">
        <q-icon name="lock_open" size="64px" color="grey-3" />
        <div class="text-h6 text-grey-5">No existen permisos maestros</div>
      </div>

      <div v-else>
        <q-list bordered separator class="rounded-borders">
          <q-expansion-item
            v-for="resource in resourceNames"
            :key="resource"
            group="permissions"
            property="id"
            header-class="bg-blue-grey-1 text-weight-bold text-primary"
            expand-separator
          >
            <template #header>
              <q-item-section avatar>
                <q-icon name="folder" color="primary" />
              </q-item-section>
              <q-item-section>
                {{ resource }}
                <q-item-label caption>
                  {{ groupedPermissions[resource].length }} permisos disponibles
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-btn
                  flat

                  :color="isGroupSelected(resource) ? 'negative' : 'primary'"
                  :label="isGroupSelected(resource) ? 'Deseleccionar' : 'Todo'"
                  size="sm"
                  @click.stop="toggleGroup(resource)"
                />
              </q-item-section>
            </template>

            <q-card>
              <q-card-section class="row q-col-gutter-sm">
                <div 
                  v-for="p in groupedPermissions[resource]" 
                  :key="p.id" 
                  class="col-12 col-sm-6 col-md-4"
                >
                  <q-checkbox
                    v-model="selectedPermissionIds"
                    :val="p.id"
                    :label="p.name"
                    color="primary"

                    class="full-width q-pa-xs rounded-borders permission-item"
                  >
                    <q-tooltip v-if="p.description" anchor="top middle" self="bottom middle">
                      {{ p.description }}
                    </q-tooltip>
                  </q-checkbox>
                </div>
              </q-card-section>
            </q-card>
          </q-expansion-item>
        </q-list>
      </div>
    </div>

    <template #actions>
      <div class="row full-width items-center q-px-md">
        <div class="text-caption text-grey-7">
          <q-icon name="info" size="xs" class="q-mr-xs" />
          {{ selectedPermissionIds.length }} permisos seleccionados
        </div>
        <q-space />
        <q-btn
          flat
          label="Cancelar"
          color="grey-7"
          @click="emit('update:modelValue', false)"
        />
        <q-btn
          unelevated
          label="Guardar Permisos"
          color="primary"
          icon="save"
          @click="handleAssign"
        />
      </div>
    </template>
  </BaseDialog>
</template>

<style scoped>
.permission-item:hover {
  background: rgba(0, 0, 0, 0.03);
}
</style>
