import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { HolidayScope } from '../../domain/entities/holiday.entity';

export class CreateHolidayDto {
  @ApiProperty({ example: '2026-09-24', description: 'Fecha del feriado (YYYY-MM-DD)' })
  @IsDateString({}, { message: 'Debe ingresar una fecha válida (YYYY-MM-DD)' })
  holidayDate: string;

  @ApiProperty({ example: 'Efeméride de Santa Cruz' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre del feriado es obligatorio' })
  @MaxLength(150)
  name: string;

  @ApiPropertyOptional({ example: 'Feriado departamental' })
  @IsOptional()
  @IsString()
  description?: string | null;

  @ApiPropertyOptional({ enum: ['NATIONAL', 'BRANCH'], default: 'NATIONAL' })
  @IsOptional()
  @IsIn(['NATIONAL', 'BRANCH'])
  scope?: HolidayScope;

  @ApiPropertyOptional({ description: 'Agencia específica si scope = BRANCH' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (value === '' ? null : value))
  @IsUUID('all')
  branchId?: string | null;

  @ApiPropertyOptional({ example: true, description: 'Se repite cada año en el mismo día/mes' })
  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
