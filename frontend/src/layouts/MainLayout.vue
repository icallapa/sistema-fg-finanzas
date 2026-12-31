<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useQuasar } from 'quasar';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/core/store/auth.store';
import { useMenuStore } from '@/core/store/menu.store';
import { useConfigurationStore } from '@/core/store/configuration.store';
import type { Menu } from '@/models';

const router = useRouter();
const route = useRoute();
const $q = useQuasar();
const authStore = useAuthStore();
const menuStore = useMenuStore();
const corpStore = useConfigurationStore();

const leftDrawerOpen = ref(true);

// --- Role Switching Logic ---
const activeRole = ref<string | null>(menuStore.activeRoleId);

const roleOptions = computed(() => {
  return authStore.user?.roles.map((r) => ({ 
    label: r.name, 
    value: r.id 
  })) || [];
});

const activeRoleName = computed(() => {
  const role = authStore.user?.roles.find(r => r.id === menuStore.activeRoleId);
  return role?.name || authStore.user?.roles[0]?.name || 'Usuario';
});

async function handleRoleChange(val: string | null): Promise<void> {
  if (!val) return;
  await menuStore.loadMenus(val, true);
}

function toggleLeftDrawer(): void {
  leftDrawerOpen.value = !leftDrawerOpen.value;
}

// Ensure local ref is synced if store changes (e.g., initial load)
watch(() => menuStore.activeRoleId, (val) => {
  activeRole.value = val;
});

async function handleLogout(): Promise<void> {
  await authStore.logout();
  menuStore.clearMenus();
  await router.push('/login');
}

function navigateTo(route: string | null): void {
  if (route) {
    router.push(route);
  }
}

function getMenuIcon(menu: Menu): string {
  return menu.icon || 'folder';
}

function isActiveRoute(menuRoute: string | null): boolean {
  if (!menuRoute) return false;
  return route.path === menuRoute;
}

// --- Regla 105: Expiración de sesión por inactividad ---
let inactivityTimer: ReturnType<typeof setTimeout> | null = null;
const ACTIVITY_EVENTS: Array<keyof WindowEventMap> = [
  'mousemove',
  'keydown',
  'click',
  'scroll',
  'touchstart',
];

function resetInactivityTimer(): void {
  if (inactivityTimer) {
    clearTimeout(inactivityTimer);
    inactivityTimer = null;
  }
  const minutes = corpStore.sessionInactivityMinutes;
  if (!minutes || minutes <= 0) return;

  inactivityTimer = setTimeout(() => {
    $q.notify({
      type: 'warning',
      message: `Sesión cerrada automáticamente tras ${minutes} minutos de inactividad (Regla 105).`,
      timeout: 5000,
    });
    void handleLogout();
  }, minutes * 60 * 1000);
}

onMounted(async () => {
  await corpStore.loadConfiguration();
  
  // Si no hay un rol activo ya establecido (ej. primera carga), seleccionar el primero
  if (!activeRole.value && roleOptions.value.length > 0) {
    activeRole.value = roleOptions.value[0].value;
  }
  
  await menuStore.loadMenus(activeRole.value || undefined);

  ACTIVITY_EVENTS.forEach((evt) => window.addEventListener(evt, resetInactivityTimer, { passive: true }));
  resetInactivityTimer();
});

onUnmounted(() => {
  if (inactivityTimer) {
    clearTimeout(inactivityTimer);
  }
  ACTIVITY_EVENTS.forEach((evt) => window.removeEventListener(evt, resetInactivityTimer));
});
</script>

<template>
  <q-layout view="hHh lpR lff">
    <!-- ---- Header ---- -->
    <q-header
      class="bg-primary text-white"
    >
      <q-toolbar class="q-px-md" style="min-height: 56px">
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Toggle menu"
          @click="toggleLeftDrawer"
        />

        <q-toolbar-title class="text-weight-bold row items-center no-wrap">
          <span class="gt-xs">{{ corpStore.corporationName }}</span>
        </q-toolbar-title>

        <q-space />

        <!-- User Info -->
        <div class="row items-center q-gutter-sm">
          <q-btn
            flat
            dense
            round
            icon="notifications"
          >
            <q-badge
              floating
              color="orange"
              label="2"
              rounded
            />
          </q-btn>

          <q-btn
            flat
            no-caps
            class="q-px-sm"
          >
            <q-avatar
              size="32px"
              color="orange"
              text-color="white"
            >
              <img
                v-if="authStore.user?.avatarUrl"
                :src="authStore.user.avatarUrl"
                style="object-fit:cover;width:100%;height:100%"
              />
              <q-icon v-else name="person" />
            </q-avatar>
            <q-menu
              auto-close
              transition-show="jump-down"
              transition-hide="jump-up"
              class="profile-menu shadow-5"
            >
              <div class="q-pa-md bg-grey-3 text-primary text-center" style="min-width: 250px">
                <q-avatar size="64px" color="white" text-color="primary" class="q-mb-sm shadow-2">
                  <img
                    v-if="authStore.user?.avatarUrl"
                    :src="authStore.user.avatarUrl"
                    style="object-fit:cover;width:100%;height:100%"
                  />
                  <q-icon v-else name="person" size="48px" />
                </q-avatar>
                <div class="text-subtitle1 text-weight-bold">
                  {{ authStore.user?.firstName }} {{ authStore.user?.lastName }}
                </div>
                <div class="text-caption q-mb-xs" style="opacity: 0.85">
                  {{
                    authStore.loginMethod === 'username' && authStore.user?.username
                      ? `@${authStore.user.username}`
                      : authStore.user?.email
                  }}
                </div>
                <q-badge color="primary" text-color="white" class="text-weight-bold q-mt-xs">
                  {{ activeRoleName }}
                </q-badge>
              </div>

              <q-list padding>
                <q-item clickable v-ripple @click="router.push('/profile')">
                  <q-item-section avatar>
                    <q-icon name="account_circle" color="grey-7" />
                  </q-item-section>
                  <q-item-section>Mi Perfil</q-item-section>
                </q-item>

                <q-item clickable v-ripple @click="router.push('/sessions')">
                  <q-item-section avatar>
                    <q-icon name="devices" color="grey-7" />
                  </q-item-section>
                  <q-item-section>Gestionar Sesiones</q-item-section>
                </q-item>

                <q-separator spaced />

                <q-item clickable v-ripple @click="handleLogout" class="text-negative">
                  <q-item-section avatar>
                    <q-icon name="logout" color="negative" />
                  </q-item-section>
                  <q-item-section class="text-weight-bold">Cerrar sesión</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
        </div>
      </q-toolbar>
    </q-header>

    <!-- ---- Sidebar ---- -->
    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      class="bg-white"
    >
      <!-- Role Switcher -->
      <div class="q-pa-md" v-if="authStore.user && authStore.user.roles.length > 1">
        <div class="text-caption text-grey-6 text-uppercase q-mb-xs">
          Rol Activo
        </div>
        <q-select
          v-model="activeRole"
          :options="roleOptions"
          dense
          outlined
          emit-value
          map-options
          bg-color="blue-grey-1"
          @update:model-value="handleRoleChange"
        >
          <template #prepend>
            <q-icon name="admin_panel_settings" color="primary" />
          </template>
        </q-select>
      </div>

      <!-- Navigation -->
        <div class="q-pt-md">
          <div class="text-caption text-grey-6 text-uppercase q-px-md q-mb-xs" >
            Navegación
          </div>

          <q-list>
            <!-- Loading skeleton -->
            <div v-if="menuStore.loading" class="q-pa-md">
              <q-skeleton v-for="n in 5" :key="n" type="rect" class="q-mb-sm" height="48px" />
            </div>

            <template v-else v-for="menu in menuStore.menus" :key="menu.id">
              <!-- Single Item (no children) -->
              <q-item
                v-if="!menu.children || menu.children.length === 0"
                clickable
                :active="isActiveRoute(menu.route)"
                active-class="active-menu-item"
                @click="navigateTo(menu.route)"
                class="menu-item"
              >
                <q-item-section avatar>
                  <q-icon :name="getMenuIcon(menu)" />
                </q-item-section>
                <q-item-section>
                  {{ menu.label }}
                </q-item-section>
              </q-item>

              <!-- Expandable Items (with children) -->
              <q-expansion-item
                v-else
                :icon="getMenuIcon(menu)"
                :label="menu.label"
                expand-icon-class="text-grey-5"
                class="menu-expansion"
                header-class="menu-item"
              >
                <q-item
                  v-for="child in menu.children"
                  :key="child.id"
                  clickable
                  :active="isActiveRoute(child.route)"
                  active-class="active-submenu-item"
                  class="submenu-item"
                  @click="navigateTo(child.route)"
                >
                  <q-item-section class="q-pl-lg">
                    {{ child.label }}
                  </q-item-section>
                  <q-item-section avatar>
                    <q-icon :name="getMenuIcon(child)" />
                  </q-item-section>
                </q-item>
              </q-expansion-item>
            </template>
          </q-list>
        </div>

    </q-drawer>

    <q-page-container class="bg-grey-2">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </q-page-container>
  </q-layout>
</template>
