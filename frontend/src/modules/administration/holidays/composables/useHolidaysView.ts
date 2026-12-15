import { ref, computed, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import type { Branch, Holiday, HolidayScope, PaginationParams } from '@/models';
import { createDefaultPagination } from '@/models';
import { holidayService } from '../services/holiday.service';
import { branchService } from '../../branches/services/branch.service';
import { handleError, notifySuccess } from '@/core/http/error-handler';

export function useHolidaysView() {
  const $q = useQuasar();
  const holidays = ref<Holiday[]>([]);
  const branches = ref<Branch[]>([]);
  const total = ref(0);
  const pagination = ref<PaginationParams>({
    ...createDefaultPagination(),
    sortBy: 'holidayDate',
    sortOrder: 'ASC',
  });
  const loading = ref(false);

  const dialogOpen = ref(false);
  const isEditing = ref(false);
  const editingId = ref<string | null>(null);
  const formLoading = ref(false);

  const form = ref({
    holidayDate: new Date().toISOString().slice(0, 10),
    name: '',
    description: '',
    scope: 'NATIONAL' as HolidayScope,
    branchId: null as string | null,
    isRecurring: false,
    isActive: true,
  });

  const dialogTitle = computed(() =>
    isEditing.value ? 'Editar Feriado' : 'Registrar Feriado',
  );

  const columns = [
    { name: 'actions', label: 'Acciones', field: 'actions', align: 'center' as const },
    { name: 'holidayDate', label: 'Fecha', field: 'holidayDate', align: 'left' as const, sortable: true },
    { name: 'name', label: 'Feriado / Motivo', field: 'name', align: 'left' as const, sortable: true },
    { name: 'scope', label: 'Alcance', field: 'scope', align: 'left' as const },
    { name: 'isRecurring', label: 'Repetición', field: 'isRecurring', align: 'center' as const },
    { name: 'isActive', label: 'Estado', field: 'isActive', align: 'center' as const },
  ];

  async function loadHolidays(params?: PaginationParams): Promise<void> {
    loading.value = true;
    try {
      if (params) pagination.value = params;
      const res = await holidayService.getAll(pagination.value);
      holidays.value = res.data;
      total.value = res.total;
    } catch (error: unknown) {
      handleError(error);
    } finally {
      loading.value = false;
    }
  }

  async function loadBranches(): Promise<void> {
    try {
      branches.value = await branchService.getActive();
    } catch {
      branches.value = [];
    }
  }

  function openCreate(): void {
    isEditing.value = false;
    editingId.value = null;
    form.value = {
      holidayDate: new Date().toISOString().slice(0, 10),
      name: '',
      description: '',
      scope: 'NATIONAL',
      branchId: null,
      isRecurring: false,
      isActive: true,
    };
    dialogOpen.value = true;
  }

  function openEdit(holiday: Holiday): void {
    isEditing.value = true;
    editingId.value = holiday.id;
    form.value = {
      holidayDate: holiday.holidayDate,
      name: holiday.name,
      description: holiday.description || '',
      scope: holiday.scope,
      branchId: holiday.branchId || null,
      isRecurring: holiday.isRecurring,
      isActive: holiday.isActive,
    };
    dialogOpen.value = true;
  }

  async function saveHoliday(): Promise<void> {
    formLoading.value = true;
    try {
      const payload = {
        holidayDate: form.value.holidayDate,
        name: form.value.name.trim(),
        description: form.value.description.trim() || null,
        scope: form.value.scope,
        branchId: form.value.scope === 'BRANCH' ? form.value.branchId : null,
        isRecurring: form.value.isRecurring,
        isActive: form.value.isActive,
      };

      if (isEditing.value && editingId.value) {
        await holidayService.update(editingId.value, payload);
        notifySuccess('Feriado actualizado correctamente');
      } else {
        await holidayService.create(payload);
        notifySuccess('Feriado registrado correctamente');
      }
      dialogOpen.value = false;
      await loadHolidays();
    } catch (error: unknown) {
      handleError(error);
    } finally {
      formLoading.value = false;
    }
  }

  function confirmDelete(holiday: Holiday): void {
    $q.dialog({
      title: 'Confirmar eliminación',
      message: `¿Está seguro de eliminar el feriado "${holiday.name}" (${holiday.holidayDate})?`,
      cancel: { flat: true, color: 'grey-7' },
      ok: { unelevated: true, color: 'negative', label: 'Eliminar' },
      persistent: true,
    }).onOk(() => {
      void deleteHoliday(holiday.id);
    });
  }

  async function deleteHoliday(id: string): Promise<void> {
    try {
      await holidayService.delete(id);
      notifySuccess('Feriado eliminado correctamente');
      await loadHolidays();
    } catch (error: unknown) {
      handleError(error);
    }
  }

  onMounted(() => {
    void loadBranches();
    void loadHolidays();
  });

  return {
    holidays,
    branches,
    total,
    pagination,
    loading,
    columns,
    dialogOpen,
    dialogTitle,
    form,
    formLoading,
    loadHolidays,
    openCreate,
    openEdit,
    saveHoliday,
    confirmDelete,
  };
}
