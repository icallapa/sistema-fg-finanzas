import { Expose, Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RoleResponseDto } from '../../roles/dtos/role-response.dto';
import { BranchResponseDto } from '../../branches/application/dtos/branch-response.dto';
import type { UserType } from '../entities/user.entity';

export class UserResponseDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  username: string;

  @ApiProperty()
  @Expose()
  email: string;

  @ApiProperty()
  @Expose()
  firstName: string;

  @ApiProperty()
  @Expose()
  lastName: string;

  @ApiPropertyOptional()
  @Expose()
  avatarUrl?: string;

  @ApiPropertyOptional({
    example: '192.168.1.50',
    description: 'Dirección IP autorizada del equipo del usuario',
    nullable: true,
  })
  @Expose()
  allowedIp?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  code?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  birthDate?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  address?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  phone?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  internalPhone?: string | null;

  @ApiProperty({ enum: ['ADMIN', 'SUPERVISOR', 'OPERATOR', 'CASHIER', 'AUDITOR'] })
  @Expose()
  userType: UserType;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  branchId?: string | null;

  @ApiPropertyOptional({ type: () => BranchResponseDto, nullable: true })
  @Expose()
  @Type(() => BranchResponseDto)
  branch?: BranchResponseDto | null;

  @ApiPropertyOptional({ type: () => [BranchResponseDto] })
  @Expose()
  @Type(() => BranchResponseDto)
  authorizedBranches?: BranchResponseDto[];

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  cashRegisterNumber?: string | null;

  @ApiProperty({ example: 0 })
  @Expose()
  @Transform(({ value }: { value: unknown }) => Number(value ?? 0))
  depositLimit: number;

  @ApiProperty({ example: 0 })
  @Expose()
  @Transform(({ value }: { value: unknown }) => Number(value ?? 0))
  withdrawalLimit: number;

  @ApiProperty({ example: 0 })
  @Expose()
  @Transform(({ value }: { value: unknown }) => Number(value ?? 0))
  maxApprovalAmount: number;

  @ApiProperty()
  @Expose()
  isActive: boolean;

  @ApiProperty()
  @Expose()
  isLocked: boolean;

  @ApiProperty()
  @Expose()
  failedLoginAttempts: number;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  lockedAt?: Date | null;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  lockedReason?: string | null;

  @ApiProperty()
  @Expose()
  forcePasswordChange: boolean;

  @ApiProperty({ type: () => [RoleResponseDto] })
  @Expose()
  @Type(() => RoleResponseDto)
  roles: RoleResponseDto[];

  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiPropertyOptional()
  @Expose()
  createdBy?: string;

  @ApiProperty()
  @Expose()
  updatedAt: Date;

  @ApiPropertyOptional()
  @Expose()
  updatedBy?: string;
}

