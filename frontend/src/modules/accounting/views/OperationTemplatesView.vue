<script setup lang="ts">
import { computed } from 'vue';
import BasePage from '@/components/base/BasePage.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseInput from '@/components/base/BaseInput.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import { useOperationTemplatesView } from '../composables/useOperationTemplatesView';

const {
  templates,
  voucherTypes,
  movementAccounts,
  loading,
  saving,
  dialogOpen,
  editingId,
  form,
  moduleOptions,
  openCreate,
  openEdit,
  saveTemplate,
} = useOperationTemplatesView();

const voucherTypeOptions = computed(() =>
  voucherTypes.value.map((vt) => ({ label: `${vt.code} — ${vt.name}`, value: vt.id })),
);

const accountOptions = computed(() =>
  movementAccounts.value.map((a) => ({ label: `${a.code} — ${a.name}`, value: a.id })),
);
</script>

<template>
  <BasePage
    title="Plantillas de Asientos Automáticos"
    subtitle="Mapeo de operaciones de Cajas, Créditos y Ahorros hacia cuentas contables Debe / Haber"
  >
    <template #actions>
      <BaseButton
        v-can="'contabilidad:manage_parameters'"
        label="Nueva Plantilla"
        icon="add"
        color="primary"
        unelevated
        :flat="false"
        @click="openCreate"
      />
    </template>

    <q-card flat bordered class="shadow-1">
      <q-markup-table flat dense separator="horizontal">
        <thead class="bg-grey-1 text-grey-7 text-uppercase">
          <tr>
            <th class="text-center" style="width: 70px">Editar</th>
            <th class="text-left">Código / Módulo</th>
            <th class="text-left">Operación</th>
            <th class="text-left">Cuenta Debe</th>
            <th class="text-left">Cuenta Haber</th>
            <th class="text-center">Estado</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="6" class="text-center q-pa-lg">
              <q-spinner-dots color="primary" size="36px" />
            </td>
          </tr>
          <tr v-else-if="templates.length === 0">
            <td colspan="6" class="text-center text-grey-6 q-pa-lg">
              Aún no hay plantillas configuradas. Crea plantillas para contabilizar automáticamente operaciones de Cajas y Créditos.
            </td>
          </tr>
          <tr v-for="tpl in templates" :key="tpl.id">
            <td class="text-center">
              <BaseButton
                v-can="'contabilidad:manage_parameters'"
                round
                icon="edit"
                color="info"
                size="sm"
                @click="openEdit(tpl)"
              />
            </td>
            <td>
              <div class="text-weight-bold text-primary" style="font-family: monospace">{{ tpl.code }}</div>
              <div class="text-caption text-grey-6">{{ tpl.sourceModule }} · {{ tpl.voucherType?.code }}</div>
            </td>
            <td>{{ tpl.name }}</td>
            <td>
              <span class="text-weight-medium">{{ tpl.debitAccount?.code }}</span> — {{ tpl.debitAccount?.name }}
            </td>
            <td>
              <span class="text-weight-medium">{{ tpl.creditAccount?.code }}</span> — {{ tpl.creditAccount?.name }}
            </td>
            <td class="text-center">
              <q-chip
                :color="tpl.isActive ? 'green-1' : 'red-1'"
                :text-color="tpl.isActive ? 'positive' : 'negative'"
                size="sm"
              >
                {{ tpl.isActive ? 'Activa' : 'Inactiva' }}
              </q-chip>
            </td>
          </tr>
        </tbody>
      </q-markup-table>
    </q-card>

    <BaseDialog
      v-model="dialogOpen"
      :title="editingId ? 'Editar Plantilla Automática' : 'Nueva Plantilla Automática'"
      persistent
    >
      <div class="q-gutter-y-sm">
        <div class="row q-col-gutter-sm">
          <div class="col-12 col-sm-6">
            <BaseInput
              v-model="form.code"
              label="Código"
              placeholder="CAJA_DEPOSITO_MN"
              :disable="Boolean(editingId)"
            />
          </div>
          <div class="col-12 col-sm-6">
            <BaseSelect
              v-model="form.sourceModule"
              label="Módulo Origen"
              :options="moduleOptions"
              emit-value
              map-options
            />
          </div>
        </div>
        <BaseInput v-model="form.name" label="Nombre de la Operación" placeholder="Depósito en efectivo MN" />
        <BaseSelect
          v-model="form.voucherTypeId"
          label="Tipo de Comprobante"
          :options="voucherTypeOptions"
          emit-value
          map-options
        />
        <BaseSelect
          v-model="form.debitAccountId"
          label="Cuenta Debe (Movimiento)"
          :options="accountOptions"
          emit-value
          map-options
        />
        <BaseSelect
          v-model="form.creditAccountId"
          label="Cuenta Haber (Movimiento)"
          :options="accountOptions"
          emit-value
          map-options
        />
        <BaseInput v-model="form.defaultGloss" label="Glosa por Defecto" />
        <q-toggle v-model="form.isActive" label="Plantilla Activa" color="positive" />
      </div>

      <template #actions>
        <BaseButton label="Cancelar" color="grey-7" icon="close" @click="dialogOpen = false" />
        <BaseButton label="Guardar" color="primary" icon="save" :loading="saving" @click="saveTemplate" />
      </template>
    </BaseDialog>
  </BasePage>
</template>
