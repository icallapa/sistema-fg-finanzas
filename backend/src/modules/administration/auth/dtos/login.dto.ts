import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    description: 'Identificador de acceso (correo electrónico o username según la configuración)',
    example: 'admin',
  })
  @Transform(({ value, obj }: { value?: string; obj?: Record<string, unknown> }) => {
    const raw = value ?? obj?.email ?? obj?.username ?? '';
    return typeof raw === 'string' ? raw.trim() : '';
  })
  @IsString()
  @IsNotEmpty({ message: 'El identificador de acceso es obligatorio' })
  identifier: string;

  @ApiPropertyOptional({
    description: 'Alias compatible de correo electrónico',
    example: 'admin@example.com',
  })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiProperty({
    description: 'Contraseña del usuario',
    example: 'StrongP@ss1',
  })
  @IsString()
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  password: string;
}
