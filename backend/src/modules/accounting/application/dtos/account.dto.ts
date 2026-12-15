import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import type { AccountGroup, AccountNature, AccountType } from '../../domain/enums/accounting.enums';

export class CreateAccountDto {
  @ApiProperty({
    example: '1110101',
    description: 'Código numérico según estructura 1-1-1-2-2 (1, 2, 3, 5 o 7 dígitos)',
  })
  @IsString()
  @IsNotEmpty({ message: 'El código de cuenta es obligatorio' })
  @Matches(/^\d+$/, { message: 'El código de cuenta solo puede contener dígitos numéricos' })
  @MaxLength(30)
  code: string;

  @ApiProperty({ example: 'Caja Moneda Nacional' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre de la cuenta es obligatorio' })
  @MaxLength(200)
  name: string;

  @ApiPropertyOptional({ enum: ['TITLE', 'MOVEMENT'] })
  @IsOptional()
  @IsIn(['TITLE', 'MOVEMENT'])
  accountType?: AccountType;

  @ApiPropertyOptional({
    enum: [
      'ASSET',
      'LIABILITY',
      'EQUITY',
      'EXPENSE',
      'INCOME',
      'CONTINGENT_DEBIT',
      'CONTINGENT_CREDIT',
      'ORDER_DEBIT',
      'ORDER_CREDIT',
    ],
  })
  @IsOptional()
  @IsIn([
    'ASSET',
    'LIABILITY',
    'EQUITY',
    'EXPENSE',
    'INCOME',
    'CONTINGENT_DEBIT',
    'CONTINGENT_CREDIT',
    'ORDER_DEBIT',
    'ORDER_CREDIT',
  ])
  accountGroup?: AccountGroup;

  @ApiPropertyOptional({ enum: ['DEBIT', 'CREDIT'] })
  @IsOptional()
  @IsIn(['DEBIT', 'CREDIT'])
  nature?: AccountNature;

  @ApiPropertyOptional({ example: 'BOB', default: 'BOB' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  currencyCode?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  requiresAnalysis?: boolean;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (value === '' ? null : value))
  @IsUUID('all')
  analysisTypeId?: string | null;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isRevaluable?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateAccountDto extends PartialType(CreateAccountDto) {}

export class AccountQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  accountGroup?: string;

  @ApiPropertyOptional({ enum: ['TITLE', 'MOVEMENT'] })
  @IsOptional()
  @IsIn(['TITLE', 'MOVEMENT'])
  accountType?: AccountType;
}
