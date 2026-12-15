<script setup lang="ts">
import { ref, watch } from 'vue';
import { date } from 'quasar';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import type { User, UserStatusHistory } from '@/models';
import { userService } from '../services/user.service';

const props = defineProps<{
  modelValue: boolean;
  user: User | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'close'): void;
}>();

const statusHistory = ref<UserStatusHistory[]>([]);
const loadingHistory = ref(false);

watch(
  () => [props.modelValue, props.user?.id] as const,
  async ([open, userId]) => {
    if (!open || !userId) {
      statusHistory.value = [];
      return;
    }
    loadingHistory.value = true;
    try {
      statusHistory.value = await userService.getStatusHistory(userId);
    } catch {
      statusHistory.value = [];
    } finally {
      loadingHistory.value = false;
    }
  },
);

function formatDate(val: string | null | undefined): string {
  if (!val) return 'No registrado';
  return date.formatDate(val, 'DD/MM/YYYY HH:mm:ss');
}
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    title="Detalles del Usuario"
    @update:model-value="emit('update:modelValue', $event)"
    @cancel="emit('close')"
  >
    <div v-if="user" class="q-pa-md">
      <div class="row q-col-gutter-lg justify-center items-center q-mb-lg">
        <div class="col-auto text-center">
          <q-avatar size="100px" color="blue-1" class="shadow-3">
            <img v-if="user.avatarUrl" :src="user.avatarUrl" style="object-fit:cover;width:100%;height:100%" />
            <q-icon v-else name="person" size="64px" color="primary" />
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
            <q-item-label class="text-caption text-grey-7">Nombre Completo</q-item-label>
            <q-item-label class="text-weight-medium">{{ user.firstName }} {{ user.lastName }}</q-item-label>
          </q-item-section>
        </q-item>

        <q-item>
          <q-item-section avatar>
            <q-icon name="alternate_email" color="primary" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-caption text-grey-7">Nombre de Usuario (Username)</q-item-label>
            <q-item-label class="text-weight-medium">{{ user.username }}</q-item-label>
          </q-item-section>
        </q-item>

        <q-item>
          <q-item-section avatar>
            <q-icon name="email" color="primary" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-caption text-grey-7">Correo Electrónico</q-item-label>
            <q-item-label class="text-weight-medium">{{ user.email }}</q-item-label>
          </q-item-section>
        </q-item>

        <q-item>
          <q-item-section avatar>
            <q-icon name="lan" color="primary" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-caption text-grey-7">IP Autorizada del Equipo</q-item-label>
            <q-item-label class="text-weight-medium">
              {{ user.allowedIp || 'Sin restricción de IP' }}
            </q-item-label>
          </q-item-section>
        </q-item>

        <q-item>
          <q-item-section avatar>
            <q-icon name="store" color="primary" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-caption text-grey-7">Agencia Principal · Tipo · Caja</q-item-label>
            <q-item-label class="text-weight-medium">
              {{ user.branch ? `${user.branch.code} — ${user.branch.name}` : 'Sin agencia' }}
              · {{ user.userType || 'OPERATOR' }}
              <span v-if="user.cashRegisterNumber"> · Caja {{ user.cashRegisterNumber }}</span>
            </q-item-label>
            <q-item-label caption class="q-mt-xs">
              Lím. Depósitos: {{ Number(user.depositLimit ?? 0).toFixed(2) }} ·
              Lím. Retiros: {{ Number(user.withdrawalLimit ?? 0).toFixed(2) }} ·
              Lím. Autorización: {{ Number(user.maxApprovalAmount ?? 0).toFixed(2) }}
            </q-item-label>
          </q-item-section>
        </q-item>

        <q-item v-if="user.authorizedBranches && user.authorizedBranches.length > 0">
          <q-item-section avatar>
            <q-icon name="account_tree" color="primary" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-caption text-grey-7">Agencias Autorizadas (Reportes)</q-item-label>
            <q-item-label>
              <q-badge
                v-for="br in user.authorizedBranches"
                :key="br.id"
                color="teal-1"
                text-color="primary"
                class="q-mr-xs"
              >
                {{ br.code }} — {{ br.name }}
              </q-badge>
            </q-item-label>
          </q-item-section>
        </q-item>

        <q-item>
          <q-item-section avatar>
            <q-icon name="info" color="primary" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-caption text-grey-7">Estado de la cuenta</q-item-label>
            <q-item-label>
              <q-chip
                :color="user.isActive ? 'green-1' : 'red-1'"
                :text-color="user.isActive ? 'positive' : 'negative'"

                size="sm"
                class="text-weight-bold"
              >
                {{ user.isActive ? 'Activo' : 'Inactivo' }}
              </q-chip>
              <q-chip
                v-if="user.isLocked"
                color="deep-orange-1"
                text-color="deep-orange-9"
                size="sm"
                icon="lock"
                class="text-weight-bold"
              >
                Bloqueado
              </q-chip>
              <q-chip
                v-if="user.forcePasswordChange"
                color="orange-1"
                text-color="warning"

                size="sm"
                icon="sync_problem"
              >
                Cambio de pass pendiente
              </q-chip>
            </q-item-label>
          </q-item-section>
        </q-item>

        <q-item>
          <q-item-section avatar>
            <q-icon name="admin_panel_settings" color="primary" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-caption text-grey-7">Roles Asignados</q-item-label>
            <q-item-label v-if="user.roles && user.roles.length > 0">
              <q-badge v-for="role in user.roles" :key="role.id" color="blue-1" text-color="primary" class="q-mr-xs">
                {{ role.name }}
              </q-badge>
            </q-item-label>
            <q-item-label v-else class="text-grey-5">
              Sin roles asignados
            </q-item-label>
          </q-item-section>
        </q-item>

        <q-item v-if="user.isLocked">
          <q-item-section avatar>
            <q-icon name="gpp_bad" color="deep-orange" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-caption text-grey-7">Motivo de Bloqueo</q-item-label>
            <q-item-label class="text-weight-medium text-deep-orange-9">
              {{ user.lockedReason || 'Bloqueado por seguridad' }}
            </q-item-label>
            <q-item-label caption>
              Bloqueado el: {{ formatDate(user.lockedAt) }} · Intentos fallidos: {{ user.failedLoginAttempts ?? 0 }}
            </q-item-label>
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
                <q-item-label class="text-body2 text-grey-9">{{ formatDate(user.createdAt) }}</q-item-label>
              </div>
              <div class="col-12 col-md-6">
                <q-item-label class="text-caption text-grey-7">Creado por (Nombre)</q-item-label>
                <q-item-label class="text-body2 text-grey-9">{{ user.createdBy || 'Sistema' }}</q-item-label>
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
                <q-item-label class="text-body2 text-grey-9">{{ formatDate(user.updatedAt) }}</q-item-label>
              </div>
              <div class="col-12 col-md-6">
                <q-item-label class="text-caption text-grey-7">Actualizado por (Nombre)</q-item-label>
                <q-item-label class="text-body2 text-grey-9">{{ user.updatedBy || '-' }}</q-item-label>
              </div>
            </div>
          </q-item-section>
        </q-item>

        <q-separator color="primary" size="1px" />
        <q-item-label header class="text-primary text-weight-bold">
          Historial de Cambios de Estado
        </q-item-label>

        <q-item v-if="loadingHistory">
          <q-item-section>
            <q-skeleton type="text" />
          </q-item-section>
        </q-item>
        <q-item v-else-if="statusHistory.length === 0">
          <q-item-section class="text-caption text-grey-6">
            Sin cambios de estado registrados.
          </q-item-section>
        </q-item>
        <q-item v-for="entry in statusHistory.slice(0, 10)" :key="entry.id">
          <q-item-section avatar>
            <q-icon name="swap_horiz" color="grey-7" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-body2">
              <strong>{{ entry.previousStatus }}</strong> → <strong>{{ entry.newStatus }}</strong>
            </q-item-label>
            <q-item-label caption>
              {{ entry.reason || 'Sin motivo' }} · {{ formatDate(entry.createdAt) }} ({{ entry.createdBy || 'Sistema' }})
            </q-item-label>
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
