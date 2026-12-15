<script setup lang="ts">
/**
 * UserFormDialog — Dialog para crear/editar usuarios.
 */
import { ref, watch } from 'vue';
import type { QForm } from 'quasar';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import { branchService } from '@/modules/administration/branches/services/branch.service';
import type { Branch } from '@/models';

const props = defineProps<{
  modelValue: boolean;
  title: string;
  form: any;
  isEditing: boolean;
  loading: boolean;
  avatarPreview: string;
  usernameRules: ((val: string) => string | true)[];
  emailRules: ((val: string) => string | true)[];
  passwordRules: ((val: string) => string | true)[];
  confirmPasswordRules: ((val: string) => string | true)[];
  nameRules: ((val: string) => string | true)[];
  allowedIpRules: ((val: string) => string | true)[];
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'save'): void;
  (e: 'cancel'): void;
  (e: 'avatar-selected', file: File | null): void;
}>();

const formRef = ref<QForm | null>(null);
const branchOptions = ref<Array<{ label: string; value: string }>>([]);

const userTypeOptions = [
  { label: 'Operador / Contable', value: 'OPERATOR' },
  { label: 'Cajero', value: 'CASHIER' },
  { label: 'Supervisor / Autorizador', value: 'SUPERVISOR' },
  { label: 'Auditor', value: 'AUDITOR' },
  { label: 'Administrador', value: 'ADMIN' },
];

watch(
  () => props.modelValue,
  async (open) => {
    if (!open || branchOptions.value.length > 0) return;
    try {
      const list: Branch[] = await branchService.getActive();
      branchOptions.value = list.map((b) => ({
        label: `${b.code} — ${b.name}`,
        value: b.id,
      }));
    } catch {
      branchOptions.value = [];
    }
  },
);

async function handleSave(): Promise<void> {
  const valid = await formRef.value?.validate();
  if (!valid) return;
  emit('save');
}

function onFileChange(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0] ?? null;
  emit('avatar-selected', file);
  // Reset input so same file can be re-selected
  input.value = '';
}
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    :title="title"
    persistent
    @update:model-value="emit('update:modelValue', $event)"
    @cancel="emit('cancel')"
  >
      <q-form
        ref="formRef"
        greedy
      >
        <!-- Avatar upload section -->
        <div class="flex flex-center q-mb-lg column">
          <q-avatar size="96px" class="shadow-2 q-mb-sm" style="cursor:pointer" @click="($refs.fileInput as HTMLInputElement).click()">
            <img v-if="avatarPreview" :src="avatarPreview" style="object-fit:cover;width:100%;height:100%" />
            <q-icon v-else name="person" size="56px" color="grey-4" />
            <q-tooltip>Haz clic para seleccionar una foto</q-tooltip>
          </q-avatar>
          <input
            ref="fileInput"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            style="display:none"
            @change="onFileChange"
          />
          <div class="text-caption text-grey-6">JPG, PNG o WEBP · Máx 2 MB</div>
        </div>

        <div class="row q-col-gutter-md">
          <div class="col-12 col-sm-6">
            <BaseInput
              v-model="form.firstName"
              label="Nombre"
              :rules="nameRules"
              lazy-rules
            />
          </div>
          <div class="col-12 col-sm-6">
            <BaseInput
              v-model="form.lastName"
              label="Apellido"
              :rules="nameRules"
              lazy-rules
            />
          </div>
        </div>

        <div class="row q-col-gutter-md">
          <div class="col-12 col-sm-6">
            <BaseInput
              v-model="form.username"
              label="Nombre de usuario (Username)"
              placeholder="ej. jperez"
              :rules="usernameRules"
              lazy-rules
            />
          </div>
          <div class="col-12 col-sm-6">
            <BaseInput
              v-model="form.email"
              label="Correo electrónico"
              type="email"
              :rules="emailRules"
              lazy-rules
            />
          </div>
        </div>

        <div class="row q-col-gutter-md">
          <div class="col-12 col-sm-6">
            <BaseInput
              v-model="form.allowedIp"
              label="IP Autorizada del Equipo"
              placeholder="ej. 192.168.1.50"
              hint="Opcional. IPv4 o IPv6 autorizada"
              :rules="allowedIpRules"
              lazy-rules
            />
          </div>
          <div class="col-12 col-sm-6">
            <BaseInput
              v-model="form.code"
              label="Código Interno"
              placeholder="ej. USR01"
            />
          </div>
        </div>

        <q-separator class="q-my-md" />
        <div class="text-subtitle2 text-primary text-weight-bold q-mb-sm">
          Agencia, Caja y Límites de Autonomía
        </div>

        <div class="row q-col-gutter-md">
          <div class="col-12 col-sm-6">
            <BaseSelect
              v-model="form.branchId"
              label="Agencia Principal"
              :options="branchOptions"
              emit-value
              map-options
              clearable
            />
          </div>
          <div class="col-12 col-sm-6">
            <BaseSelect
              v-model="form.userType"
              label="Tipo de Usuario"
              :options="userTypeOptions"
              emit-value
              map-options
            />
          </div>
        </div>

        <div class="row q-col-gutter-md">
          <div class="col-12 col-sm-4">
            <BaseInput
              v-model="form.cashRegisterNumber"
              label="Nro. Caja"
              placeholder="ej. CAJA-01"
            />
          </div>
          <div class="col-12 col-sm-4">
            <BaseInput
              v-model="form.phone"
              label="Teléfono"
              placeholder="70000000"
            />
          </div>
          <div class="col-12 col-sm-4">
            <BaseInput
              v-model="form.internalPhone"
              label="Interno"
              placeholder="104"
            />
          </div>
        </div>

        <div class="row q-col-gutter-md">
          <div class="col-12 col-sm-4">
            <BaseInput
              v-model.number="form.depositLimit"
              label="Límite Depósitos"
              type="number"
            />
          </div>
          <div class="col-12 col-sm-4">
            <BaseInput
              v-model.number="form.withdrawalLimit"
              label="Límite Retiros"
              type="number"
            />
          </div>
          <div class="col-12 col-sm-4">
            <BaseInput
              v-model.number="form.maxApprovalAmount"
              label="Límite Autorización"
              type="number"
            />
          </div>
        </div>

        <div v-if="!isEditing" class="row q-col-gutter-md">
          <div class="col-12 col-sm-6">
            <BaseInput
              v-model="form.password"
              label="Contraseña"
              type="password"
              :rules="passwordRules"
              lazy-rules
            />
          </div>
          <div class="col-12 col-sm-6">
            <BaseInput
              v-model="form.confirmPassword"
              label="Confirmar contraseña"
              type="password"
              :rules="confirmPasswordRules"
              lazy-rules
            />
          </div>
        </div>
      </q-form>

      <template #actions>
        <BaseButton
          label="Cancelar"
          color="grey-7"
          icon="close"
          @click="emit('cancel')"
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
