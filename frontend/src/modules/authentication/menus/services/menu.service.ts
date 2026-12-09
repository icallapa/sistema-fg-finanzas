import { apiClient } from '@/core/http/api.client';
import type { Menu } from '@/models';

/**
 * Servicio de menús.
 */
class MenuService {
  private readonly basePath = '/menus';

  async getMyMenus(): Promise<Menu[]> {
    const response = await apiClient.get<Menu[]>(`${this.basePath}/user`);
    return response.data;
  }

  async getAll(): Promise<Menu[]> {
    const response = await apiClient.get<Menu[]>(this.basePath);
    return response.data;
  }
}

export const menuService = new MenuService();
