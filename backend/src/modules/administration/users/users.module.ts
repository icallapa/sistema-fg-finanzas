import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UserPasswordHistory } from './entities/user-password-history.entity';
import { UserStatusHistory } from './entities/user-status-history.entity';
import { Role } from '../roles/entities/role.entity';
import { Branch } from '../branches/domain/entities/branch.entity';
import { UsersService } from './services/users.service';
import { UsersController } from './controllers/users.controller';
import { AuthModule } from '../auth/auth.module';
import { forwardRef } from '@nestjs/common';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, UserPasswordHistory, UserStatusHistory, Role, Branch]),
    forwardRef(() => AuthModule),
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
