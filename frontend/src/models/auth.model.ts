/**
 * Modelos de autenticación que reflejan los DTOs del backend.
 */
export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface AuthUser {
  id: string;
  username?: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: { id: string; name: string }[];
  permissions: string[];
  isTwoFactorEnabled?: boolean;
  passwordUpdatedAt?: string;
  forcePasswordChange?: boolean;
  avatarUrl?: string;
}

export interface AuthResponse {
  accessToken?: string;
  refreshToken?: string;
  user?: AuthUser;
  forcePasswordChange?: boolean;
  requires2FA?: boolean;
  tempToken?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}
