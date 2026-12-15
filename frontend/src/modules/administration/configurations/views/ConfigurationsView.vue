<script setup lang="ts">
import BasePage from '@/components/base/BasePage.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import ConfigurationLogoCard from '../components/ConfigurationLogoCard.vue';
import ConfigurationRowEditor from '../components/ConfigurationRowEditor.vue';
import ConfigurationFormDialog from '../components/ConfigurationFormDialog.vue';
import { useConfigurationsView } from '../composables/useConfigurationsView';

const {
  activeTab,
  draftValues,
  loading,
  saving,
  creating,
  showCreateDialog,
  canUpdate,
  draftLogoUrl,
  draftCorpName,
  draftSystemName,
  draftPrimaryColor,
  draftSecondaryColor,
  generalRows,
  securityRows,
  appearanceRows,
  mailRows,
  testingMail,
  hasChanges,
  updateDraftValue,
  handleLogoChange,
  saveChanges,
  openCreateDialog,
  handleCreateParameter,
  confirmDeleteRow,
  promptTestMail,
} = useConfigurationsView();
</script>

<template>
  <BasePage
    title="Configuración del Sistema"
    subtitle="Parametrización dinámica por fila para empresa, seguridad y apariencia"
  >
    <template #actions>
      <div class="row q-gutter-sm">
        <BaseButton
          v-can="'configuracion:update'"
          label="Nuevo Parámetro"
          icon="add"
          color="primary"
          @click="openCreateDialog"
        />
        <BaseButton
          v-can="'configuracion:update'"
          label="Guardar Cambios"
          icon="save"
          color="primary"
          unelevated
          :flat="false"
          :loading="saving"
          :disable="!hasChanges"
          @click="saveChanges"
        />
      </div>
    </template>

    <div class="q-px-lg q-pt-sm">
      <!-- SKELETON LOADING STATE -->
      <div v-if="loading" class="row q-col-gutter-lg">
        <div class="col-12 col-md-4">
          <q-card flat bordered class="q-pa-lg">
            <div class="column items-center q-gutter-y-md">
              <q-skeleton size="148px" square />
              <q-skeleton type="text" width="60%" />
              <q-skeleton type="QBtn" width="140px" />
            </div>
          </q-card>
        </div>
        <div class="col-12 col-md-8">
          <q-card flat bordered class="q-pa-lg q-gutter-y-md">
            <q-skeleton type="QToolbar" />
            <q-skeleton height="68px" />
            <q-skeleton height="68px" />
            <q-skeleton height="68px" />
            <q-skeleton height="68px" />
          </q-card>
        </div>
      </div>

      <!-- LOADED CONTENT -->
      <div v-else class="row q-col-gutter-lg items-start">
        <div class="col-12 col-md-4">
          <ConfigurationLogoCard
            :logo-url="draftLogoUrl"
            :corp-name="draftCorpName"
            :system-name="draftSystemName"
            :readonly="!canUpdate"
            @update:logo-url="handleLogoChange"
          />
        </div>

        <div class="col-12 col-md-8">
          <q-card flat bordered class="rounded-borders overflow-hidden">
            <q-tabs
              v-model="activeTab"
              class="text-grey-7 bg-grey-1"
              active-color="primary"
              indicator-color="primary"
              align="justify"
              narrow-indicator
            >
              <q-tab
                name="GENERAL"
                icon="info"
                :label="`General (${generalRows.length})`"
              />
              <q-tab
                name="SECURITY"
                icon="security"
                :label="`Seguridad / Auth (${securityRows.length})`"
              />
              <q-tab
                name="APPEARANCE"
                icon="palette"
                :label="`Apariencia (${appearanceRows.length})`"
              />
              <q-tab
                name="MAIL"
                icon="mail"
                :label="`Correo SMTP (${mailRows.length})`"
              />
            </q-tabs>

            <q-separator />

            <q-tab-panels v-model="activeTab" animated class="q-pa-md bg-grey-1">
              <!-- GENERAL -->
              <q-tab-panel name="GENERAL" class="q-pa-xs">
                <ConfigurationRowEditor
                  v-for="item in generalRows"
                  :key="item.id"
                  :item="item"
                  :model-value="draftValues[item.key] ?? null"
                  :readonly="!canUpdate"
                  @update:model-value="(val) => updateDraftValue(item, val)"
                  @delete="confirmDeleteRow"
                />
              </q-tab-panel>

              <!-- SECURITY -->
              <q-tab-panel name="SECURITY" class="q-pa-xs">
                <ConfigurationRowEditor
                  v-for="item in securityRows"
                  :key="item.id"
                  :item="item"
                  :model-value="draftValues[item.key] ?? null"
                  :readonly="!canUpdate"
                  @update:model-value="(val) => updateDraftValue(item, val)"
                  @delete="confirmDeleteRow"
                />
              </q-tab-panel>

              <!-- APPEARANCE -->
              <q-tab-panel name="APPEARANCE" class="q-pa-xs">
                <ConfigurationRowEditor
                  v-for="item in appearanceRows"
                  :key="item.id"
                  :item="item"
                  :model-value="draftValues[item.key] ?? null"
                  :readonly="!canUpdate"
                  @update:model-value="(val) => updateDraftValue(item, val)"
                  @delete="confirmDeleteRow"
                />

                <q-card flat bordered class="q-pa-md q-mt-md bg-white rounded-borders">
                  <div class="text-subtitle2 text-weight-bold q-mb-sm text-center">
                    Previsualización de identidad visual
                  </div>
                  <div class="row justify-center q-gutter-md">
                    <q-btn
                      label="Color Primario"
                      unelevated
                      no-caps
                      :style="{ backgroundColor: draftPrimaryColor, color: '#ffffff' }"
                    />
                    <q-btn
                      label="Color Secundario"
                      unelevated
                      no-caps
                      :style="{ backgroundColor: draftSecondaryColor, color: '#ffffff' }"
                    />
                  </div>
                </q-card>
              </q-tab-panel>

              <!-- MAIL / SMTP -->
              <q-tab-panel name="MAIL" class="q-pa-xs">
                <ConfigurationRowEditor
                  v-for="item in mailRows"
                  :key="item.id"
                  :item="item"
                  :model-value="draftValues[item.key] ?? null"
                  :readonly="!canUpdate"
                  @update:model-value="(val) => updateDraftValue(item, val)"
                  @delete="confirmDeleteRow"
                />

                <div class="row justify-end q-mt-md">
                  <BaseButton
                    v-can="'configuracion:update'"
                    label="Enviar Correo de Prueba"
                    icon="send"
                    color="teal"
                    outline
                    :loading="testingMail"
                    @click="promptTestMail"
                  />
                </div>
              </q-tab-panel>
            </q-tab-panels>

            <q-separator />

            <q-card-actions align="right" class="q-pa-md bg-white">
              <BaseButton
                v-can="'configuracion:update'"
                label="Guardar Configuración"
                icon="save"
                color="primary"
                unelevated
                :flat="false"
                :loading="saving"
                :disable="!hasChanges"
                @click="saveChanges"
              />
            </q-card-actions>
          </q-card>
        </div>
      </div>
    </div>

    <ConfigurationFormDialog
      v-model="showCreateDialog"
      :default-category="activeTab"
      :loading="creating"
      @submit="handleCreateParameter"
    />
  </BasePage>
</template>
