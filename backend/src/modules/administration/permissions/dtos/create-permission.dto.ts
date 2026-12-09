import { IsNotEmpty, IsString, MaxLength, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePermissionDto {
  @ApiProperty({
    description: 'Nombre del permiso',
    example: 'users:create',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @ApiPropertyOptional({
    description: 'Descripción del permiso',
    example: 'Permite crear usuarios',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Nombre del recurso', example: 'users' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  resource: string;

  @ApiProperty({
    description: 'Acción sobre el recurso',
    example: 'create',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  action: string;
}
