import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import type { RevaluationType } from '../../domain/entities/revaluation-range.entity';

const emptyToUndefined = ({ value }: { value: unknown }): unknown =>
  value === '' || value === null ? undefined : value;

export class CreateRevaluationRangeDto {
  @ApiProperty({ example: 'REV-USD-01' })
  @IsString()
  @IsNotEmpty({ message: 'El código del rango es obligatorio' })
  @MaxLength(20)
  code: string;

  @ApiProperty({ example: 'Disponibilidades y Cartera en Moneda Extranjera (USD)' })
  @IsString()
  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  @MaxLength(150)
  description: string;

  @ApiProperty({ example: '1110101' })
  @IsString()
  @IsNotEmpty({ message: 'El código de cuenta inicial es obligatorio' })
  @MaxLength(30)
  accountCodeFrom: string;

  @ApiProperty({ example: '1399999' })
  @IsString()
  @IsNotEmpty({ message: 'El código de cuenta final es obligatorio' })
  @MaxLength(30)
  accountCodeTo: string;

  @ApiProperty({ enum: ['USD', 'UFV', 'AITB'], default: 'USD' })
  @IsIn(['USD', 'UFV', 'AITB'])
  revaluationType: RevaluationType;

  @ApiProperty({ description: 'Cuenta de contrapartida (Diferencia de Cambio / AITB)' })
  @IsUUID('all')
  counterpartAccountId: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateRevaluationRangeDto extends PartialType(CreateRevaluationRangeDto) {}

export class RunRevaluationDto {
  @ApiProperty({ example: '2026-12-31' })
  @IsDateString()
  revaluationDate: string;

  @ApiProperty({ description: 'Tipo de comprobante para el asiento de revalúo (ej. TR / AJU)' })
  @IsUUID('all')
  voucherTypeId: string;

  @ApiProperty({ example: 6.96, description: 'Tipo de cambio o índice UFV objetivo' })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0.000001)
  newExchangeRate: number;

  @ApiPropertyOptional({ enum: ['USD', 'UFV', 'AITB'] })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsIn(['USD', 'UFV', 'AITB'])
  revaluationType?: RevaluationType;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID('all')
  branchId?: string;

  @ApiPropertyOptional({ example: 'Revalúo mensual por diferencia de cambio al cierre de mes' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  gloss?: string;
}

export class RunFiscalYearClosingDto {
  @ApiProperty({ description: 'ID de la gestión contable abierta a cerrar' })
  @IsUUID('all')
  fiscalYearId: string;

  @ApiProperty({ description: 'ID del tipo de comprobante de cierre (ej. CIE)' })
  @IsUUID('all')
  voucherTypeId: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsDateString()
  closingDate?: string;

  @ApiProperty({ example: 6.96 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0.000001)
  exchangeRate: number;

  @ApiPropertyOptional({ example: 10, default: 0, description: 'Porcentaje de reserva legal (0-100)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  legalReservePercent?: number;

  @ApiPropertyOptional({ description: 'Cuenta de Reserva Legal (obligatoria si legalReservePercent > 0)' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID('all')
  legalReserveAccountId?: string;

  @ApiProperty({ description: 'Cuenta patrimonial de Utilidad / Resultados Acumulados' })
  @IsUUID('all')
  profitAccountId: string;

  @ApiProperty({ description: 'Cuenta patrimonial de Pérdida de la Gestión' })
  @IsUUID('all')
  lossAccountId: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID('all')
  branchId?: string;

  @ApiPropertyOptional({ example: 'Asiento de cierre de gestión anual y traslado de resultados' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  gloss?: string;
}
