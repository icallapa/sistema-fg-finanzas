import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { AuthorizationModule } from '../../domain/entities/authorization-request.entity';

export class CreateAuthorizationRequestDto {
  @ApiProperty({
    enum: ['CONTABILIDAD', 'CAJA', 'CREDITOS', 'AHORROS', 'DPF', 'TESORERIA', 'ADMINISTRACION'],
    example: 'CONTABILIDAD',
  })
  @IsIn(['CONTABILIDAD', 'CAJA', 'CREDITOS', 'AHORROS', 'DPF', 'TESORERIA', 'ADMINISTRACION'])
  module: AuthorizationModule;

  @ApiProperty({ example: 'ASIENTO_EXCEPCIONAL', description: 'Tipo de movimiento u operación' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  operationType: string;

  @ApiPropertyOptional({ example: 'CBTE-2026-00451' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  operationReference?: string;

  @ApiProperty({ example: 'Aprobación de asiento contable mayor a límite' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  title: string;

  @ApiPropertyOptional({ example: 'Regularización de provisión mensual agencia central' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'Cliente / Cuenta 101-0023' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  clientReference?: string;

  @ApiPropertyOptional({ example: 'BOB', default: 'BOB' })
  @IsOptional()
  @IsIn(['BOB', 'USD', 'UFV', 'EUR'])
  currency?: string;

  @ApiProperty({ example: 150000 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  amount: number;

  @ApiPropertyOptional({ example: 6.96 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 4 })
  @Min(0)
  exchangeRate?: number;

  @ApiPropertyOptional({ description: 'Agencia asociada a la operación' })
  @IsOptional()
  @IsUUID('all')
  branchId?: string;

  @ApiPropertyOptional({ description: 'Supervisor asignado (opcional)' })
  @IsOptional()
  @IsUUID('all')
  assignedAuthorizerId?: string;
}
