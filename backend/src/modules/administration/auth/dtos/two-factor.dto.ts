import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Length } from 'class-validator';

export class Setup2FADto {
  @ApiProperty({ description: 'Código de 6 dígitos generado por la app' })
  @IsNotEmpty()
  @IsString()
  @Length(6, 6)
  code: string;

  @ApiProperty({ description: 'Secreto temporal generado previamente' })
  @IsNotEmpty()
  @IsString()
  secret: string;
}

export class Authenticate2FADto {
  @ApiProperty({ description: 'Token temporal de autenticación obtenido en el login' })
  @IsNotEmpty()
  @IsString()
  tempToken: string;

  @ApiProperty({ description: 'Código de 6 dígitos (TOTP) o código de respaldo' })
  @IsNotEmpty()
  @IsString()
  code: string;
}

export class Resend2FADto {
  @ApiProperty({ description: 'Token temporal de autenticación obtenido en el login' })
  @IsNotEmpty()
  @IsString()
  tempToken: string;
}
