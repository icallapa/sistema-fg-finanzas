import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { PeriodStatus } from '../../domain/enums/accounting.enums';

export class CreateFiscalYearDto {
  @ApiProperty({ example: 2027 })
  @Type(() => Number)
  @IsInt()
  @Min(2000)
  @Max(2100)
  year: number;

  @ApiPropertyOptional({ example: 'Gestión 2027' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isCurrent?: boolean;
}

export class UpdatePeriodStatusDto {
  @ApiProperty({ enum: ['OPEN', 'CLOSED', 'REOPENED'] })
  @IsIn(['OPEN', 'CLOSED', 'REOPENED'])
  status: PeriodStatus;
}
