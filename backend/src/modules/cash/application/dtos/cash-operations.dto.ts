import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { CashOperationType, CashTransactionStatus } from '../../domain/enums/cash.enums';

const emptyToUndefined = ({ value }: { value: unknown }): unknown =>
  value === '' || value === null ? undefined : value;

export class CashTransactionQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID('all')
  cashRegisterId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID('all')
  branchId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsDateString()
  dateFrom?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsDateString()
  dateTo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsIn(['INCOME', 'INCOME_INVOICE', 'EXPENSE', 'TRANSFER_OUT', 'TRANSFER_IN', 'FX_EXCHANGE', 'ORDER_SETTLEMENT'])
  operationType?: CashOperationType;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsIn(['POSTED', 'REVERSED'])
  status?: CashTransactionStatus;
}

export class CreateCashIncomeExpenseDto {
  @ApiProperty({ description: 'Caja abierta donde se realiza la operación' })
  @IsUUID('all')
  cashRegisterId: string;

  @ApiProperty({ description: 'Tipo de movimiento / concepto configurado en Parámetros' })
  @IsUUID('all')
  movementTypeId: string;

  @ApiProperty({ example: 'BOB' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  currencyCode: string;

  @ApiProperty({ example: 500 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount: number;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  itfAmount?: number;

  @ApiPropertyOptional({ example: 6.96, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0.000001)
  exchangeRate?: number;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  requiresInvoice?: boolean;

  @ApiProperty({ example: 'Juan Pérez' })
  @IsString()
  @IsNotEmpty({ message: 'Debe indicar la persona que entrega o recibe' })
  @MaxLength(200)
  counterpartyName: string;

  @ApiPropertyOptional({ example: '6202723SC' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  counterpartyDoc?: string;

  @ApiPropertyOptional({ example: '1020304050' })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  counterpartyNit?: string;

  @ApiPropertyOptional({ example: 'DOC-001' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  referenceDoc?: string;

  @ApiProperty({ example: 'Ingreso por reposición de formularios' })
  @IsString()
  @IsNotEmpty({ message: 'La glosa es obligatoria' })
  gloss: string;
}

export class CreateFxAuthorizationDto {
  @ApiProperty({ example: 'María López' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  clientName: string;

  @ApiPropertyOptional({ example: '4587962SC' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  clientDoc?: string;

  @ApiProperty({ example: 'USD' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  receivedCurrency: string;

  @ApiProperty({ example: 1000 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  receivedAmount: number;

  @ApiProperty({ example: 'BOB' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  deliveredCurrency: string;

  @ApiProperty({ example: 6.92 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0.000001)
  preferredRate: number;

  @ApiProperty({ example: 6.96 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0.000001)
  officialRate: number;

  @ApiPropertyOptional({ example: 'Cliente preferencial' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  concept?: string;
}

export class CreateFxExchangeDto {
  @ApiProperty()
  @IsUUID('all')
  cashRegisterId: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID('all')
  fxAuthorizationId?: string;

  @ApiProperty({ example: 'USD' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  receivedCurrency: string;

  @ApiProperty({ example: 100 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  receivedAmount: number;

  @ApiProperty({ example: 'BOB' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  deliveredCurrency: string;

  @ApiProperty({ example: 6.96 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0.000001)
  exchangeRate: number;

  @ApiPropertyOptional({ example: 6.96 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0.000001)
  officialRate?: number;

  @ApiProperty({ example: 'Carlos Mendoza' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  counterpartyName: string;

  @ApiPropertyOptional({ example: '6202723SC' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  counterpartyDoc?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(30)
  counterpartyNit?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  referenceDoc?: string;

  @ApiProperty({ example: 'Compra de $us 100 en efectivo' })
  @IsString()
  @IsNotEmpty()
  gloss: string;
}

export class CreateCashTransferDto {
  @ApiProperty({ description: 'Caja o Bóveda origen' })
  @IsUUID('all')
  fromRegisterId: string;

  @ApiProperty({ description: 'Caja o Bóveda destino (misma agencia)' })
  @IsUUID('all')
  toRegisterId: string;

  @ApiProperty({ example: 'BOB' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  currencyCode: string;

  @ApiProperty({ example: 15000 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount: number;

  @ApiPropertyOptional({ example: 6.96, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0.000001)
  exchangeRate?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  referenceDoc?: string;

  @ApiProperty({ example: 'Dotación de efectivo desde bóveda a ventanilla 1' })
  @IsString()
  @IsNotEmpty()
  gloss: string;
}

export class RejectCashTransferDto {
  @ApiProperty({ example: 'Importe no coincide con el efectivo físico recibido' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  reason: string;
}

export class ReverseCashTransactionDto {
  @ApiProperty({ example: 'Error en digitación de monto' })
  @IsString()
  @IsNotEmpty({ message: 'Debe indicar el motivo de reversión' })
  @MaxLength(500)
  reason: string;
}
