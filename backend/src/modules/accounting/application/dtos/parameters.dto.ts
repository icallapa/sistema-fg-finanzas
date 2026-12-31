import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import type { AccountType, NumberingMode } from '../../domain/enums/accounting.enums';

export class CreateVoucherTypeDto {
  @ApiProperty({ example: 'REC' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  code: string;

  @ApiProperty({ example: 'Comprobante de Recaudación' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({ enum: ['MONTHLY', 'ANNUAL'], default: 'MONTHLY' })
  @IsOptional()
  @IsIn(['MONTHLY', 'ANNUAL'])
  numberingMode?: NumberingMode;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateVoucherTypeDto extends PartialType(CreateVoucherTypeDto) {}

export class CreateAnalysisTypeDto {
  @ApiProperty({ example: 'CC' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  code: string;

  @ApiProperty({ example: 'Centros de Costo' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string | null;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateAnalysisTypeDto extends PartialType(CreateAnalysisTypeDto) {}

export class CreateAnalysisConceptDto {
  @ApiProperty()
  @IsUUID('all')
  analysisTypeId: string;

  @ApiProperty({ example: 'CC-01' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  code: string;

  @ApiProperty({ example: 'Gerencia General' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateAnalysisConceptDto extends PartialType(CreateAnalysisConceptDto) {}

export class AccountStructureLevelItemDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  level: number;

  @ApiProperty({ example: 'Grupo' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre del nivel es obligatorio' })
  @MaxLength(100)
  name: string;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  segmentDigits: number;

  @ApiProperty({ enum: ['TITLE', 'MOVEMENT'], example: 'TITLE' })
  @IsIn(['TITLE', 'MOVEMENT'])
  defaultType: AccountType;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  exampleCode?: string | null;

  @ApiPropertyOptional({ example: 'ACTIVO' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  exampleName?: string | null;
}

export class UpdateAccountStructureDto {
  @ApiProperty({ type: [AccountStructureLevelItemDto] })
  @IsArray()
  @ArrayMinSize(2, { message: 'La estructura debe tener al menos 2 niveles' })
  @ValidateNested({ each: true })
  @Type(() => AccountStructureLevelItemDto)
  levels: AccountStructureLevelItemDto[];
}
