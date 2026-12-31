<script setup lang="ts">
import BaseDialog from '@/components/base/BaseDialog.vue';
import BaseButton from '@/components/base/BaseButton.vue';

defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
}>();

const concepts = [
  { code: 'TOTAL', desc: 'Importe total de la operación (ej. depósito o retiro completo).' },
  { code: 'CAPITAL', desc: 'Porción correspondiente a capital (ej. desembolso o amortización de crédito).' },
  { code: 'INTERES', desc: 'Porción de intereses corrientes cobrados o pagados.' },
  { code: 'MORA', desc: 'Interés penal o mora por atraso en cartera.' },
  { code: 'COMISION', desc: 'Comisiones bancarias, administrativas o de desembolso.' },
  { code: 'SEGURO', desc: 'Primas de seguro de desgravamen o todo riesgo.' },
  { code: 'IMPUESTO', desc: 'Impuestos o retenciones aplicables (ej. IT, IVA, RC-IVA).' },
  { code: 'OTRO', desc: 'Otro concepto auxiliar enviado por el módulo origen.' },
];
</script>

<template>
  <BaseDialog
    :model-value="modelValue"
    title="Ayuda — Motor de Plantillas Automáticas"
    max-width="680px"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div style="max-height: 68vh; overflow-y: auto" class="q-gutter-y-md">
      <p class="text-body2 text-grey-8 q-mb-none">
        Cada plantilla define la regla contable multi-línea que genera automáticamente un comprobante
        cuadrado cuando ocurre una operación en Cajas, Créditos, Ahorros, DPF o Tesorería.
      </p>

      <div>
        <div class="text-subtitle2 text-weight-bold text-primary q-mb-xs">
          Conceptos de Importe por Línea
        </div>
        <q-list bordered separator class="rounded-borders">
          <q-item v-for="c in concepts" :key="c.code" dense class="q-py-xs">
            <q-item-section avatar>
              <q-badge color="indigo" class="text-weight-bold">{{ c.code }}</q-badge>
            </q-item-section>
            <q-item-section>
              <q-item-label caption class="text-grey-8">{{ c.desc }}</q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </div>

      <div>
        <div class="text-subtitle2 text-weight-bold text-primary q-mb-xs">
          Reglas de Cálculo
        </div>
        <q-list bordered separator class="rounded-borders">
          <q-item dense class="q-py-xs">
            <q-item-section>
              <q-item-label class="text-weight-bold text-grey-9">Porcentaje (%)</q-item-label>
              <q-item-label caption class="text-grey-8">
                Por defecto es 100%. Útil para desgloses porcentuales sobre un mismo importe (ej. 87% neto y 13% impuesto).
              </q-item-label>
            </q-item-section>
          </q-item>
          <q-item dense class="q-py-xs">
            <q-item-section>
              <q-item-label class="text-weight-bold text-grey-9">Moneda (BOB / USD)</q-item-label>
              <q-item-label caption class="text-grey-8">
                Define la moneda base de la operación. Al generar el comprobante, el motor calcula automáticamente el equivalente en la otra moneda usando el tipo de cambio vigente.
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
