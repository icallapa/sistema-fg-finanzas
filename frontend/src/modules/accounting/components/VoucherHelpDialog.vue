<script setup lang="ts">
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';

defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
}>();

interface VoucherTypeHelpItem {
  code: string;
  name: string;
  numbering: string;
  description: string;
}

interface VoucherStatusHelpItem {
  label: string;
  color: string;
  description: string;
}

const voucherTypeItems: VoucherTypeHelpItem[] = [
  {
    code: 'ING',
    name: 'Comprobante de Ingreso',
    numbering: 'Mensual',
    description:
      'Registra entradas de efectivo o fondos (captaciones, cobros de cartera, recaudaciones e ingresos operativos).',
  },
  {
    code: 'EGR',
    name: 'Comprobante de Egreso',
    numbering: 'Mensual',
    description:
      'Registra salidas de efectivo o pagos por banco (desembolsos, pago de intereses, gastos y obligaciones).',
  },
  {
    code: 'TRA',
    name: 'Comprobante de Traspaso',
    numbering: 'Mensual',
    description:
      'Registra movimientos internos o reclasificaciones entre cuentas (remesas caja-banco, reclasificación de cartera).',
  },
  {
    code: 'AJU',
    name: 'Comprobante de Ajuste',
    numbering: 'Mensual',
    description:
      'Registra ajustes contables de cierre o período (previsiones, diferencias de cambio, regularizaciones).',
  },
  {
    code: 'APE',
    name: 'Comprobante de Apertura',
    numbering: 'Anual',
    description:
      'Asiento inicial de apertura de saldos al comenzar una nueva gestión contable.',
  },
  {
    code: 'CIE',
    name: 'Comprobante de Cierre',
    numbering: 'Anual',
    description:
      'Asiento de cierre de cuentas de resultado al finalizar la gestión (se genera desde el módulo de Cierres).',
  },
];

const voucherStatusItems: VoucherStatusHelpItem[] = [
  {
    label: 'Borrador (DRAFT)',
    color: 'grey-7',
    description:
      'Registro preliminar. No afecta saldos contables; puede editarse libremente o contabilizarse cuando esté cuadrado.',
  },
  {
    label: 'Pend. Supervisor (PENDING_APPROVAL)',
    color: 'warning',
    description:
      'El monto supera el límite de autonomía del usuario (control Maker-Checker) y requiere aprobación de un supervisor.',
  },
  {
    label: 'Contabilizado (POSTED)',
    color: 'positive',
    description:
      'Comprobante validado con partida doble estricta en Bs. y $us. Impacta libros contables y no puede editarse.',
  },
  {
    label: 'Anulado (VOIDED)',
    color: 'negative',
    description:
      'Comprobante revertido. El sistema genera automáticamente un contra-asiento contable para mantener la trazabilidad.',
  },
];
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    title="Ayuda — Tipos y Estados de Comprobantes"
    max-width="680px"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div style="max-height: 68vh; overflow-y: auto" class="q-gutter-y-md">
      <div>
        <div class="text-subtitle2 text-weight-bold text-primary q-mb-xs">
          Tipos de Comprobante
        </div>
        <q-list bordered separator class="rounded-borders">
          <q-item v-for="item in voucherTypeItems" :key="item.code" class="q-py-sm">
            <q-item-section avatar top>
              <q-badge color="primary" class="text-weight-bold q-pa-xs">
                {{ item.code }}
              </q-badge>
            </q-item-section>
            <q-item-section>
              <q-item-label class="text-weight-bold text-grey-9">
                {{ item.name }}
                <span class="text-caption text-grey-6 q-ml-xs">
                  (Numeración {{ item.numbering }})
                </span>
              </q-item-label>
              <q-item-label caption class="text-grey-8" style="line-height: 1.4">
                {{ item.description }}
              </q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </div>

      <div>
        <div class="text-subtitle2 text-weight-bold text-primary q-mb-xs">
          Estados de cada Comprobante
        </div>
        <q-list bordered separator class="rounded-borders">
          <q-item v-for="st in voucherStatusItems" :key="st.label" class="q-py-sm">
            <q-item-section>
              <q-item-label class="q-mb-xs">
                <q-chip
                  :color="`${st.color}-1`"
                  :text-color="st.color"
                  size="sm"
                  class="text-weight-bold q-ma-none"
                >
                  {{ st.label }}
                </q-chip>
              </q-item-label>
              <q-item-label caption class="text-grey-8" style="line-height: 1.4">
                {{ st.description }}
              </q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </div>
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
