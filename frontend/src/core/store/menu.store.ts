import { ref } from 'vue';
import { defineStore } from 'pinia';
import type { Menu } from '@/models';
import { apiClient } from '@/core/http/api.client';
import { handleError } from '@/core/http/error-handler';

/**
 * Menu Store — Setup Store pattern.
 * Gestiona menús dinámicos cargados desde /menus/my-menus.
 * Implementa cache simple para evitar re-fetch innecesarios.
 */
export const useMenuStore = defineStore('menu', () => {
  // ---- State ----
  const menus = ref<Menu[]>([]);
  const loading = ref(false);
  const loaded = ref(false);
  const activeRoleId = ref<string | null>(null);

  // ---- Actions ----

  /**
   * Carga menús del usuario autenticado.
   * Si se proporciona roleId, filtra por ese rol específico.
   */
  async function loadMenus(roleId?: string, forceRefresh = false): Promise<void> {
    const isSameRole = activeRoleId.value === (roleId || null);
    if (loaded.value && isSameRole && !forceRefresh) return;

    loading.value = true;
    try {
      const params = roleId ? { roleId } : {};
      const response = await apiClient.get<Menu[]>('/menus/user', { params });
      
      menus.value = response.data;
      activeRoleId.value = roleId || null;
      loaded.value = true;
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  /**
   * Limpia los menús cacheados (llamar al logout).
   */
  function clearMenus(): void {
    menus.value = [];
    loaded.value = false;
    activeRoleId.value = null;
  }

  return {
    menus,
    loading,
    loaded,
    activeRoleId,
    loadMenus,
    clearMenus,
  };
});
