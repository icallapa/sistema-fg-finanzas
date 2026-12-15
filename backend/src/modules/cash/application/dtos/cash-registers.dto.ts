import {
  IsBoolean,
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
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import type { CashRegisterStatus, CashRegisterType } from '../../domain/enums/cash.enums';

const emptyToNull = ({ value }: { value: unknown }): unknown =>
  value === '' ? null : value;

export class CreateCashRegisterDto {
  @ApiProperty({ example: 'CAJ-001' })
  @IsString()
  @IsNotEmpty({ message: 'El código de caja es obligatorio' })
  @MaxLength(20)
  code: string;

  @ApiProperty({ example: 'Ventanilla 1 - Oficina Central' })
  @IsString()
  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  @MaxLength(150)
  name: string;

  @ApiProperty({ enum: ['TELLER', 'VAULT'], default: 'TELLER' })
  @IsIn(['TELLER', 'VAULT'])
  registerType: CashRegisterType;

  @ApiProperty({ description: 'Agencia a la que pertenece la caja' })
  @IsUUID('all')
  branchId: string;

  @ApiPropertyOptional({ nullable: true, description: 'Cajero asignado' })
  @IsOptional()
  @Transform(emptyToNull)
  @IsUUID('all')
  assignedUserId?: string | null;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  minLimitBob?: number;

  @ApiPropertyOptional({ example: 100000, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  maxLimitBob?: number;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  minLimitUsd?: number;

  @ApiPropertyOptional({ example: 15000, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  maxLimitUsd?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateCashRegisterDto extends PartialType(CreateCashRegisterDto) {}

export class UpdateCashRegisterStatusDto {
  @ApiProperty({ enum: ['OPEN', 'CLOSED', 'SUSPENDED'] })
  @IsIn(['OPEN', 'CLOSED', 'SUSPENDED'])
  status: CashRegisterStatus;
}

export class CreateUserCurrencyLimitDto {
  @ApiProperty({ description: 'Usuario / Cajero' })
  @IsUUID('all')
  userId: string;

  @ApiProperty({ example: 'BOB' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  currencyCode: string;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  minAmount: number;

  @ApiProperty({ example: 50000 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  maxAmount: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateUserCurrencyLimitDto extends PartialType(CreateUserCurrencyLimitDto) {}
