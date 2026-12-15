<script setup lang="ts">
import { ref, watch } from 'vue';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import type { AuthorizationRequest, DecideAuthorizationPayload } from '@/models';

const props = defineProps<{
  modelValue: boolean;
  request: AuthorizationRequest | null;
  loading: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'decide', payload: DecideAuthorizationPayload): void;
}>();

const supervisorPassword = ref('');
const rejectionReason = ref('');

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      supervisorPassword.value = '';
      rejectionReason.value = '';
    }
  },
);

function submitDecision(decision: 'APPROVED' | 'REJECTED'): void {
  if (!supervisorPassword.value.trim()) return;
  emit('decide', {
    decision,
    supervisorPassword: supervisorPassword.value,
    rejectionReason: rejectionReason.value.trim() || undefined,
  });
}
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    title="Autorización de Operación (Supervisor)"
    persistent
    @update:model-value="emit('update:modelValue', $event)"
    @cancel="emit('update:modelValue', false)"
  >
    <div v-if="request" class="q-gutter-y-md">
      <q-card flat bordered class="bg-grey-1 q-pa-md">
        <div class="row q-col-gutter-sm">
          <div class="col-12 col-sm-6">
            <div class="text-caption text-grey-7">Módulo / Tipo</div>
            <div class="text-weight-bold">{{ request.module }} · {{ request.operationType }}</div>
          </div>
          <div class="col-12 col-sm-6">
            <div class="text-caption text-grey-7">Importe</div>
            <div class="text-h6 text-primary text-weight-bold">
              {{ request.currency }} {{ Number(request.amount).toLocaleString('es-BO', { minimumFractionDigits: 2 }) }}
            </div>
          </div>
          <div class="col-12">
            <div class="text-caption text-grey-7">Concepto / Glosa</div>
            <div class="text-body2 text-weight-medium">{{ request.title }}</div>
            <div v-if="request.description" class="text-caption text-grey-8">{{ request.description }}</div>
          </div>
          <div class="col-12 col-sm-6">
            <div class="text-caption text-grey-7">Solicitante</div>
            <div class="text-body2">
              {{ request.requestedBy ? `${request.requestedBy.firstName} ${request.requestedBy.lastName}` : '-' }}
            </div>
          </div>
          <div class="col-12 col-sm-6">
            <div class="text-caption text-grey-7">Agencia / Referencia</div>
            <div class="text-body2">
              {{ request.branch?.name || 'Sin agencia' }}
              <span v-if="request.operationReference"> · {{ request.operationReference }}</span>
            </div>
          </div>
        </div>
      </q-card>

      <BaseInput
        v-model="supervisorPassword"
        label="Contraseña del Supervisor (Re-autenticación obligatoria)"
        type="password"
        placeholder="Ingrese su contraseña para firmar la decisión"
      />

      <BaseInput
        v-model="rejectionReason"
        label="Observación / Motivo de Rechazo"
        type="textarea"
        autogrow
        hint="Obligatorio si va a rechazar la solicitud"
      />
    </div>

    <template #actions>
      <BaseButton label="Cancelar" color="grey-7" icon="close" @click="emit('update:modelValue', false)" />
      <BaseButton
        label="Rechazar"
        color="negative"
        icon="cancel"
        :loading="loading"
        :disable="!supervisorPassword || !rejectionReason.trim()"
        @click="submitDecision('REJECTED')"
      />
      <BaseButton
        label="Autorizar"
        color="positive"
        icon="verified_user"
        :loading="loading"
        :disable="!supervisorPassword"
        @click="submitDecision('APPROVED')"
      />
    </template>
  </BaseDialog>
</template>
