export enum ConfigurationValueType {
  STRING = 'STRING',
  NUMBER = 'NUMBER',
  BOOLEAN = 'BOOLEAN',
  COLOR = 'COLOR',
  IMAGE = 'IMAGE',
  EMAIL = 'EMAIL',
  JSON = 'JSON',
  SELECT = 'SELECT',
}

export enum ConfigurationCategory {
  GENERAL = 'GENERAL',
  APPEARANCE = 'APPEARANCE',
  SECURITY = 'SECURITY',
}

export type LoginFieldMode = 'EMAIL' | 'USERNAME' | 'BOTH';

export interface ConfigurationSelectOption {
  label: string;
  value: string;
}

export interface ConfigurationMetadata {
  exclusiveGroup?: string;
  maxLength?: number;
  maxSizeMb?: number;
  placeholder?: string;
  icon?: string;
  color?: string;
  options?: ConfigurationSelectOption[];
}

export interface SystemSettingsSnapshot {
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
}
