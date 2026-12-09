import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose, Transform, Type } from 'class-transformer';

class PermissionResponseDto {
  @Expose()
  @ApiProperty()
  id: string;

  @Expose()
  @ApiProperty()
  name: string;

  @Expose()
  @ApiPropertyOptional()
  description: string | null;
}

class MenuResponseDto {
  @Expose()
  @ApiProperty()
  id: string;

  @Expose()
  @ApiProperty()
  label: string;

  @Expose()
  @ApiPropertyOptional()
  icon: string | null;

  @Expose()
  @ApiPropertyOptional()
  route: string | null;
}

@Exclude()
export class RoleResponseDto {
  @Expose()
  @ApiProperty()
  id: string;

  @Expose()
  @ApiProperty()
  name: string;

  @Expose()
  @ApiPropertyOptional()
  description: string | null;

  @Expose()
  @ApiProperty()
  createdAt: Date;

  @Expose()
  @ApiProperty()
  updatedAt: Date;

  @Expose()
  @ApiPropertyOptional()
  createdBy: string | null;

  @Expose()
  @ApiPropertyOptional()
  updatedBy: string | null;

  @Expose()
  @Type(() => PermissionResponseDto)
  @ApiPropertyOptional({ type: [PermissionResponseDto] })
  permissions: PermissionResponseDto[];

  @Expose()
  @Type(() => MenuResponseDto)
  @ApiPropertyOptional({ type: [MenuResponseDto] })
  menus: MenuResponseDto[];
}
