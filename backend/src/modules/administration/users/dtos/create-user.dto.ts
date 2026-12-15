import { IsEmail, IsString, IsNotEmpty, MinLength, IsOptional, MaxLength, Matches, registerDecorator, ValidationOptions, IsUUID, IsIP, IsIn, IsNumber, Min, IsDateString } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { UserType } from '../entities/user.entity';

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

  @ApiPropertyOptional({
    example: '192.168.1.50',
    description: 'Dirección IP autorizada del equipo desde el cual se conectará el usuario (IPv4 o IPv6)',
    nullable: true,
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
  })
  @IsIP(undefined, { message: 'Debe ser una dirección IP válida (IPv4 o IPv6)' })
  allowedIp?: string | null;

  @ApiPropertyOptional({ example: 'USR01', description: 'Código alfanumérico interno del usuario' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' && value.trim() === '' ? null : typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString()
  @MaxLength(20)
  code?: string | null;

  @ApiPropertyOptional({ example: '1990-05-15' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (value === '' ? null : value))
  @IsDateString()
  birthDate?: string | null;

  @ApiPropertyOptional({ example: 'Av. San Martín #450' })
  @IsOptional()
  @IsString()
  address?: string | null;

  @ApiPropertyOptional({ example: '70012345' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string | null;

  @ApiPropertyOptional({ example: '104' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  internalPhone?: string | null;

  @ApiPropertyOptional({
    enum: ['ADMIN', 'SUPERVISOR', 'OPERATOR', 'CASHIER', 'AUDITOR'],
    example: 'OPERATOR',
  })
  @IsOptional()
  @IsIn(['ADMIN', 'SUPERVISOR', 'OPERATOR', 'CASHIER', 'AUDITOR'])
  userType?: UserType;

  @ApiPropertyOptional({ description: 'ID de la agencia principal del usuario' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (value === '' ? null : value))
  @IsUUID('all')
  branchId?: string | null;

  @ApiPropertyOptional({ example: 'CAJA-01', description: 'Número de caja asignado' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' && value.trim() === '' ? null : typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(20)
  cashRegisterNumber?: string | null;

  @ApiPropertyOptional({ example: 50000, description: 'Límite de depósitos' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  depositLimit?: number;

  @ApiPropertyOptional({ example: 25000, description: 'Límite de retiros' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  withdrawalLimit?: number;

  @ApiPropertyOptional({ example: 100000, description: 'Monto máximo de autorización como supervisor' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  maxApprovalAmount?: number;
}
