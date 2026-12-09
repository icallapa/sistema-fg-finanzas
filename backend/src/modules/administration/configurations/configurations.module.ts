import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Configuration } from './domain/entities/configuration.entity';
import { ConfigurationsService } from './application/services/configurations.service';
import { ConfigurationsController } from './infrastructure/controllers/configurations.controller';
import { AuditModule } from '../audit/audit.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Configuration]),
    forwardRef(() => AuthModule),
    AuditModule,
  ],
  controllers: [ConfigurationsController],
  providers: [ConfigurationsService],
  exports: [ConfigurationsService],
})
export class ConfigurationsModule {}
