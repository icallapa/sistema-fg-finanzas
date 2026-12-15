import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { forwardRef } from '@nestjs/common';

import { AuthSession } from './entities/auth-session.entity';
import { User } from '../users/entities/user.entity';
import { UserPasswordHistory } from '../users/entities/user-password-history.entity';
import { UserStatusHistory } from '../users/entities/user-status-history.entity';
import { QrSession } from './entities/qr-session.entity';
import { AuthService } from './services/auth.service';
import { AuthController } from './controllers/auth.controller';
import { TwoFactorController } from './controllers/two-factor.controller';
import { SocialAuthController } from './controllers/social-auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { GoogleStrategy } from './strategies/google.strategy';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { PermissionsGuard } from './guards/permissions.guard';
import { UsersModule } from '../users/users.module';
import { ConfigurationsModule } from '../configurations/configurations.module';

import { MailService } from './services/mail.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([AuthSession, User, UserPasswordHistory, UserStatusHistory, QrSession]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: (configService.get<string>('JWT_EXPIRATION') || '15m') as any,
        },
      }),
    }),
    forwardRef(() => UsersModule),
    forwardRef(() => ConfigurationsModule),
  ],
  controllers: [AuthController, TwoFactorController, SocialAuthController],
  providers: [
    AuthService, 
    JwtStrategy, 
    GoogleStrategy,
    JwtAuthGuard,
    PermissionsGuard,
    MailService
  ],
  exports: [
    AuthService,
    JwtAuthGuard,
    PermissionsGuard,
    MailService,
    TypeOrmModule
  ],
})
export class AuthModule {}
