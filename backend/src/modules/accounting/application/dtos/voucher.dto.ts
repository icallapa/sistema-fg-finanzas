import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { PaginationDto } from '../../../../common/dtos/pagination.dto';
import type { VoucherStatus } from '../../domain/entities/accounting-voucher.entity';

const emptyToUndefined = ({ value }: { value: unknown }): unknown =>
  value === '' || value === null ? undefined : value;

export class CreateVoucherLineDto {
  @ApiProperty()
  @IsUUID('all')
  accountId: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (value === '' ? null : value))
  @IsUUID('all')
  analysisConceptId?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gloss?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  reference?: string | null;

  @ApiProperty({ example: 1000 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  debitBob: number;

  @ApiProperty({ example: 0 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  creditBob: number;

  @ApiPropertyOptional({ example: 143.68 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  debitUsd?: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  creditUsd?: number;
}

export class CreateVoucherDto {
  @ApiProperty()
  @IsUUID('all')
  voucherTypeId: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (value === '' ? null : value))
  @IsUUID('all')
  branchId?: string | null;

  @ApiProperty({ example: '2026-12-14' })
  @IsDateString()
  accountingDate: string;

  @ApiPropertyOptional({ example: 'BOB', default: 'BOB' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  currencyCode?: string;

  @ApiProperty({ example: 6.96 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0.000001)
  exchangeRate: number;

  @ApiPropertyOptional({ example: 'Juan Pérez' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  beneficiary?: string | null;

  @ApiPropertyOptional({ example: 'FACT-00123' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  referenceDocument?: string | null;

  @ApiProperty({ example: 'Registro de apertura de caja moneda nacional' })
  @IsString()
  @IsNotEmpty({ message: 'La glosa general es obligatoria' })
  gloss: string;

  @ApiPropertyOptional({ default: false, description: 'Si es true, intenta contabilizar inmediatamente' })
  @IsOptional()
  @IsBoolean()
  postImmediately?: boolean;

  @ApiProperty({ type: [CreateVoucherLineDto] })
  @IsArray()
  @ArrayMinSize(2, { message: 'Un comprobante debe tener al menos 2 líneas (partida doble)' })
  @ValidateNested({ each: true })
  @Type(() => CreateVoucherLineDto)
  lines: CreateVoucherLineDto[];
}

export class UpdateVoucherDto extends PartialType(CreateVoucherDto) {}

export class VoucherQueryDto extends PaginationDto {
  @ApiPropertyOptional({ enum: ['DRAFT', 'PENDING_APPROVAL', 'POSTED', 'VOIDED'] })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsIn(['DRAFT', 'PENDING_APPROVAL', 'POSTED', 'VOIDED'])
  status?: VoucherStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID('all')
  voucherTypeId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID('all')
  branchId?: string;

  @ApiPropertyOptional({ example: '2026-12-01' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsDateString()
  dateFrom?: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsDateString()
  dateTo?: string;
}

export class VoidVoucherDto {
  @ApiProperty({ example: 'Error en imputación de cuenta contable' })
  @IsString()
  @IsNotEmpty({ message: 'Debe indicar el motivo de anulación/reversión' })
  @MaxLength(500)
  reason: string;
}

export class OperationTemplateLineDto {
  @ApiProperty({ example: 'DEBIT', enum: ['DEBIT', 'CREDIT'] })
  @IsIn(['DEBIT', 'CREDIT'])
  side: 'DEBIT' | 'CREDIT';

  @ApiProperty()
  @IsUUID('all')
  accountId: string;

  @ApiPropertyOptional({ example: 'TOTAL' })
  @IsOptional()
  @IsIn(['TOTAL', 'CAPITAL', 'INTERES', 'MORA', 'COMISION', 'SEGURO', 'IMPUESTO', 'OTRO'])
  amountConcept?: string;

  @ApiPropertyOptional({ example: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100)
  percentage?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('all')
  analysisConceptId?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  lineGloss?: string | null;
}

export class CreateOperationTemplateDto {
  @ApiProperty({ example: 'CAJA_DEPOSITO_MN' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  code: string;

  @ApiProperty({ example: 'Depósito en Efectivo Moneda Nacional' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @ApiProperty({ example: 'CAJA' })
  @IsIn(['CAJA', 'CREDITOS', 'AHORROS', 'DPF', 'TESORERIA', 'CONTABILIDAD'])
  sourceModule: string;

  @ApiPropertyOptional({ example: 'BOB', enum: ['BOB', 'USD'] })
  @IsOptional()
  @IsIn(['BOB', 'USD'])
  currencyCode?: string;

  @ApiProperty()
  @IsUUID('all')
  voucherTypeId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('all')
  debitAccountId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('all')
  creditAccountId?: string;

  @ApiPropertyOptional({ type: [OperationTemplateLineDto] })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(2)
  @ValidateNested({ each: true })
  @Type(() => OperationTemplateLineDto)
  lines?: OperationTemplateLineDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  defaultGloss?: string | null;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateOperationTemplateDto extends PartialType(CreateOperationTemplateDto) {}

export class ExecuteOperationTemplateDto {
  @ApiProperty({ example: '2026-12-31' })
  @IsDateString()
  accountingDate: string;

  @ApiProperty({ example: 11.86 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0.0001)
  exchangeRate: number;

  @ApiPropertyOptional({ example: 1000 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount?: number;

  @ApiPropertyOptional({ example: { CAPITAL: 800, INTERES: 200 } })
  @IsOptional()
  @IsObject()
  amounts?: Record<string, number>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('all')
  branchId?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  beneficiary?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  referenceDocument?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gloss?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('all')
  analysisConceptId?: string | null;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  postImmediately?: boolean;
}
