<script setup lang="ts">
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';

defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
}>();

interface FieldHelpItem {
  field: string;
  icon: string;
  description: string;
}

const fieldHelpItems: FieldHelpItem[] = [
  {
    field: 'Código de Cuenta',
    icon: 'tag',
    description:
      'Solo dígitos numéricos siguiendo la estructura jerárquica de 5 niveles 1-1-1-2-2 (1, 2, 3, 5 o 7 dígitos). Ejemplo: 1 → 11 → 111 → 11101 → 1110101. No se puede modificar al editar.',
  },
  {
    field: 'Nombre / Descripción',
    icon: 'title',
    description:
      'Denominación clara y descriptiva de la cuenta contable (ej. Caja Moneda Nacional).',
  },
  {
    field: 'Tipo de Cuenta',
    icon: 'account_tree',
    description:
      'Título / Agrupación: cuenta de nivel superior para agrupar subcuentas (no recibe asientos). Movimiento (Analítica): cuenta operativa que sí recibe registros en comprobantes.',
  },
  {
    field: 'Moneda',
    icon: 'payments',
    description:
      'Moneda principal de la cuenta: BOB (Bs.), USD ($us), UFV o MULTI (recomendado para cuentas de Título / Agrupación).',
  },
  {
    field: 'Revaluable (TC/UFV)',
    icon: 'currency_exchange',
    description:
      'Indica si la cuenta participa en los procesos de actualización/revaluación por variación de Tipo de Cambio o UFV al cierre.',
  },
  {
    field: 'Análisis Adicional y Tipo',
    icon: 'hub',
    description:
      'Al activarlo, debes seleccionar un Tipo de Análisis (ej. Centros de Costo, Proyectos), previamente configurado en Parámetros Contables (/accounting/parameters). Todo comprobante que use esta cuenta exigirá elegir un concepto.',
  },
  {
    field: 'Cuenta Activa',
    icon: 'toggle_on',
    description:
      'Habilita o deshabilita el uso de la cuenta en nuevos comprobantes contables.',
  },
];
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    title="Ayuda — Registro de Cuenta Contable"
    max-width="600px"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div style="max-width: 600px; max-height: 65vh; overflow-y: auto">
      <p class="text-body2 text-grey-8 q-mb-md">
        Descripción de los campos para registrar o editar una cuenta del Plan de Cuentas:
      </p>

      <q-list bordered separator class="rounded-borders">
        <q-item v-for="item in fieldHelpItems" :key="item.field" class="q-py-sm">
          <q-item-section avatar top>
            <q-icon :name="item.icon" color="primary" size="sm" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-weight-bold text-grey-9">
              {{ item.field }}
            </q-item-label>
            <q-item-label caption class="text-grey-8" style="line-height: 1.4">
              {{ item.description }}
            </q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </div>

    <template #actions>
      <BaseButton
        label="Entendido"
        icon="check"
        color="primary"
        unelevated
        :flat="false"
        @click="emit('update:modelValue', false)"
      />
    </template>
  </BaseDialog>
</template>
