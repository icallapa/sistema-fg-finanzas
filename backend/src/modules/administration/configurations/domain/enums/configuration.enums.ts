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
  MAIL = 'MAIL',
}

export type LoginFieldMode = 'EMAIL' | 'USERNAME' | 'BOTH';
export type SmtpSecurityMode = 'tls' | 'ssl' | 'none';
export type SingleSessionPolicy = 'ALLOW_MULTIPLE' | 'REVOKE_PREVIOUS' | 'BLOCK_NEW';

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
  isSecret?: boolean;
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
  // Reglas de Seguridad (100 - 106 + IP)
  enforceIpRestriction: boolean;
  passwordExpirationDays: number;
  passwordMinLength: number;
  passwordRequireComplexity: boolean;
  passwordDiffFromUsername: boolean;
  passwordHistoryCount: number;
  sessionInactivityMinutes: number;
  maxFailedLoginAttempts: number;
  // Sesión única y horarios de acceso
  singleSessionPolicy: SingleSessionPolicy;
  enforceAccessSchedule: boolean;
  accessScheduleStart: string;
  accessScheduleEnd: string;
  accessScheduleDays: number[];
  // Parámetros SMTP
  smtpHost: string;
  smtpPort: number;
  smtpSecurity: SmtpSecurityMode;
  smtpUser: string;
  smtpPassword: string;
  mailFromEmail: string;
}
