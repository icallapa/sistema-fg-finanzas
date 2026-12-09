import { IsEmail, IsString, IsNotEmpty, MinLength, IsOptional, MaxLength, Matches, registerDecorator, ValidationOptions, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/** 2 MB en bytes (base64 ~33% overhead ya incluido en el string) */
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

function IsAvatarSize(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isAvatarSize',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          if (!value || typeof value !== 'string') return true; // opcional
          // Si es base64 data-URI, verificar el tamaño decodificado
          if (value.startsWith('data:image')) {
            const base64Data = value.split(',')[1];
            if (!base64Data) return false;
            const bytes = Buffer.byteLength(base64Data, 'base64');
            return bytes <= MAX_AVATAR_BYTES;
          }
          return true; // URLs normales las permitimos siempre
        },
        defaultMessage() {
          return 'La imagen no puede superar los 2 MB';
        },
      },
    });
  };
}

export class CreateUserDto {
  @ApiProperty({ example: 'jperez', description: 'Nombre de usuario único para inicio de sesión' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre de usuario es obligatorio' })
  @MinLength(3, { message: 'El nombre de usuario debe tener al menos 3 caracteres' })
  @MaxLength(50, { message: 'El nombre de usuario no puede exceder 50 caracteres' })
  @Matches(/^[a-zA-Z0-9._-]+$/, {
    message: 'El nombre de usuario solo puede contener letras, números, puntos, guiones y guiones bajos',
  })
  username: string;

  @ApiProperty({ example: 'admin@example.com' })
  @IsEmail({}, { message: 'Formato de correo inválido' })
  @IsNotEmpty({ message: 'El correo es obligatorio' })
  email: string;

  @ApiProperty({ example: 'StrongP@ss123' })
  @IsString()
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(128, { message: 'La contraseña no puede exceder 128 caracteres' })
  @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message: 'La contraseña es demasiado débil. Debe contener al menos una mayúscula, una minúscula y un número o carácter especial.',
  })
  password: string;

  @ApiProperty({ example: 'Admin' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  firstName: string;

  @ApiProperty({ example: 'System' })
  @IsString()
  @IsNotEmpty({ message: 'El apellido es obligatorio' })
  lastName: string;

  @ApiProperty({ example: '019e6a53-ea3e-7dd3-8f76-2502b37510cf', required: false })
  @IsOptional()
  @IsUUID('all')
  roleId?: string;

  @ApiProperty({ required: false, description: 'Foto en base64 (data:image/...) o URL. Máx. 2 MB.' })
  @IsOptional()
  @IsString()
  @IsAvatarSize()
  avatarUrl?: string;
}
