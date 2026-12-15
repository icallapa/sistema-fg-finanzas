import { IsEmail, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TestMailDto {
  @ApiProperty({
    example: 'admin@entidad.bo',
    description: 'Correo electrónico de destino para validar la configuración SMTP',
  })
  @IsEmail({}, { message: 'Debe proporcionar un correo electrónico válido' })
  @IsNotEmpty({ message: 'El correo de destino es obligatorio' })
  toEmail: string;
}
