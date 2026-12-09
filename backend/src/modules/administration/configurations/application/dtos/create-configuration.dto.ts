import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ConfigurationCategory,
  ConfigurationMetadata,
  ConfigurationValueType,
} from '../../domain/enums/configuration.enums';

export class CreateConfigurationDto {
  @ApiProperty({
    example: 'corp.website',
    description: 'Clave técnica única en formato modulo.nombre_snake_case',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Matches(/^[a-z0-9_]+(\.[a-z0-9_]+)*$/, {
    message: 'La clave debe usar minúsculas, números, guiones bajos y puntos (ej. corp.website)',
  })
  key: string;

  @ApiPropertyOptional({ example: 'https://empresa.com', nullable: true })
  @IsString()
  @IsOptional()
  value?: string | null;

  @ApiProperty({ enum: ConfigurationValueType, example: ConfigurationValueType.STRING })
  @IsEnum(ConfigurationValueType)
  valueType: ConfigurationValueType;

  @ApiProperty({ enum: ConfigurationCategory, example: ConfigurationCategory.GENERAL })
  @IsEnum(ConfigurationCategory)
  category: ConfigurationCategory;

  @ApiProperty({ example: 'Sitio Web Corporativo' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  label: string;

  @ApiPropertyOptional({ example: 'URL pública institucional.', nullable: true })
  @IsString()
  @IsOptional()
  description?: string | null;

  @ApiPropertyOptional({ default: false })
  @IsBoolean()
  @IsOptional()
  isPublic?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsBoolean()
  @IsOptional()
  isEditable?: boolean;

  @ApiPropertyOptional({ default: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  displayOrder?: number;

  @ApiPropertyOptional({ nullable: true })
  @IsObject()
  @IsOptional()
  metadata?: ConfigurationMetadata | null;
}
