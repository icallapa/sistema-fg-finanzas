import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CashMovementType } from './domain/entities/cash-movement-type.entity';
import { CashCurrencyParam } from './domain/entities/cash-currency-param.entity';
import { CurrencyDenomination } from './domain/entities/currency-denomination.entity';
import { CashRegister } from './domain/entities/cash-register.entity';
import { CashRegisterBalance } from './domain/entities/cash-register-balance.entity';
import { UserCurrencyLimit } from './domain/entities/user-currency-limit.entity';
import { CashTransaction } from './domain/entities/cash-transaction.entity';
import { CashTransfer } from './domain/entities/cash-transfer.entity';
import { FxAuthorization } from './domain/entities/fx-authorization.entity';
import { CashCount } from './domain/entities/cash-count.entity';
import { CashCountDenomination } from './domain/entities/cash-count-denomination.entity';
import { CashDayClosure } from './domain/entities/cash-day-closure.entity';
import { TellerOrder } from './domain/entities/teller-order.entity';
import { Account } from '../accounting/domain/entities/account.entity';
import { Branch } from '../administration/branches/domain/entities/branch.entity';
import { User } from '../administration/users/entities/user.entity';
import { CashParametersService } from './application/services/cash-parameters.service';
import { CashRegistersService } from './application/services/cash-registers.service';
import { CashOperationsService } from './application/services/cash-operations.service';
import { CashClosingService } from './application/services/cash-closing.service';
import { CashOrdersService } from './application/services/cash-orders.service';
import { CashReportsService } from './application/services/cash-reports.service';
import { CashParametersController } from './infrastructure/controllers/cash-parameters.controller';
import { CashRegistersController } from './infrastructure/controllers/cash-registers.controller';
import { CashOperationsController } from './infrastructure/controllers/cash-operations.controller';
import { CashClosingController } from './infrastructure/controllers/cash-closing.controller';
import { CashOrdersReportsController } from './infrastructure/controllers/cash-orders-reports.controller';
import { AuditModule } from '../administration/audit/audit.module';
import { AuthModule } from '../administration/auth/auth.module';
import { AccountingModule } from '../accounting/accounting.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CashMovementType,
      CashCurrencyParam,
      CurrencyDenomination,
      CashRegister,
      CashRegisterBalance,
      UserCurrencyLimit,
      CashTransaction,
      CashTransfer,
      FxAuthorization,
      CashCount,
      CashCountDenomination,
      CashDayClosure,
      TellerOrder,
      Account,
      Branch,
      User,
    ]),
    forwardRef(() => AuthModule),
    AuditModule,
    AccountingModule,
  ],
  controllers: [
    CashParametersController,
    CashRegistersController,
    CashOperationsController,
    CashClosingController,
    CashOrdersReportsController,
  ],
  providers: [
    CashParametersService,
    CashRegistersService,
    CashOperationsService,
    CashClosingService,
    CashOrdersService,
    CashReportsService,
  ],
  exports: [
    CashParametersService,
    CashRegistersService,
    CashOperationsService,
    CashClosingService,
    CashOrdersService,
    CashReportsService,
    TypeOrmModule,
  ],
})
export class CashModule {}
