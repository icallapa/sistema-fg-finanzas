import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthorizationRequest } from './domain/entities/authorization-request.entity';
import { User } from '../users/entities/user.entity';
import { AuthorizationsService } from './application/services/authorizations.service';
import { AuthorizationsController } from './infrastructure/controllers/authorizations.controller';
import { AuditModule } from '../audit/audit.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AuthorizationRequest, User]),
    forwardRef(() => AuthModule),
    AuditModule,
  ],
  controllers: [AuthorizationsController],
  providers: [AuthorizationsService],
  exports: [AuthorizationsService],
})
export class AuthorizationsModule {}
