import { Expose, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class SessionBranchSummaryDto {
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

class SessionUserSummaryDto {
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
  userType?: string;

  @ApiPropertyOptional({ type: () => SessionBranchSummaryDto, nullable: true })
  @Expose()
  @Type(() => SessionBranchSummaryDto)
  branch?: SessionBranchSummaryDto | null;
}

export class AdminSessionResponseDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  userId: string;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  ipAddress: string | null;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  userAgent: string | null;

  @ApiProperty()
  @Expose()
  lastActivityAt: Date;

  @ApiProperty()
  @Expose()
  expiresAt: Date;

  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiPropertyOptional({ type: () => SessionUserSummaryDto })
  @Expose()
  @Type(() => SessionUserSummaryDto)
  user?: SessionUserSummaryDto;
}
