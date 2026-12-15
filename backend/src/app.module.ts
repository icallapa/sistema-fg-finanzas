import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import databaseConfig from './config/database.config';
import mailConfig from './config/mail.config';
import { AuditInterceptor } from './common/interceptors/audit.interceptor';
import { UsersModule } from './modules/administration/users/users.module';
import { RolesModule } from './modules/administration/roles/roles.module';
import { PermissionsModule } from './modules/administration/permissions/permissions.module';
import { AuthModule } from './modules/administration/auth/auth.module';
import { SessionsModule } from './modules/sessions/sessions.module';
import { MenusModule } from './modules/administration/menus/menus.module';
import { AuditModule } from './modules/administration/audit/audit.module';
import { ForcePasswordGuard } from './modules/administration/auth/guards/force-password.guard';
import { ConfigurationsModule } from './modules/administration/configurations/configurations.module';
import { BranchesModule } from './modules/administration/branches/branches.module';
import { AuthorizationsModule } from './modules/administration/authorizations/authorizations.module';
import { HolidaysModule } from './modules/administration/holidays/holidays.module';
import { AccountingModule } from './modules/accounting/accounting.module';
import { CashModule } from './modules/cash/cash.module';
import { ReportsModule } from './modules/reports/reports.module';

import { EventEmitterModule } from '@nestjs/event-emitter';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, mailConfig],
    }),
// ... (omitting some lines for clarity, but I will provide the full block)

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService): TypeOrmModuleOptions =>
        configService.getOrThrow<TypeOrmModuleOptions>('database'),
    }),

    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        throttlers: [
          {
            ttl: configService.get<number>('THROTTLE_TTL', 60000),
            limit: configService.get<number>('THROTTLE_LIMIT', 100),
          },
        ],
        errorMessage: 'Demasiadas solicitudes. Por favor, intente de nuevo en un minuto.',
      }),
    }),

    EventEmitterModule.forRoot(),

    // Domain modules
    UsersModule,
    RolesModule,
    PermissionsModule,
    AuthModule,
    SessionsModule,
    MenusModule,
    AuditModule,
    ConfigurationsModule,
    BranchesModule,
    AuthorizationsModule,
    HolidaysModule,
    AccountingModule,
    CashModule,
    ReportsModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ForcePasswordGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    },
  ],
})
export class AppModule { }
