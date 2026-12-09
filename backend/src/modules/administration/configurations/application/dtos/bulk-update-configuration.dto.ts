import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class BulkConfigurationItemDto {
  @ApiProperty({ example: 'corp.name' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  key: string;

  @ApiPropertyOptional({ example: 'Finanza Group S.R.L.', nullable: true })
  @IsString()
  @IsOptional()
  value?: string | null;
}

export class BulkUpdateConfigurationDto {
  @ApiProperty({ type: [BulkConfigurationItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => BulkConfigurationItemDto)
  items: BulkConfigurationItemDto[];
}
