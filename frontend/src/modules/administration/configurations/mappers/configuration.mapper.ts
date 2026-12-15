import type {
  ConfigurationDto,
  ConfigurationItem,
  PublicConfiguration,
  PublicConfigurationDto,
} from '@/models';

const CORE_CONFIGURATION_KEYS = new Set<string>([
  'corp.name',
  'corp.nit',
  'corp.address',
  'corp.phone',
  'corp.email',
  'corp.support_email',
  'system.name',
  'system.description',
  'corp.logo_url',
  'ui.primary_color',
  'ui.secondary_color',
  'auth.login_field',
  'auth.allow_external_auth',
  'auth.enable_two_factor',
  'auth.enable_qr_auth',
  'auth.enable_email_otp',
  'auth.external_auth_config',
]);

export function mapConfigurationItem(dto: ConfigurationDto): ConfigurationItem {
  return {
    id: dto.id,
    key: dto.key,
    value: dto.value ?? null,
    valueType: dto.valueType,
    category: dto.category,
    label: dto.label,
    description: dto.description ?? '',
    isPublic: Boolean(dto.isPublic),
    isEditable: Boolean(dto.isEditable),
    isCoreKey: CORE_CONFIGURATION_KEYS.has(dto.key),
    displayOrder: Number(dto.displayOrder ?? 0),
    metadata: dto.metadata ?? null,
    updatedAt: dto.updatedAt,
  };
}

export function mapConfigurationList(dtos: ConfigurationDto[]): ConfigurationItem[] {
  return dtos.map(mapConfigurationItem);
}

export function mapPublicConfiguration(dto: PublicConfigurationDto): PublicConfiguration {
  const loginField =
    dto.loginField === 'USERNAME' || dto.loginField === 'BOTH' ? dto.loginField : 'EMAIL';

  return {
    corpName: dto.corpName || 'Mi Empresa',
    logoUrl: dto.logoUrl ?? null,
    systemName: dto.systemName || 'ERP Corporativo',
    systemDescription: dto.systemDescription || 'Plataforma de Gestión y Seguridad',
    supportEmail: dto.supportEmail || 'soporte@empresa.com',
    primaryColor: dto.primaryColor || '#029686',
    secondaryColor: dto.secondaryColor || '#26A69A',
    loginField,
    allowExternalAuth: Boolean(dto.allowExternalAuth),
    enableGoogleAuth: Boolean(dto.enableGoogleAuth),
    enableTwoFactor: Boolean(dto.enableTwoFactor),
    enableQrAuth: Boolean(dto.enableQrAuth),
    enableEmailOtp: Boolean(dto.enableEmailOtp),
    sessionInactivityMinutes: Number(dto.sessionInactivityMinutes ?? dto.params?.['security.session_inactivity_minutes'] ?? 15),
    passwordMinLength: Number(dto.passwordMinLength ?? dto.params?.['security.password_min_length'] ?? 8),
    passwordRequireComplexity: dto.passwordRequireComplexity ?? (dto.params?.['security.password_require_complexity'] !== 'false'),
    params: { ...(dto.params || {}) },
  };
}
