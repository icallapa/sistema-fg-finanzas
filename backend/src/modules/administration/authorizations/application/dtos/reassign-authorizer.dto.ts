import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReassignAuthorizerDto {
  @ApiProperty({ description: 'ID del nuevo usuario supervisor autorizador' })
  @IsUUID('all')
  assignedAuthorizerId: string;

  @ApiPropertyOptional({ example: 'Supervisor titular en comisión de servicio' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
