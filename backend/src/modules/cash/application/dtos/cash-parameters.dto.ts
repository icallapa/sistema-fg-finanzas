import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import type { CashMovementCategory, DenominationType } from '../../domain/enums/cash.enums';

const emptyToNull = ({ value }: { value: unknown }): unknown =>
  value === '' ? null : value;

export const CASH_MOVEMENT_CATEGORIES: CashMovementCategory[] = [
  'INCOME',
  'EXPENSE',
  'TRANSFER',
  'FX',
  'INVOICE',
  'LOAN',
  'SAVINGS',
  'DPF',
  'SERVICE',
];

export class CreateCashMovementTypeDto {
  @ApiProperty({ enum: CASH_MOVEMENT_CATEGORIES })
  @IsIn(CASH_MOVEMENT_CATEGORIES)
  category: CashMovementCategory;

  @ApiProperty({ example: 'ING-001' })
  @IsString()
  @IsNotEmpty({ message: 'El código es obligatorio' })
  @MaxLength(20)
  code: string;

  @ApiProperty({ example: 'Sobrantes en Caja' })
  @IsString()
  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  @MaxLength(150)
  name: string;

  @ApiProperty({ description: 'Cuenta contable de movimiento asociada' })
  @IsUUID('all')
  accountId: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(emptyToNull)
  @IsUUID('all')
  analysisConceptId?: string | null;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  requiresInvoice?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  appliesItf?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateCashMovementTypeDto extends PartialType(CreateCashMovementTypeDto) {}

export class CreateCashCurrencyParamDto {
  @ApiProperty({ example: 'BOB' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  currencyCode: string;

  @ApiProperty({ description: 'Cuenta contable de Caja Billetes y Monedas' })
  @IsUUID('all')
  cashAccountId: string;

  @ApiProperty({ description: 'Cuenta contable de Diferencia de Cambio' })
  @IsUUID('all')
  fxDiffAccountId: string;

  @ApiPropertyOptional({ nullable: true, description: 'Cuenta contable de ITF' })
  @IsOptional()
  @Transform(emptyToNull)
  @IsUUID('all')
  itfAccountId?: string | null;

  @ApiPropertyOptional({ nullable: true, description: 'Cuenta contable de Faltantes en Caja' })
  @IsOptional()
  @Transform(emptyToNull)
  @IsUUID('all')
  shortageAccountId?: string | null;

  @ApiPropertyOptional({ nullable: true, description: 'Cuenta contable de Sobrantes en Caja' })
  @IsOptional()
  @Transform(emptyToNull)
  @IsUUID('all')
  overageAccountId?: string | null;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateCashCurrencyParamDto extends PartialType(CreateCashCurrencyParamDto) {}

export class CreateCurrencyDenominationDto {
  @ApiProperty({ example: 'BOB' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  currencyCode: string;

  @ApiProperty({ enum: ['BILL', 'COIN'] })
  @IsIn(['BILL', 'COIN'])
  denominationType: DenominationType;

  @ApiProperty({ example: 200 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  value: number;

  @ApiProperty({ example: 'Billete Bs 200' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  label: string;

  @ApiPropertyOptional({ example: 1, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateCurrencyDenominationDto extends PartialType(CreateCurrencyDenominationDto) {}
