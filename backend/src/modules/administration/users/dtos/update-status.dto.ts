import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateStatusDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  isActive: boolean;

  @ApiPropertyOptional({
    example: 'Baja temporal por vacaciones',
    description: 'Motivo del cambio de estado para auditoría',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
