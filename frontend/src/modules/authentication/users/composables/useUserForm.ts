import { ref, computed } from 'vue';
import type { CreateUserRequest, UpdateUserRequest, User, UserType } from '@/models';
import { userService } from '../services/user.service';
import { handleError, notifySuccess } from '@/core/http/error-handler';

/**
 * Composable para formulario de crear/editar usuario.
 */
export function useUserForm() {
  const isEditing = ref(false);
  const editingId = ref<string | null>(null);
  const loading = ref(false);
  const dialogOpen = ref(false);

  const form = ref({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    avatarUrl: '' as string,
    allowedIp: '',
    code: '',
    phone: '',
    internalPhone: '',
    address: '',
    userType: 'OPERATOR' as UserType,
    branchId: null as string | null,
    cashRegisterNumber: '',
    depositLimit: 0,
    withdrawalLimit: 0,
    maxApprovalAmount: 0,
  });

  const avatarPreview = ref<string>('');

  const dialogTitle = computed(() =>
    isEditing.value ? 'Editar usuario' : 'Crear usuario',
  );

  // Convierte un File a data-URI base64
  function toBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (e) => reject(e);
    });
  }

  async function onAvatarSelected(file: File | null): Promise<void> {
    if (!file) {
      avatarPreview.value = '';
      form.value.avatarUrl = '';
      return;
    }
    const MAX_SIZE = 2 * 1024 * 1024; // 2MB
    if (file.size > MAX_SIZE) {
      import('@/core/http/error-handler').then(({ handleError }) => {
        handleError(new Error('La imagen seleccionada supera el límite máximo de 2 MB.'));
      });
      return;
    }
    const base64 = await toBase64(file);
    avatarPreview.value = base64;
    form.value.avatarUrl = base64;
  }

  // ---- Validation Rules ----
  const usernameRules = [
    (val: string): true | string => (!!val && val.trim().length > 0) || 'Usuario requerido',
    (val: string): true | string => val.trim().length >= 3 || 'Mínimo 3 caracteres',
    (val: string): true | string => val.trim().length <= 50 || 'Máximo 50 caracteres',
    (val: string): true | string =>
      /^[a-zA-Z0-9._-]+$/.test(val.trim()) ||
      'Solo letras, números, puntos, guiones y guiones bajos',
  ];

  const emailRules = [
    (val: string) => !!val || 'Email requerido',
    (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || 'Email inválido',
  ];

  const passwordRules = [
    (val: string) => (isEditing.value && !val) || !!val || 'Contraseña requerida',
    (val: string) =>
      (isEditing.value && !val) || val.length >= 8 || 'Mínimo 8 caracteres',
    (val: string) =>
      (isEditing.value && !val) || val.length <= 128 || 'Máximo 128 caracteres',
    (val: string) =>
      (isEditing.value && !val) ||
      /((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/.test(val) ||
      'Debe contener mayúscula, minúscula y número/especial',
  ];

  const confirmPasswordRules = [
    (val: string) => !!val || 'Debe confirmar la contraseña',
    (val: string) => val === form.value.password || 'Las contraseñas no coinciden',
  ];

  const nameRules = [
    (val: string) => !!val || 'Campo requerido',
    (val: string) => val.length <= 100 || 'Máximo 100 caracteres',
  ];

  const ipv4Regex = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
  const ipv6Regex =
    /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;

  const allowedIpRules = [
    (val: string): true | string => {
      const clean = (val || '').trim();
      if (!clean) return true;
      return (
        ipv4Regex.test(clean) ||
        ipv6Regex.test(clean) ||
        'Debe ser una dirección IP válida (IPv4 o IPv6)'
      );
    },
  ];

  function openCreate(): void {
    isEditing.value = false;
    editingId.value = null;
    form.value = {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      firstName: '',
      lastName: '',
      avatarUrl: '',
      allowedIp: '',
      code: '',
      phone: '',
      internalPhone: '',
      address: '',
      userType: 'OPERATOR',
      branchId: null,
      cashRegisterNumber: '',
      depositLimit: 0,
      withdrawalLimit: 0,
      maxApprovalAmount: 0,
    };
    avatarPreview.value = '';
    dialogOpen.value = true;
  }

  function openEdit(user: User): void {
    isEditing.value = true;
    editingId.value = user.id;
    form.value = {
      username: user.username || '',
      email: user.email,
      password: '',
      confirmPassword: '',
      firstName: user.firstName,
      lastName: user.lastName,
      avatarUrl: user.avatarUrl || '',
      allowedIp: user.allowedIp || '',
      code: user.code || '',
      phone: user.phone || '',
      internalPhone: user.internalPhone || '',
      address: user.address || '',
      userType: user.userType || 'OPERATOR',
      branchId: user.branchId || null,
      cashRegisterNumber: user.cashRegisterNumber || '',
      depositLimit: Number(user.depositLimit ?? 0),
      withdrawalLimit: Number(user.withdrawalLimit ?? 0),
      maxApprovalAmount: Number(user.maxApprovalAmount ?? 0),
    };
    avatarPreview.value = user.avatarUrl || '';
    dialogOpen.value = true;
  }

  async function save(): Promise<boolean> {
    loading.value = true;
    try {
      if (isEditing.value && editingId.value) {
        const updateData: UpdateUserRequest & { avatarUrl?: string } = {
          username: form.value.username.trim().toLowerCase(),
          email: form.value.email.trim().toLowerCase(),
          firstName: form.value.firstName,
          lastName: form.value.lastName,
          allowedIp: form.value.allowedIp.trim() || null,
          code: form.value.code.trim().toUpperCase() || null,
          phone: form.value.phone.trim() || null,
          internalPhone: form.value.internalPhone.trim() || null,
          address: form.value.address.trim() || null,
          userType: form.value.userType,
          branchId: form.value.branchId || null,
          cashRegisterNumber: form.value.cashRegisterNumber.trim() || null,
          depositLimit: Number(form.value.depositLimit ?? 0),
          withdrawalLimit: Number(form.value.withdrawalLimit ?? 0),
          maxApprovalAmount: Number(form.value.maxApprovalAmount ?? 0),
          ...(form.value.avatarUrl ? { avatarUrl: form.value.avatarUrl } : {}),
        };
        await userService.update(editingId.value, updateData);
        notifySuccess('Usuario actualizado correctamente');
      } else {
        const createData: CreateUserRequest & { avatarUrl?: string } = {
          username: form.value.username.trim().toLowerCase(),
          email: form.value.email.trim().toLowerCase(),
          password: form.value.password,
          firstName: form.value.firstName,
          lastName: form.value.lastName,
          ...(form.value.allowedIp.trim() ? { allowedIp: form.value.allowedIp.trim() } : {}),
          ...(form.value.code.trim() ? { code: form.value.code.trim().toUpperCase() } : {}),
          ...(form.value.phone.trim() ? { phone: form.value.phone.trim() } : {}),
          ...(form.value.internalPhone.trim() ? { internalPhone: form.value.internalPhone.trim() } : {}),
          ...(form.value.address.trim() ? { address: form.value.address.trim() } : {}),
          userType: form.value.userType,
          ...(form.value.branchId ? { branchId: form.value.branchId } : {}),
          ...(form.value.cashRegisterNumber.trim() ? { cashRegisterNumber: form.value.cashRegisterNumber.trim() } : {}),
          depositLimit: Number(form.value.depositLimit ?? 0),
          withdrawalLimit: Number(form.value.withdrawalLimit ?? 0),
          maxApprovalAmount: Number(form.value.maxApprovalAmount ?? 0),
          ...(form.value.avatarUrl ? { avatarUrl: form.value.avatarUrl } : {}),
        };
        await userService.create(createData);
        notifySuccess('Usuario creado correctamente');
      }
      dialogOpen.value = false;
      return true;
    } catch (error: unknown) {
      handleError(error);
      return false;
    } finally {
      loading.value = false;
    }
  }

  function closeDialog(): void {
    dialogOpen.value = false;
  }

  return {
    form,
    avatarPreview,
    isEditing,
    loading,
    dialogOpen,
    dialogTitle,
    usernameRules,
    emailRules,
    passwordRules,
    confirmPasswordRules,
    nameRules,
    allowedIpRules,
    openCreate,
    openEdit,
    onAvatarSelected,
    save,
    closeDialog,
  };
}
