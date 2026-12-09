import { onMounted } from 'vue';
import { usePermissions } from './usePermissions';

export function usePermissionsView() {
  const { permissions, totalPermissions, pagination, loading, loadPermissions } = usePermissions();

  const columns: any[] = [
    { name: 'name', label: 'Nombre', field: 'name', align: 'left', sortable: true },
    { name: 'description', label: 'Descripción', field: 'description', align: 'left' },
    {
      name: 'createdAt',
      label: 'Fecha de creación',
      field: 'createdAt',
      align: 'left',
      format: (val: unknown) => {
        if (!val) return '-';
        return new Date(val as string).toLocaleDateString('es-ES', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        });
      },
    },
  ];

  function onPageChange(params: any): void {
    loadPermissions(params);
  }

  onMounted(() => loadPermissions());

  return {
    permissions,
    totalPermissions,
    pagination,
    loading,
    columns,
    onPageChange
  };
}
