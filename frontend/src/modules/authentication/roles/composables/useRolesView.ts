import { ref, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import type { QForm } from 'quasar';
import { useRoles } from './useRoles';
import type { Role } from '@/models';

export function useRolesView() {
  const $q = useQuasar();
  const {
    roles,
    totalRoles,
    pagination,
    loading,
    dialogOpen,
    isEditing,
    form,
    formLoading,
    loadRoles,
    openCreate,
    openEdit,
    save,
    deleteRole,
    assignPermissions,
    assignMenus,
  } = useRoles();

  const formRef = ref<QForm | null>(null);
  const assignDialogOpen = ref(false);
  const assignMenusDialogOpen = ref(false);
  const detailsDialogOpen = ref(false);
  const selectedRole = ref<Role | null>(null);

  const columns = [
    { name: 'actions', label: 'Acciones', field: 'actions', align: 'center' },
    { name: 'name', label: 'Nombre', field: 'name', align: 'left', sortable: true },
    { name: 'description', label: 'Descripción', field: 'description', align: 'left' },
  ];

  const nameRules = [
    (val: string) => !!val || 'Nombre requerido',
    (val: string) => val.length <= 100 || 'Máximo 100 caracteres',
  ];

  function onPageChange(params: any): void {
    loadRoles(params);
  }

  function handleAdd(): void {
    openCreate();
  }

  async function handleSave(): Promise<void> {
    const valid = await formRef.value?.validate();
    if (!valid) return;
    await save();
  }

  function confirmDelete(role: Role): void {
    $q.dialog({
      title: 'Confirmar eliminación',
      message: `¿Está seguro de eliminar el rol "${role.name}"?`,
      cancel: { flat: true, color: 'grey-7' },
      ok: { unelevated: true, color: 'negative', label: 'Eliminar' },
      persistent: true,
    }).onOk(() => deleteRole(role.id));
  }

  function openAssignPermissions(role: Role): void {
    selectedRole.value = role;
    assignDialogOpen.value = true;
  }

  async function handleAssignPermissions(permissionIds: string[]): Promise<void> {
    if (!selectedRole.value) return;
    const success = await assignPermissions(selectedRole.value.id, permissionIds);
    if (success) assignDialogOpen.value = false;
  }

  function openAssignMenus(role: Role): void {
    selectedRole.value = role;
    assignMenusDialogOpen.value = true;
  }

  async function handleAssignMenus(menuIds: string[]): Promise<void> {
    if (!selectedRole.value) return;
    const success = await assignMenus(selectedRole.value.id, menuIds);
    if (success) assignMenusDialogOpen.value = false;
  }

  function onViewDetails(role: Role): void {
    selectedRole.value = role;
    detailsDialogOpen.value = true;
  }

  onMounted(() => loadRoles());

  return {
    // state & imports from useRoles
    roles,
    totalRoles,
    pagination,
    loading,
    dialogOpen,
    isEditing,
    form,
    formLoading,
    
    // View state
    formRef,
    assignDialogOpen,
    assignMenusDialogOpen,
    detailsDialogOpen,
    selectedRole,
    columns,
    nameRules,
    
    // View actions
    onPageChange,
    handleAdd,
    handleSave,
    confirmDelete,
    openEdit,
    openAssignPermissions,
    handleAssignPermissions,
    openAssignMenus,
    handleAssignMenus,
    onViewDetails
  };
}
