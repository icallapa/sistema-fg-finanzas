<script setup lang="ts">
import { date } from 'quasar';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import type { Role } from '@/models';

defineProps<{
  modelValue: boolean;
  role: Role | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'close'): void;
}>();

function formatDate(val: string | null | undefined): string {
  if (!val) return 'No registrado';
  return date.formatDate(val, 'DD/MM/YYYY HH:mm:ss');
}
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    title="Detalles del Rol"
    @update:model-value="emit('update:modelValue', $event)"
    @cancel="emit('close')"
  >
    <div v-if="role" class="q-pa-md">
      <div class="row q-col-gutter-lg justify-center items-center q-mb-lg">
        <div class="col-auto text-center">
          <q-avatar size="100px" color="orange-1" class="shadow-3">
            <q-icon name="admin_panel_settings" size="64px" color="warning" />
          </q-avatar>
        </div>
      </div>
      
      <q-list bordered separator class="rounded-borders">
        
        <!-- Información Principal -->
        <q-item>
          <q-item-section avatar>
            <q-icon name="badge" color="primary" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-caption text-grey-7">Nombre del Rol</q-item-label>
            <q-item-label class="text-weight-medium">{{ role.name }}</q-item-label>
          </q-item-section>
        </q-item>

        <q-item>
          <q-item-section avatar>
            <q-icon name="description" color="primary" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-caption text-grey-7">Descripción</q-item-label>
            <q-item-label class="text-weight-medium" style="white-space: pre-line;">{{ role.description || 'Sin descripción' }}</q-item-label>
          </q-item-section>
        </q-item>

        <!-- Información de Auditoría -->
        <q-separator color="primary" size="2px" />
        <q-item-label header class="text-primary text-weight-bold">Información de Auditoría</q-item-label>

        <q-item>
          <q-item-section avatar>
            <q-icon name="history" color="grey-6" />
          </q-item-section>
          <q-item-section>
            <div class="row q-col-gutter-sm">
              <div class="col-12 col-md-6">
                <q-item-label class="text-caption text-grey-7">Creado el</q-item-label>
                <q-item-label class="text-body2 text-grey-9">{{ formatDate(role.createdAt) }}</q-item-label>
              </div>
              <div class="col-12 col-md-6">
                <q-item-label class="text-caption text-grey-7">Creado por (Nombre)</q-item-label>
                <q-item-label class="text-body2 text-grey-9">{{ role.createdBy || 'Sistema' }}</q-item-label>
              </div>
            </div>
          </q-item-section>
        </q-item>

        <q-item>
          <q-item-section avatar>
            <q-icon name="update" color="grey-6" />
          </q-item-section>
          <q-item-section>
            <div class="row q-col-gutter-sm">
              <div class="col-12 col-md-6">
                <q-item-label class="text-caption text-grey-7">Actualizado el</q-item-label>
                <q-item-label class="text-body2 text-grey-9">{{ formatDate(role.updatedAt) }}</q-item-label>
              </div>
              <div class="col-12 col-md-6">
                <q-item-label class="text-caption text-grey-7">Actualizado por (Nombre)</q-item-label>
                <q-item-label class="text-body2 text-grey-9">{{ role.updatedBy || '-' }}</q-item-label>
              </div>
            </div>
          </q-item-section>
        </q-item>

      </q-list>
    </div>

    <template #actions>
      <BaseButton
        label="Cerrar"
        color="grey-8"
        flat
        @click="emit('close')"
      />
    </template>
  </BaseDialog>
</template>
