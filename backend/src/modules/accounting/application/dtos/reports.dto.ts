import { IsDateString, IsIn, IsInt, IsOptional, IsString, IsUUID, Max, Min } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

const emptyToUndefined = ({ value }: { value: unknown }): unknown =>
  value === '' || value === null ? undefined : value;

export class AccountingReportQueryDto {
  @ApiPropertyOptional({ example: '2026-01-01' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsDateString()
  dateFrom?: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsDateString()
  dateTo?: string;

  @ApiPropertyOptional({ enum: ['BOB', 'USD'], default: 'BOB' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsIn(['BOB', 'USD'])
  currency?: 'BOB' | 'USD';

  @ApiPropertyOptional({ description: 'Filtrar por agencia específica (vacío = Consolidado)' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID('all')
  branchId?: string;

  @ApiPropertyOptional({ description: 'Filtrar por tipo de comprobante' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID('all')
  voucherTypeId?: string;

  @ApiPropertyOptional({ description: 'Cuenta contable específica (Libro Mayor)' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID('all')
  accountId?: string;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  accountCodeFrom?: string;

  @ApiPropertyOptional({ example: '9' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  accountCodeTo?: string;

  @ApiPropertyOptional({ example: 5, description: 'Nivel máximo de cuenta (1 a 5)' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  maxLevel?: number;
}
