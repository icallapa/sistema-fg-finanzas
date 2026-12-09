import { apiClient } from '@/core/http/api.client';
import type { AuditLog, AuditFilters, PaginatedResponse, PaginationParams } from '@/models';

/**
 * Servicio de auditoría.
 * No extiende BaseService porque solo tiene operaciones de lectura con filtros.
 */
class AuditService {
  private readonly basePath = '/audit';

  async getAll(
    params: PaginationParams,
    filters?: AuditFilters,
  ): Promise<PaginatedResponse<AuditLog>> {
    const response = await apiClient.get<PaginatedResponse<AuditLog>>(this.basePath, {
      params: {
        ...params,
        ...filters,
      },
    });
    return response.data;
  }

  async getByUser(
    userId: string,
    params: PaginationParams,
  ): Promise<PaginatedResponse<AuditLog>> {
    const response = await apiClient.get<PaginatedResponse<AuditLog>>(
      `${this.basePath}/user/${userId}`,
      { params },
    );
    return response.data;
  }
}

export const auditService = new AuditService();
