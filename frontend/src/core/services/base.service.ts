import { apiClient } from '../http/api.client';
import type { PaginationParams, PaginatedResponse } from '@/models';

/**
 * Clase base para servicios CRUD.
 * Cada servicio específico extiende esta base e implementa
 * los métodos estándar (getAll, getById, create, update, delete).
 */
export class BaseService<T, TCreate = Partial<T>, TUpdate = Partial<T>> {
  constructor(protected readonly basePath: string) {}

  async getAll(params?: PaginationParams): Promise<PaginatedResponse<T>> {
    const response = await apiClient.get<PaginatedResponse<T>>(this.basePath, {
      params,
    });
    return response.data;
  }

  async getById(id: string): Promise<T> {
    const response = await apiClient.get<T>(`${this.basePath}/${id}`);
    return response.data;
  }

  async create(data: TCreate): Promise<T> {
    const response = await apiClient.post<T>(this.basePath, data);
    return response.data;
  }

  async update(id: string, data: TUpdate): Promise<T> {
    const response = await apiClient.put<T>(`${this.basePath}/${id}`, data);
    return response.data;
  }

  async delete(id: string): Promise<void> {
    await apiClient.delete(`${this.basePath}/${id}`);
  }
}
