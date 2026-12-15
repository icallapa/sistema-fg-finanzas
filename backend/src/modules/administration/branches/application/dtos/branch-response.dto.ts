import { Expose } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class BranchResponseDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  code: string;

  @ApiProperty()
  @Expose()
  name: string;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  city?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  address?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  phone?: string | null;

  @ApiProperty()
  @Expose()
  isHeadquarters: boolean;

  @ApiProperty()
  @Expose()
  isActive: boolean;

  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  createdBy?: string | null;

  @ApiProperty()
  @Expose()
  updatedAt: Date;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  updatedBy?: string | null;
}
