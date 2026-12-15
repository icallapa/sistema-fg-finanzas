import { Expose } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { LoginFieldMode } from '../../domain/enums/configuration.enums';

export class PublicConfigurationResponseDto {
  @Expose()
  @ApiProperty({ example: 'Finanza Group S.R.L.' })
  corpName: string;

  @Expose()
  @ApiPropertyOptional({ nullable: true })
  logoUrl: string | null;

  @Expose()
  @ApiProperty({ example: 'ERP Corporativo' })
  systemName: string;

  @Expose()
  @ApiProperty({ example: 'Plataforma de Gestión y Seguridad' })
  systemDescription: string;

  @Expose()
  @ApiProperty({ example: 'soporte@empresa.com' })
  supportEmail: string;

  @Expose()
  @ApiProperty({ example: '#1976D2' })
  primaryColor: string;

  @Expose()
  @ApiProperty({ example: '#26A69A' })
  secondaryColor: string;

  @Expose()
  @ApiProperty({ enum: ['EMAIL', 'USERNAME', 'BOTH'], example: 'EMAIL' })
  loginField: LoginFieldMode;

  @Expose()
  @ApiProperty({ example: false })
  allowExternalAuth: boolean;

  @Expose()
  @ApiProperty({ example: false })
  enableGoogleAuth: boolean;

  @Expose()
  @ApiProperty({ example: false })
  enableTwoFactor: boolean;

  @Expose()
  @ApiProperty({ example: false })
  enableQrAuth: boolean;

  @Expose()
  @ApiProperty({ example: false })
  enableEmailOtp: boolean;

  @Expose()
  @ApiPropertyOptional({ example: 15 })
  sessionInactivityMinutes?: number;

  @Expose()
  @ApiPropertyOptional({ example: 8 })
  passwordMinLength?: number;

  @Expose()
  @ApiPropertyOptional({ example: true })
  passwordRequireComplexity?: boolean;

  @Expose()
  @ApiProperty({
    description: 'Mapa clave-valor de todos los parámetros públicos activos',
    example: { 'corp.name': 'Finanza Group S.R.L.', 'ui.primary_color': '#1976D2' },
  })
  params: Record<string, string | null>;
}
