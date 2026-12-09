import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SessionResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiPropertyOptional()
  ipAddress: string | null;

  @ApiPropertyOptional()
  userAgent: string | null;

  @ApiProperty()
  expiresAt: Date;

  @ApiProperty()
  isRevoked: boolean;

  @ApiPropertyOptional()
  revokedAt: Date | null;

  @ApiProperty()
  createdAt: Date;

  @ApiPropertyOptional({ description: 'Indica si es la sesión actual del usuario' })
  isCurrent?: boolean;
}
