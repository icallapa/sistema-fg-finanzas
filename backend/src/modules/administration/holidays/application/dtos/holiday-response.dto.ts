import { Expose, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BranchResponseDto } from '../../../branches/application/dtos/branch-response.dto';
import type { HolidayScope } from '../../domain/entities/holiday.entity';

export class HolidayResponseDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty({ example: '2026-08-06' })
  @Expose()
  holidayDate: string;

  @ApiProperty()
  @Expose()
  name: string;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  description?: string | null;

  @ApiProperty({ enum: ['NATIONAL', 'BRANCH'] })
  @Expose()
  scope: HolidayScope;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  branchId?: string | null;

  @ApiPropertyOptional({ type: () => BranchResponseDto, nullable: true })
  @Expose()
  @Type(() => BranchResponseDto)
  branch?: BranchResponseDto | null;

  @ApiProperty()
  @Expose()
  isRecurring: boolean;

  @ApiProperty()
  @Expose()
  isActive: boolean;

  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiProperty()
  @Expose()
  updatedAt: Date;
}
