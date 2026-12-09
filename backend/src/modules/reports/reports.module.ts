import { Module } from '@nestjs/common';
import { ConfigurationsModule } from '../administration/configurations/configurations.module';
import { AuditModule } from '../administration/audit/audit.module';
import { UsersModule } from '../administration/users/users.module';
import { BasePdfService } from './services/base-pdf.service';
import { BaseExcelService } from './services/base-excel.service';
import { AdminReportsService } from './administration/admin-reports.service';
import { AdminReportsController } from './administration/admin-reports.controller';

@Module({
  imports: [
    ConfigurationsModule,
    AuditModule,
    UsersModule,
  ],
  controllers: [AdminReportsController],
  providers: [
    BasePdfService,
    BaseExcelService,
    AdminReportsService,
  ],
  exports: [BasePdfService, BaseExcelService],
})
export class ReportsModule {}
