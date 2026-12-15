import { Expose, Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  AuthorizationModule,
  AuthorizationStatus,
} from '../../domain/entities/authorization-request.entity';

class AuthUserSummaryDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  username: string;

  @ApiProperty()
  @Expose()
  firstName: string;

  @ApiProperty()
  @Expose()
  lastName: string;

  @ApiPropertyOptional()
  @Expose()
  userType?: string;

  @ApiPropertyOptional()
  @Expose()
  @Transform(({ value }: { value: unknown }) => Number(value ?? 0))
  maxApprovalAmount?: number;
}

class AuthBranchSummaryDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  code: string;

  @ApiProperty()
  @Expose()
  name: string;
}

export class AuthorizationResponseDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  authorizationNumber?: string | null;

  @ApiProperty()
  @Expose()
  module: AuthorizationModule;

  @ApiProperty()
  @Expose()
  operationType: string;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  operationReference?: string | null;

  @ApiProperty()
  @Expose()
  title: string;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  description?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  clientReference?: string | null;

  @ApiProperty()
  @Expose()
  currency: string;

  @ApiProperty()
  @Expose()
  @Transform(({ value }: { value: unknown }) => Number(value ?? 0))
  amount: number;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  @Transform(({ value }: { value: unknown }) => (value === null || value === undefined ? null : Number(value)))
  exchangeRate?: number | null;

  @ApiProperty()
  @Expose()
  status: AuthorizationStatus;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  branchId?: string | null;

  @ApiPropertyOptional({ type: () => AuthBranchSummaryDto, nullable: true })
  @Expose()
  @Type(() => AuthBranchSummaryDto)
  branch?: AuthBranchSummaryDto | null;

  @ApiProperty()
  @Expose()
  requestedById: string;

  @ApiPropertyOptional({ type: () => AuthUserSummaryDto })
  @Expose()
  @Type(() => AuthUserSummaryDto)
  requestedBy?: AuthUserSummaryDto;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  assignedAuthorizerId?: string | null;

  @ApiPropertyOptional({ type: () => AuthUserSummaryDto, nullable: true })
  @Expose()
  @Type(() => AuthUserSummaryDto)
  assignedAuthorizer?: AuthUserSummaryDto | null;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  authorizedById?: string | null;

  @ApiPropertyOptional({ type: () => AuthUserSummaryDto, nullable: true })
  @Expose()
  @Type(() => AuthUserSummaryDto)
  authorizedBy?: AuthUserSummaryDto | null;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  authorizedAt?: Date | null;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  rejectionReason?: string | null;

  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiProperty()
  @Expose()
  updatedAt: Date;
}
