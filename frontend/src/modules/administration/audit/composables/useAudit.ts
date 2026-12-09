import { ref } from 'vue';
import type { AuditLog, AuditFilters, PaginationParams, PaginatedResponse } from '@/models';
import { createDefaultPagination } from '@/models';
import { auditService } from '../services/audit.service';
import { handleError } from '@/core/http/error-handler';

/**
 * Composable para auditoría con filtros.
 */
export function useAudit() {
  const logs = ref<AuditLog[]>([]);
  const totalLogs = ref(0);
  const pagination = ref<PaginationParams>(createDefaultPagination());
  const loading = ref(false);
  const filters = ref<AuditFilters>({});

  async function loadLogs(params?: PaginationParams): Promise<void> {
    loading.value = true;
    try {
      if (params) pagination.value = params;
      const response: PaginatedResponse<AuditLog> = await auditService.getAll(
        pagination.value,
        filters.value,
      );
      logs.value = response.data;
      totalLogs.value = response.total;
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  function applyFilters(newFilters: AuditFilters): void {
    filters.value = newFilters;
    pagination.value.page = 1;
    loadLogs();
  }

  function clearFilters(): void {
    filters.value = {};
    pagination.value.search = undefined;
    pagination.value.page = 1;
    loadLogs();
  }

  return {
    logs,
    totalLogs,
    pagination,
    loading,
    filters,
    loadLogs,
    applyFilters,
    clearFilters,
  };
}
