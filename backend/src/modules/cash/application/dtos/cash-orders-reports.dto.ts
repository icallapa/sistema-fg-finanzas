import {
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  CashOperationType,
  CashTransactionStatus,
  TellerOrderSourceModule,
  TellerOrderType,
} from '../../domain/enums/cash.enums';

const emptyToUndefined = ({ value }: { value: unknown }): unknown =>
  value === '' || value === null ? undefined : value;

export class CreateTellerOrderDto {
  @ApiProperty({ enum: ['CREDITOS', 'AHORROS', 'DPF', 'GIROS', 'SERVICIOS'] })
  @IsIn(['CREDITOS', 'AHORROS', 'DPF', 'GIROS', 'SERVICIOS'])
  sourceModule: TellerOrderSourceModule;

  @ApiProperty({ enum: ['CASH_IN', 'CASH_OUT'], description: 'CASH_IN = Cobro/Depósito, CASH_OUT = Desembolso/Pago' })
  @IsIn(['CASH_IN', 'CASH_OUT'])
  orderType: TellerOrderType;

  @ApiProperty()
  @IsUUID('all')
  branchId: string;

  @ApiProperty({ example: 'PREST-10027655' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  referenceCode: string;

  @ApiProperty({ example: 'Robert Oyola' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  clientName: string;

  @ApiPropertyOptional({ example: '6202723SC' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  clientDoc?: string;

  @ApiProperty({ example: 'BOB' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  currencyCode: string;

  @ApiProperty({ example: 1275.86 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount: number;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID('all')
  movementTypeId?: string;

  @ApiPropertyOptional({
    example: { capital: 902.19, interes: 360.87, seguro: 12.8 },
    description: 'Desglose opcional (capital, interés, seguros, comisiones)',
  })
  @IsOptional()
  @IsObject()
  breakdownJson?: Record<string, number>;

  @ApiProperty({ example: 'Cobro de cuota #4 préstamo 10027655' })
  @IsString()
  @IsNotEmpty()
  gloss: string;
}

export class SettleTellerOrderDto {
  @ApiProperty({ description: 'Caja abierta donde se cobra o paga la orden' })
  @IsUUID('all')
  cashRegisterId: string;

  @ApiPropertyOptional({ example: 6.96, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0.000001)
  exchangeRate?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(300)
  gloss?: string;
}

export class CancelTellerOrderDto {
  @ApiProperty({ example: 'Cliente desistió del desembolso en ventanilla' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  reason: string;
}

export class CashReportQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID('all')
  branchId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID('all')
  cashRegisterId?: string;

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
