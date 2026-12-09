import { IsEnum, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { ConfigurationCategory } from '../../domain/enums/configuration.enums';

export class ConfigurationQueryDto {
  @ApiPropertyOptional({ enum: ConfigurationCategory })
  @IsEnum(ConfigurationCategory)
  @IsOptional()
  category?: ConfigurationCategory;
}
