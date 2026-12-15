<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import type {
  AuthorizationRequest,
  AuthorizationUserSummary,
  ReassignAuthorizerPayload,
} from '@/models';

const props = defineProps<{
  modelValue: boolean;
  request: AuthorizationRequest | null;
  supervisors: AuthorizationUserSummary[];
  loading: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'reassign', payload: ReassignAuthorizerPayload): void;
}>();

const assignedAuthorizerId = ref<string | null>(null);
const reason = ref('');

const supervisorOptions = computed(() =>
  props.supervisors
    .filter((s) => s.id !== props.request?.requestedById)
    .map((s) => ({
      label: `${s.firstName} ${s.lastName} (Lím. ${Number(s.maxApprovalAmount ?? 0).toFixed(2)})`,
      value: s.id,
    })),
);

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      assignedAuthorizerId.value = props.request?.assignedAuthorizerId || null;
      reason.value = '';
    }
  },
);

function handleSave(): void {
  if (!assignedAuthorizerId.value) return;
  emit('reassign', {
    assignedAuthorizerId: assignedAuthorizerId.value,
    reason: reason.value.trim() || undefined,
  });
}
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    title="Reasignar Autorizador"
    persistent
    @update:model-value="emit('update:modelValue', $event)"
    @cancel="emit('update:modelValue', false)"
  >
    <div class="q-gutter-y-md">
      <BaseSelect
        v-model="assignedAuthorizerId"
        label="Nuevo Supervisor Autorizador"
        :options="supervisorOptions"
        emit-value
        map-options
      />

      <BaseInput
        v-model="reason"
        label="Motivo de reasignación"
        placeholder="ej. Supervisor titular ausente"
      />
    </div>

    <template #actions>
      <BaseButton label="Cancelar" color="grey-7" icon="close" @click="emit('update:modelValue', false)" />
      <BaseButton
        label="Reasignar"
        color="primary"
        icon="swap_horiz"
        :loading="loading"
        :disable="!assignedAuthorizerId"
        @click="handleSave"
      />
    </template>
  </BaseDialog>
</template>
