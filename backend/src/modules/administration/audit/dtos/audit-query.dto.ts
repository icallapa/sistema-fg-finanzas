import { IsOptional, IsString, IsEnum, IsUUID } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../../common/dtos/pagination.dto';
import { AuditAction } from '../entities/audit-log.entity';

export class AuditQueryDto extends PaginationDto {
  @ApiPropertyOptional({ description: 'ID del usuario', example: 'uuid' })
  @IsOptional()
  @IsUUID('all')
  userId?: string;

  @ApiPropertyOptional({ description: 'Acción realizada', enum: AuditAction })
  @IsOptional()
  @IsEnum(AuditAction)
  action?: AuditAction;

  @ApiPropertyOptional({
    description: 'Fecha de inicio',
    example: '2023-01-01',
  })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'Fecha de fin', example: '2023-12-31' })
  @IsOptional()
  @IsString()
  endDate?: string;
}
