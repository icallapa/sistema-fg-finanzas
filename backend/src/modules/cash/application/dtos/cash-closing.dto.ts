import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const emptyToUndefined = ({ value }: { value: unknown }): unknown =>
  value === '' || value === null ? undefined : value;

export class CashCountDenominationItemDto {
  @ApiProperty()
  @IsUUID('all')
  denominationId: string;

  @ApiProperty({ example: 5 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  quantity: number;
}

export class SubmitCashCountDto {
  @ApiProperty({ example: '2026-12-14' })
  @IsDateString()
  countDate: string;

  @ApiProperty()
  @IsUUID('all')
  cashRegisterId: string;

  @ApiProperty({ example: 'BOB' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  currencyCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ type: [CashCountDenominationItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CashCountDenominationItemDto)
  denominations: CashCountDenominationItemDto[];
}

export class ExecuteDayClosureDto {
  @ApiProperty({ example: '2026-12-14' })
  @IsDateString()
  businessDate: string;

  @ApiProperty()
  @IsUUID('all')
  branchId: string;
}

export class ReopenDayClosureDto {
  @ApiProperty({ example: '2026-12-14' })
  @IsDateString()
  businessDate: string;

  @ApiProperty()
  @IsUUID('all')
  branchId: string;

  @ApiProperty({ example: 'Habilitación excepcional para regularizar depósito' })
  @IsString()
  @IsNotEmpty({ message: 'Debe indicar el motivo de habilitación/reapertura' })
  @MaxLength(500)
  reason: string;
}

export class ExecuteAccountingPostingDto {
  @ApiProperty({ example: '2026-12-14' })
  @IsDateString()
  dateFrom: string;

  @ApiProperty({ example: '2026-12-14' })
  @IsDateString()
  dateTo: string;

  @ApiProperty({ description: 'Tipo de comprobante en Contabilidad (ej. TR / IN / EG)' })
  @IsUUID('all')
  voucherTypeId: string;

  @ApiProperty({ example: 6.96 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0.000001)
  exchangeRate: number;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID('all')
  branchId?: string;

  @ApiPropertyOptional({ example: 'Posteo contable diario del módulo de Cajas' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  gloss?: string;
}
