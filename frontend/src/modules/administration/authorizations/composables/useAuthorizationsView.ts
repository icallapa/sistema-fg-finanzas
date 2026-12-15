import { ref, watch, onMounted } from 'vue';
import type {
  AuthorizationModule,
  AuthorizationRequest,
  AuthorizationStatus,
  AuthorizationUserSummary,
  Branch,
  CreateAuthorizationPayload,
  DecideAuthorizationPayload,
  PaginationParams,
  ReassignAuthorizerPayload,
} from '@/models';
import { createDefaultPagination } from '@/models';
import { authorizationService } from '../services/authorization.service';
import { branchService } from '../../branches/services/branch.service';
import { handleError, notifySuccess } from '@/core/http/error-handler';

export function useAuthorizationsView() {
  const requests = ref<AuthorizationRequest[]>([]);
  const total = ref(0);
  const pagination = ref<PaginationParams>(createDefaultPagination());
  const loading = ref(false);

  const statusFilter = ref<AuthorizationStatus | null>(null);
  const moduleFilter = ref<AuthorizationModule | null>(null);
  const branchFilter = ref<string | null>(null);

  const supervisors = ref<AuthorizationUserSummary[]>([]);
  const branches = ref<Branch[]>([]);

  const createDialogOpen = ref(false);
  const decideDialogOpen = ref(false);
  const reassignDialogOpen = ref(false);
  const submitting = ref(false);
  const selectedRequest = ref<AuthorizationRequest | null>(null);

  const statusOptions = [
    { label: 'Pendientes', value: 'PENDING' },
    { label: 'Aprobadas', value: 'APPROVED' },
    { label: 'Rechazadas', value: 'REJECTED' },
  ];

  const moduleOptions = [
    { label: 'Contabilidad', value: 'CONTABILIDAD' },
    { label: 'Caja', value: 'CAJA' },
    { label: 'Créditos', value: 'CREDITOS' },
    { label: 'Ahorros', value: 'AHORROS' },
    { label: 'DPF', value: 'DPF' },
    { label: 'Tesorería', value: 'TESORERIA' },
    { label: 'Administración', value: 'ADMINISTRACION' },
  ];

  const columns = [
    { name: 'actions', label: 'Acciones', field: 'actions', align: 'center' as const },
    { name: 'authorizationNumber', label: 'Nro. Autorización', field: 'authorizationNumber', align: 'left' as const },
    { name: 'module', label: 'Módulo / Operación', field: 'module', align: 'left' as const },
    { name: 'title', label: 'Descripción', field: 'title', align: 'left' as const },
    { name: 'amount', label: 'Importe', field: 'amount', align: 'right' as const },
    { name: 'requestedBy', label: 'Solicitante', field: 'requestedBy', align: 'left' as const },
    { name: 'status', label: 'Estado', field: 'status', align: 'center' as const },
  ];

  async function loadRequests(params?: PaginationParams): Promise<void> {
    loading.value = true;
    try {
      if (params) pagination.value = params;
      const res = await authorizationService.getAll({
        ...pagination.value,
        search: pagination.value.search?.trim() || undefined,
        status: statusFilter.value || undefined,
        module: moduleFilter.value || undefined,
        branchId: branchFilter.value || undefined,
      });
      requests.value = res.data;
      total.value = res.total;
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  async function loadCatalogs(): Promise<void> {
    try {
      const [sups, brs] = await Promise.all([
        authorizationService.getSupervisors(),
        branchService.getActive(),
      ]);
      supervisors.value = sups;
      branches.value = brs;
    } catch {
      // Silencioso si no tiene acceso a algún catálogo
    }
  }

  function openCreate(): void {
    createDialogOpen.value = true;
  }

  function openDecide(req: AuthorizationRequest): void {
    selectedRequest.value = req;
    decideDialogOpen.value = true;
  }

  function openReassign(req: AuthorizationRequest): void {
    selectedRequest.value = req;
    reassignDialogOpen.value = true;
  }

  async function handleCreate(payload: CreateAuthorizationPayload): Promise<void> {
    submitting.value = true;
    try {
      await authorizationService.create(payload);
      notifySuccess('Solicitud de autorización creada y enviada a bandeja de supervisores');
      createDialogOpen.value = false;
      await loadRequests();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      submitting.value = false;
    }
  }

  async function handleDecide(payload: DecideAuthorizationPayload): Promise<void> {
    if (!selectedRequest.value) return;
    submitting.value = true;
    try {
      const updated = await authorizationService.decide(selectedRequest.value.id, payload);
      notifySuccess(
        updated.status === 'APPROVED'
          ? `Operación autorizada. Código: ${updated.authorizationNumber}`
          : 'Operación rechazada correctamente',
      );
      decideDialogOpen.value = false;
      await loadRequests();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      submitting.value = false;
    }
  }

  async function handleReassign(payload: ReassignAuthorizerPayload): Promise<void> {
    if (!selectedRequest.value) return;
    submitting.value = true;
    try {
      await authorizationService.reassign(selectedRequest.value.id, payload);
      notifySuccess('Autorizador reasignado correctamente');
      reassignDialogOpen.value = false;
      await loadRequests();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      submitting.value = false;
    }
  }

  function clearFilters(): void {
    statusFilter.value = null;
    moduleFilter.value = null;
    branchFilter.value = null;
  }

  watch([statusFilter, moduleFilter, branchFilter], () => {
    pagination.value.page = 1;
    void loadRequests();
  });

  onMounted(() => {
    void loadCatalogs();
    void loadRequests();
  });

  return {
    requests,
    total,
    pagination,
    loading,
    statusFilter,
    moduleFilter,
    branchFilter,
    statusOptions,
    moduleOptions,
    columns,
    supervisors,
    branches,
    createDialogOpen,
    decideDialogOpen,
    reassignDialogOpen,
    submitting,
    selectedRequest,
    loadRequests,
    clearFilters,
    openCreate,
    openDecide,
    openReassign,
    handleCreate,
    handleDecide,
    handleReassign,
  };
}
