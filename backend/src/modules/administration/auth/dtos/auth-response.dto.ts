import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AuthResponseDto {
  @ApiPropertyOptional({ description: 'Token de acceso JWT' })
  accessToken?: string;

  @ApiPropertyOptional({ description: 'Token de refresco JWT' })
  refreshToken?: string;

  @ApiPropertyOptional({ description: 'Indica si se requiere autenticación de doble factor' })
  requires2FA?: boolean;

  @ApiPropertyOptional({ description: 'Token temporal para validación de 2FA' })
  tempToken?: string;

  @ApiPropertyOptional({
    description: 'Indica si el usuario debe cambiar su contraseña',
  })
  forcePasswordChange?: boolean;

  @ApiPropertyOptional({ description: 'Información del usuario' })
  user?: {
    id: string;
    username?: string;
    email: string;
    firstName: string;
    lastName: string;
    roles: { id: string; name: string }[];
    permissions: string[];
    avatarUrl?: string;
  };
}
