import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthSession } from '../administration/auth/entities/auth-session.entity';
import { AuthModule } from '../administration/auth/auth.module';

import { SessionsService } from './application/services/sessions.service';
import { SessionsController } from './infrastructure/controllers/sessions.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([AuthSession]),
    forwardRef(() => AuthModule),
  ],
  controllers: [SessionsController],
  providers: [SessionsService],
  exports: [SessionsService],
})
export class SessionsModule {}
