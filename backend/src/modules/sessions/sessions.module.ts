import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthSession } from '../administration/auth/entities/auth-session.entity';

import { SessionsService } from './application/services/sessions.service';
import { SessionsController } from './infrastructure/controllers/sessions.controller';

@Module({
  imports: [TypeOrmModule.forFeature([AuthSession])],
  controllers: [SessionsController],
  providers: [SessionsService],
  exports: [SessionsService],
})
export class SessionsModule {}
