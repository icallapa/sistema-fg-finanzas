import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength, MaxLength, Matches } from 'class-validator';
import { Match } from '../../../../common/decorators/match.decorator';

export class ForceChangePasswordDto {
  @ApiProperty({ description: 'Nueva contraseña', minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(128, { message: 'La contraseña no puede exceder 128 caracteres' })
  @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message: 'La contraseña es demasiado débil. Debe contener al menos una mayúscula, una minúscula y un número o carácter especial.',
  })
  newPassword: string;

  @ApiProperty({ description: 'Confirmación de contraseña' })
  @IsString()
  @Match('newPassword', { message: 'Las contraseñas no coinciden' })
  confirmPassword: string;
}
