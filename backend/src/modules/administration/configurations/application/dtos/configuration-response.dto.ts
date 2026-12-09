import { Expose } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ConfigurationCategory,
  ConfigurationMetadata,
  ConfigurationValueType,
} from '../../domain/enums/configuration.enums';

export class ConfigurationResponseDto {
  @Expose()
  @ApiProperty({ example: '0195f1e4-3a90-7000-8000-000000000001' })
  id: string;

  @Expose()
  @ApiProperty({ example: 'corp.name' })
  key: string;

  @Expose()
  @ApiPropertyOptional({ example: 'Finanza Group S.R.L.', nullable: true })
  value: string | null;

  @Expose()
  @ApiProperty({ enum: ConfigurationValueType, example: ConfigurationValueType.STRING })
  valueType: ConfigurationValueType;

  @Expose()
  @ApiProperty({ enum: ConfigurationCategory, example: ConfigurationCategory.GENERAL })
  category: ConfigurationCategory;

  @Expose()
  @ApiProperty({ example: 'Razón Social / Nombre de la Empresa' })
  label: string;

  @Expose()
  @ApiPropertyOptional({ example: 'Nombre oficial de la organización.', nullable: true })
  description: string | null;

  @Expose()
  @ApiProperty({ example: true })
  isPublic: boolean;

  @Expose()
  @ApiProperty({ example: true })
  isEditable: boolean;

  @Expose()
  @ApiProperty({ example: 1 })
  displayOrder: number;

  @Expose()
  @ApiPropertyOptional({ nullable: true })
  metadata: ConfigurationMetadata | null;

  @Expose()
  @ApiProperty()
  createdAt: Date;

  @Expose()
  @ApiProperty()
  updatedAt: Date;

  @Expose()
  @ApiPropertyOptional({ nullable: true })
  createdBy: string | null;

  @Expose()
  @ApiPropertyOptional({ nullable: true })
  updatedBy: string | null;
}
