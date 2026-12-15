import { IsIn, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class DecideAuthorizationDto {
  @ApiProperty({ enum: ['APPROVED', 'REJECTED'], example: 'APPROVED' })
  @IsIn(['APPROVED', 'REJECTED'])
  decision: 'APPROVED' | 'REJECTED';

  @ApiProperty({
    description: 'Contraseña actual del supervisor para confirmar la autorización (Control Dual)',
    example: 'SupervisorPass123!',
  })
  @IsString()
  @IsNotEmpty({ message: 'Debe confirmar su contraseña de supervisor' })
  supervisorPassword: string;

  @ApiPropertyOptional({
    description: 'Motivo en caso de rechazo (o comentario de aprobación)',
    example: 'Documentación de respaldo incompleta',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  rejectionReason?: string;
}
