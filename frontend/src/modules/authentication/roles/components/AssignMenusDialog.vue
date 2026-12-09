<script setup lang="ts">
/**
 * AssignMenusDialog — Selector de menús para asignar a un rol.
 */
import { computed, ref, watch } from 'vue';
import type { Menu, Role } from '@/models';
import { menuService } from '@/modules/authentication/menus/services/menu.service';
import { handleError } from '@/core/http/error-handler';
import BaseDialog from '@/components/base/BaseDialog.vue';

const props = defineProps<{
  modelValue: boolean;
  role: Role | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'assign', menuIds: string[]): void;
}>();

const allMenus = ref<Menu[]>([]);
const selectedMenuIds = ref<string[]>([]);
const expanded = ref<string[]>([]);
const loadingMenus = ref(false);

// Load all menus when dialog opens
watch(() => props.modelValue, async (open) => {
  if (open) {
    await loadMenus();
    // Pre-select current role menus
    if (props.role?.menus) {
      selectedMenuIds.value = props.role.menus.map((m) => m.id);
    }
  }
});

async function loadMenus(): Promise<void> {
  loadingMenus.value = true;
  try {
    const data = await menuService.getAll();
    allMenus.value = data;
  } catch (error: unknown) {
    handleError(error);
  } finally {
    loadingMenus.value = false;
  }
}

const menuTree = computed(() => {
  const map = new Map<string, any>();
  const roots: any[] = [];

  // Crear nodos con estructura básica de q-tree
  allMenus.value.forEach((m) => {
    map.set(m.id, {
      id: m.id,
      label: m.label,
      icon: m.icon || 'folder',
      children: [],
      parentId: m.parentId,
      order: m.order,
    });
  });

  // Vincular hijos a padres
  allMenus.value.forEach((m) => {
    const node = map.get(m.id);
    if (m.parentId && map.has(m.parentId)) {
      map.get(m.parentId).children.push(node);
    } else if (!m.parentId) {
      roots.push(node);
    }
  });

  // Función recursiva para ordenar y limpiar hijos vacíos
  const processNodes = (nodes: any[]) => {
    nodes.sort((a, b) => a.order - b.order);
    nodes.forEach((n) => {
      if (n.children.length > 0) {
        processNodes(n.children);
      } else {
        delete n.children; // q-tree prefiere que no haya children si está vacío
      }
    });
  };

  processNodes(roots);
  return roots;
});

function selectAll(): void {
  selectedMenuIds.value = allMenus.value.map((m) => m.id);
}

function deselectAll(): void {
  selectedMenuIds.value = [];
}

function expandAll(): void {
  const allIds: string[] = [];
  const traverse = (nodes: any[]) => {
    nodes.forEach((n) => {
      if (n.children && n.children.length > 0) {
        allIds.push(n.id);
        traverse(n.children);
      }
    });
  };
  traverse(menuTree.value);
  expanded.value = allIds;
}

function collapseAll(): void {
  expanded.value = [];
}

function getSelectionCount(node: any): { selected: number; total: number } | null {
  if (!node.children || node.children.length === 0) return null;

  let total = 0;
  let selected = 0;

  const traverse = (n: any) => {
    n.children?.forEach((child: any) => {
      total++;
      if (selectedMenuIds.value.includes(child.id)) {
        selected++;
      }
      traverse(child);
    });
  };

  traverse(node);
  return { selected, total };
}

function handleAssign(): void {
  // Asegurar que si un hijo está seleccionado, su padre también se envíe
  // (Esto depende de los requerimientos del backend)
  const finalIds = new Set([...selectedMenuIds.value]);
  
  if (selectedMenuIds.value.length > 0) {
    allMenus.value.forEach(m => {
      if (selectedMenuIds.value.includes(m.id) && m.parentId) {
        finalIds.add(m.parentId);
      }
    });
  }
  
  emit('assign', Array.from(finalIds));
}
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    :title="`Asignar menús a: ${role?.name ?? ''}`"
    persistent
    max-width="800px"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div
      v-if="loadingMenus"
      class="q-pa-md"
    >
      <q-skeleton
        v-for="n in 5"
        :key="n"
        type="rect"
        height="36px"
        class="q-mb-sm"
        animation="wave"
      />
    </div>

    <div
      v-else-if="allMenus.length === 0"
      class="text-center q-py-lg"
    >
      <q-icon
        name="menu_book"
        size="48px"
        color="grey-4"
      />
      <div class="text-grey-5 q-mt-sm">
        No hay menús disponibles
      </div>
    </div>

    <div v-else>
      <!-- Compact Tree Controls -->
      <div class="row items-center justify-between q-mb-md q-pa-sm bg-blue-grey-1 rounded-borders border-grey-3">
        <div class="row q-gutter-x-sm">
          <q-btn
            flat

            no-caps
            color="positive"
            icon="done_all"
            label="Seleccionar todo"
            class="text-caption text-weight-bold"
            @click="selectAll"
          />
          <q-btn
            flat

            no-caps
            color="negative"
            icon="remove_done"
            label="Limpiar todo"
            class="text-caption text-weight-bold"
            @click="deselectAll"
          />
        </div>
        
        <div class="row q-gutter-x-sm">
          <q-btn
            flat

            no-caps
            color="primary"
            icon="unfold_more"
            label="Expandir"
            class="text-caption text-weight-bold"
            @click="expandAll"
          />
          <q-btn
            flat

            no-caps
            color="primary"
            icon="unfold_less"
            label="Contraer"
            class="text-caption text-weight-bold"
            @click="collapseAll"
          />
        </div>
      </div>

      <div class="tree-container q-pa-sm rounded-borders">
        <q-tree
          :nodes="menuTree"
          node-key="id"
          label-key="label"
          tick-strategy="leaf"
          v-model:ticked="selectedMenuIds"
          v-model:expanded="expanded"
          class="menu-tree"
        >
          <template #default-header="prop">
            <div class="row items-center full-width q-px-sm">
              <q-icon
                :name="prop.node.icon"
                :color="prop.node.parentId ? 'orange' : 'primary'"
                size="24px"
                class="q-mr-sm"
              />
              <div class="text-subtitle2 text-weight-bold grey-9">
                {{ prop.node.label }}
              </div>
              
              <q-space />

              <q-badge
                v-if="getSelectionCount(prop.node)"
                :color="getSelectionCount(prop.node)?.selected === getSelectionCount(prop.node)?.total ? 'positive' : 'grey-7'"
                class="q-ml-sm text-weight-bold"
              >
                {{ getSelectionCount(prop.node)?.selected }}/{{ getSelectionCount(prop.node)?.total }}
              </q-badge>
            </div>
          </template>
        </q-tree>
      </div>
    </div>

    <template #actions>
      <q-btn
        flat
        label="Cancelar"
        color="grey-7"
        @click="emit('update:modelValue', false)"
      />
      <q-btn
        unelevated
        label="Asignar"
        color="primary"
        icon="menu"
        @click="handleAssign"
      />
    </template>
  </BaseDialog>
</template>

<style scoped>
.tree-container {
  border: 1px solid #eeeeee;
  background-color: #fafafa;
  max-height: 500px;
  overflow-y: auto;
}

.menu-tree :deep(.q-tree__node-header) {
  padding: 10px;
  margin-bottom: 2px;
  border-radius: 4px;
  transition: all 0.2s;
  background: white;
  border: 1px solid transparent;
}

.menu-tree :deep(.q-tree__node-header:hover) {
  background: #f0f4f9;
  border-color: #d1d9e6;
}

/* Connectors effect */
.menu-tree :deep(.q-tree__children) {
  padding-left: 24px;
  position: relative;
}

.menu-tree :deep(.q-tree__children::before) {
  content: '';
  position: absolute;
  top: 0;
  bottom: 12px;
  left: 10px;
  border-left: 1px solid #ccc;
}

.menu-tree :deep(.q-tree__node--parent > .q-tree__node-header::after) {
  /* optional: line to the right of parent icon */
}

.menu-tree :deep(.q-tree__node-header::after) {
  content: '';
  position: absolute;
  top: 20px;
  left: -14px;
  width: 14px;
  border-top: 1px solid #ccc;
}

/* Quitar conector si es el primer nodo o no tiene parent visible fuera del children block */
.menu-tree :deep(.q-tree__node:first-child::before) {
  /* ... */
}

/* Background for root nodes */
.menu-tree > :deep(.q-tree__node > .q-tree__node-header) {
  background-color: #e8e8e8;
  margin-top: 10px;
}

.text-caption {
  font-size: 0.75rem;
}
</style>
