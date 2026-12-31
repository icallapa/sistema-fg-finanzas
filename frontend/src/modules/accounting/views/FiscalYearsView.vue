<script setup lang="ts">
import BasePage from '@/components/base/BasePage.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseSelect from '@/components/base/BaseSelect.vue';
import { useFiscalYearsView } from '../composables/useFiscalYearsView';

const {
  selectedYearId,
  selectedYear,
  yearOptions,
  loading,
  promptNewYear,
  setCurrentYear,
  togglePeriodStatus,
  formatDate,
} = useFiscalYearsView();
</script>

<template>
  <BasePage
    title="Gestiones y Períodos Contables"
    subtitle="Control de apertura, cierre mensual y reapertura de períodos contables"
  >
    <template #actions>
      <BaseButton
        v-can="'contabilidad:manage_periods'"
        label="Nueva Gestión"
        icon="add"
        color="primary"
        unelevated
        :flat="false"
        @click="promptNewYear"
      />
    </template>

    <q-card flat bordered class="shadow-1">
      <q-card-section class="row q-col-gutter-md items-center">
        <div class="col-12 col-sm-5">
          <BaseSelect
            v-model="selectedYearId"
            label="Gestión Contable"
            :options="yearOptions"
            emit-value
            map-options
          />
        </div>
        <div class="col-12 col-sm-7 row items-center q-gutter-sm">
          <q-badge
            v-if="selectedYear?.isCurrent"
            color="teal-1"
            text-color="primary"
            class="q-pa-sm text-weight-bold"
          >
            Gestión Vigente
          </q-badge>
          <BaseButton
            v-else-if="selectedYear"
            v-can="'contabilidad:manage_periods'"
            label="Establecer como Vigente"
            icon="check_circle"
            color="primary"
            outline
            @click="setCurrentYear"
          />
        </div>
      </q-card-section>
    </q-card>

    <div v-if="loading" class="flex flex-center q-pa-xl">
      <q-spinner-dots color="primary" size="40px" />
    </div>

    <div v-else-if="selectedYear" class="row ">
      <div
        v-for="period in selectedYear.periods || []"
        :key="period.id"
        class="col-12 col-sm-6 col-md-4 col-lg-3"
      >
        <q-card flat bordered class="shadow-1">
          <q-card-section>
            <div class="row items-center justify-between q-mb-xs">
              <div class="text-subtitle1 text-weight-bold">{{ period.name }}</div>
              <q-chip
                :color="period.status === 'CLOSED' ? 'red-1' : period.status === 'REOPENED' ? 'orange-1' : 'green-1'"
                :text-color="period.status === 'CLOSED' ? 'negative' : period.status === 'REOPENED' ? 'warning' : 'positive'"
                class="text-weight-bold"
                size="sm"
              >
                {{ period.status === 'CLOSED' ? 'Cerrado' : period.status === 'REOPENED' ? 'Reabierto' : 'Abierto' }}
              </q-chip>
            </div>
            <div class="text-caption text-grey-7">
              {{ formatDate(period.startDate) }} al {{ formatDate(period.endDate) }}
            </div>
          </q-card-section>
          <q-separator />
          <q-card-actions align="right">
            <BaseButton
              v-if="period.status !== 'CLOSED'"
              v-can="'contabilidad:manage_periods'"
              label="Cerrar Mes"
              icon="lock"
              color="negative"
              flat
              size="sm"
              @click="togglePeriodStatus(period, 'CLOSED')"
            />
            <BaseButton
              v-else
              v-can="'contabilidad:manage_periods'"
              label="Habilitar / Reabrir"
              icon="lock_open"
              color="warning"
              flat
              size="sm"
              @click="togglePeriodStatus(period, 'REOPENED')"
            />
          </q-card-actions>
        </q-card>
      </div>
    </div>
  </BasePage>
</template>
