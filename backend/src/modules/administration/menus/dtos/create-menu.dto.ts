import {
  IsNotEmpty,
  IsString,
  MaxLength,
  IsOptional,
  IsInt,
  IsUUID,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMenuDto {
  @ApiProperty({ description: 'Etiqueta del menú', example: 'Dashboard' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  label: string;

  @ApiPropertyOptional({
    description: 'Nombre del icono',
    example: 'dashboard',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  icon?: string;

  @ApiPropertyOptional({
    description: 'Ruta de navegación',
    example: '/dashboard',
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  route?: string;

  @ApiPropertyOptional({ description: 'Orden de visualización', default: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  order?: number;

  @ApiPropertyOptional({ description: 'ID del menú padre' })
  @IsUUID('all')
  @IsOptional()
  parentId?: string;
}
