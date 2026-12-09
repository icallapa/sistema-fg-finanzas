import { IsNotEmpty, IsString, MinLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class EnableForcePasswordChangeDto {
  @ApiProperty({ example: 'TempPass123!' })
  @IsString()
  @IsNotEmpty({ message: 'La contraseña temporal es obligatoria' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message: 'La contraseña es demasiado débil. Debe contener al menos una mayúscula, una minúscula y un número o carácter especial.',
  })
  tempPassword: string;
}
