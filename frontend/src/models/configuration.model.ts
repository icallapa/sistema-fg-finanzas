import type { BaseEntity } from './base.model';

export type ConfigurationValueType =
  | 'STRING'
  | 'NUMBER'
  | 'BOOLEAN'
  | 'COLOR'
  | 'IMAGE'
  | 'EMAIL'
  | 'JSON'
  | 'SELECT';

export type LoginFieldMode = 'EMAIL' | 'USERNAME' | 'BOTH';

export interface ConfigurationSelectOption {
  label: string;
  value: string;
}

export type ConfigurationCategory = 'GENERAL' | 'APPEARANCE' | 'SECURITY' | 'MAIL';

export interface ConfigurationMetadata {
  exclusiveGroup?: string;
  maxLength?: number;
  maxSizeMb?: number;
  placeholder?: string;
  icon?: string;
  color?: string;
  isSecret?: boolean;
  options?: ConfigurationSelectOption[];
}

export interface ConfigurationDto extends BaseEntity {
  key: string;
  value: string | null;
  valueType: ConfigurationValueType;
  category: ConfigurationCategory;
  label: string;
  description: string | null;
  isPublic: boolean;
  isEditable: boolean;
  displayOrder: number;
  metadata: ConfigurationMetadata | null;
}

export interface ConfigurationItem {
  id: string;
  key: string;
  value: string | null;
  valueType: ConfigurationValueType;
  category: ConfigurationCategory;
  label: string;
  description: string;
  isPublic: boolean;
  isEditable: boolean;
  isCoreKey: boolean;
  displayOrder: number;
  metadata: ConfigurationMetadata | null;
  updatedAt: string;
}

export interface PublicConfigurationDto {
  corpName: string;
  logoUrl: string | null;
  systemName: string;
  systemDescription: string;
  supportEmail: string;
  primaryColor: string;
  secondaryColor: string;
  loginField: LoginFieldMode;
  allowExternalAuth: boolean;
  enableGoogleAuth: boolean;
  enableTwoFactor: boolean;
  enableQrAuth: boolean;
  enableEmailOtp: boolean;
  sessionInactivityMinutes?: number;
  passwordMinLength?: number;
  passwordRequireComplexity?: boolean;
  params: Record<string, string | null>;
}

export interface PublicConfiguration {
  corpName: string;
  logoUrl: string | null;
  systemName: string;
  systemDescription: string;
  supportEmail: string;
  primaryColor: string;
  secondaryColor: string;
  loginField: LoginFieldMode;
  allowExternalAuth: boolean;
  enableGoogleAuth: boolean;
  enableTwoFactor: boolean;
  enableQrAuth: boolean;
  enableEmailOtp: boolean;
  sessionInactivityMinutes: number;
  passwordMinLength: number;
  passwordRequireComplexity: boolean;
  params: Record<string, string | null>;
}

export interface CreateConfigurationPayload {
  key: string;
  value?: string | null;
  valueType: ConfigurationValueType;
  category: ConfigurationCategory;
  label: string;
  description?: string | null;
  isPublic?: boolean;
  isEditable?: boolean;
  displayOrder?: number;
  metadata?: ConfigurationMetadata | null;
}

export type UpdateConfigurationPayload = Partial<Omit<CreateConfigurationPayload, 'key'>>;

export interface BulkConfigurationItemPayload {
  key: string;
  value: string | null;
}

export interface BulkUpdateConfigurationPayload {
  items: BulkConfigurationItemPayload[];
}
