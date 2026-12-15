import { IsIn, IsOptional, IsUUID } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../../../common/dtos/pagination.dto';
import type {
  AuthorizationModule,
  AuthorizationStatus,
} from '../../domain/entities/authorization-request.entity';

const emptyToUndefined = ({ value }: { value: unknown }): unknown =>
  value === '' || value === null ? undefined : value;

export class AuthorizationQueryDto extends PaginationDto {
  @ApiPropertyOptional({ enum: ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'EXPIRED'] })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsIn(['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'EXPIRED'])
  status?: AuthorizationStatus;

  @ApiPropertyOptional({
    enum: ['CONTABILIDAD', 'CAJA', 'CREDITOS', 'AHORROS', 'DPF', 'TESORERIA', 'ADMINISTRACION'],
  })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsIn(['CONTABILIDAD', 'CAJA', 'CREDITOS', 'AHORROS', 'DPF', 'TESORERIA', 'ADMINISTRACION'])
  module?: AuthorizationModule;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID('all')
  branchId?: string;
}
