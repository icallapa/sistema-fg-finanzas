import { ref, computed, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import type { Branch, PaginationParams } from '@/models';
import { createDefaultPagination } from '@/models';
import { branchService } from '../services/branch.service';
import { handleError, notifySuccess } from '@/core/http/error-handler';

export function useBranchesView() {
  const $q = useQuasar();
  const branches = ref<Branch[]>([]);
  const total = ref(0);
  const pagination = ref<PaginationParams>(createDefaultPagination());
  const loading = ref(false);

  const dialogOpen = ref(false);
  const isEditing = ref(false);
  const editingId = ref<string | null>(null);
  const formLoading = ref(false);

  const form = ref({
    code: '',
    name: '',
    city: '',
    address: '',
    phone: '',
    isHeadquarters: false,
    isActive: true,
  });

  const dialogTitle = computed(() =>
    isEditing.value ? 'Editar Agencia' : 'Nueva Agencia',
  );

  const columns = [
    { name: 'actions', label: 'Acciones', field: 'actions', align: 'center' as const },
    { name: 'code', label: 'Código', field: 'code', align: 'left' as const, sortable: true },
    { name: 'name', label: 'Nombre', field: 'name', align: 'left' as const, sortable: true },
    { name: 'city', label: 'Ciudad', field: 'city', align: 'left' as const, sortable: true },
    { name: 'phone', label: 'Teléfono', field: 'phone', align: 'left' as const },
    { name: 'isHeadquarters', label: 'Tipo', field: 'isHeadquarters', align: 'center' as const },
    { name: 'isActive', label: 'Estado', field: 'isActive', align: 'center' as const, sortable: true },
  ];

  async function loadBranches(params?: PaginationParams): Promise<void> {
    loading.value = true;
    try {
      if (params) pagination.value = params;
      const res = await branchService.getAll(pagination.value);
      branches.value = res.data;
      total.value = res.total;
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  function openCreate(): void {
    isEditing.value = false;
    editingId.value = null;
    form.value = {
      code: '',
      name: '',
      city: '',
      address: '',
      phone: '',
      isHeadquarters: false,
      isActive: true,
    };
    dialogOpen.value = true;
  }

  function openEdit(branch: Branch): void {
    isEditing.value = true;
    editingId.value = branch.id;
    form.value = {
      code: branch.code,
      name: branch.name,
      city: branch.city || '',
      address: branch.address || '',
      phone: branch.phone || '',
      isHeadquarters: branch.isHeadquarters,
      isActive: branch.isActive,
    };
    dialogOpen.value = true;
  }

  async function saveBranch(): Promise<void> {
    formLoading.value = true;
    try {
      const payload = {
        code: form.value.code.trim().toUpperCase(),
        name: form.value.name.trim(),
        city: form.value.city.trim() || null,
        address: form.value.address.trim() || null,
        phone: form.value.phone.trim() || null,
        isHeadquarters: form.value.isHeadquarters,
        isActive: form.value.isActive,
      };

      if (isEditing.value && editingId.value) {
        await branchService.update(editingId.value, payload);
        notifySuccess('Agencia actualizada correctamente');
      } else {
        await branchService.create(payload);
        notifySuccess('Agencia creada correctamente');
      }
      dialogOpen.value = false;
      await loadBranches();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      formLoading.value = false;
    }
  }

  function confirmDelete(branch: Branch): void {
    $q.dialog({
      title: 'Confirmar eliminación',
      message: `¿Está seguro de eliminar la agencia "${branch.code} — ${branch.name}"?`,
      cancel: { flat: true, color: 'grey-7' },
      ok: { unelevated: true, color: 'negative', label: 'Eliminar' },
      persistent: true,
    }).onOk(() => {
      void deleteBranch(branch.id);
    });
  }

  async function deleteBranch(id: string): Promise<void> {
    try {
      await branchService.delete(id);
      notifySuccess('Agencia eliminada correctamente');
      await loadBranches();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  onMounted(() => {
    void loadBranches();
  });

  return {
    branches,
    total,
    pagination,
    loading,
    columns,
    dialogOpen,
    dialogTitle,
    form,
    formLoading,
    loadBranches,
    openCreate,
    openEdit,
    saveBranch,
    confirmDelete,
  };
}
