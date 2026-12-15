import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UnlockUserDto {
  @ApiPropertyOptional({
    example: 'Identidad verificada presencialmente',
    description: 'Motivo del desbloqueo administrativo',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
