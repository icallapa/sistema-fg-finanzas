import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Currency } from './domain/entities/currency.entity';
import { ExchangeRate } from './domain/entities/exchange-rate.entity';
import { FiscalYear } from './domain/entities/fiscal-year.entity';
import { AccountingPeriod } from './domain/entities/accounting-period.entity';
import { VoucherType } from './domain/entities/voucher-type.entity';
import { AnalysisType } from './domain/entities/analysis-type.entity';
import { AnalysisConcept } from './domain/entities/analysis-concept.entity';
import { Account } from './domain/entities/account.entity';
import { AccountStructureLevel } from './domain/entities/account-structure-level.entity';
import { AccountingVoucher } from './domain/entities/accounting-voucher.entity';
import { AccountingVoucherLine } from './domain/entities/accounting-voucher-line.entity';
import { AccountingOperationTemplate } from './domain/entities/accounting-operation-template.entity';
import { RevaluationRange } from './domain/entities/revaluation-range.entity';
import { User } from '../administration/users/entities/user.entity';
import { AuthorizationRequest } from '../administration/authorizations/domain/entities/authorization-request.entity';
import { AccountsService } from './application/services/accounts.service';
import { CurrenciesService } from './application/services/currencies.service';
import { FiscalYearsService } from './application/services/fiscal-years.service';
import { AccountingParametersService } from './application/services/accounting-parameters.service';
import { VouchersService } from './application/services/vouchers.service';
import { AccountingReportsService } from './application/services/accounting-reports.service';
import { AccountingProcessesService } from './application/services/accounting-processes.service';
import { AccountsController } from './infrastructure/controllers/accounts.controller';
import { CurrenciesController } from './infrastructure/controllers/currencies.controller';
import { FiscalYearsController } from './infrastructure/controllers/fiscal-years.controller';
import { AccountingParametersController } from './infrastructure/controllers/accounting-parameters.controller';
import { VouchersController } from './infrastructure/controllers/vouchers.controller';
import { AccountingReportsController } from './infrastructure/controllers/accounting-reports.controller';
import { AccountingProcessesController } from './infrastructure/controllers/accounting-processes.controller';
import { AuditModule } from '../administration/audit/audit.module';
import { AuthModule } from '../administration/auth/auth.module';
import { AuthorizationsModule } from '../administration/authorizations/authorizations.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Currency,
      ExchangeRate,
      FiscalYear,
      AccountingPeriod,
      VoucherType,
      AnalysisType,
      AnalysisConcept,
      Account,
      AccountStructureLevel,
      AccountingVoucher,
      AccountingVoucherLine,
      AccountingOperationTemplate,
      RevaluationRange,
      User,
      AuthorizationRequest,
    ]),
    forwardRef(() => AuthModule),
    AuditModule,
    AuthorizationsModule,
  ],
  controllers: [
    AccountsController,
    CurrenciesController,
    FiscalYearsController,
    AccountingParametersController,
    VouchersController,
    AccountingReportsController,
    AccountingProcessesController,
  ],
  providers: [
    AccountsService,
    CurrenciesService,
    FiscalYearsService,
    AccountingParametersService,
    VouchersService,
    AccountingReportsService,
    AccountingProcessesService,
  ],
  exports: [
    AccountsService,
    CurrenciesService,
    FiscalYearsService,
    AccountingParametersService,
    VouchersService,
    AccountingReportsService,
    AccountingProcessesService,
    TypeOrmModule,
  ],
})
export class AccountingModule {}
