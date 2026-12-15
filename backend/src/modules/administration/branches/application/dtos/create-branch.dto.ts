import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBranchDto {
  @ApiProperty({ example: '002', description: 'Código único de la agencia/sucursal' })
  @IsString()
  @IsNotEmpty({ message: 'El código de agencia es obligatorio' })
  @MaxLength(20)
  code: string;

  @ApiProperty({ example: 'Agencia Norte' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre de la agencia es obligatorio' })
  @MaxLength(150)
  name: string;

  @ApiPropertyOptional({ example: 'Santa Cruz' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string | null;

  @ApiPropertyOptional({ example: 'Av. Banzer Km 4' })
  @IsOptional()
  @IsString()
  address?: string | null;

  @ApiPropertyOptional({ example: '3-3456789' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string | null;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isHeadquarters?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
