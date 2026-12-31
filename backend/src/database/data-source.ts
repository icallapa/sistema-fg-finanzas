import 'reflect-metadata';
import { DataSource, DataSourceOptions } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';
import * as dotenv from 'dotenv';
import { User } from '../modules/administration/users/entities/user.entity';
import { Role } from '../modules/administration/roles/entities/role.entity';
import { Permission } from '../modules/administration/permissions/entities/permission.entity';
import { AuthSession } from '../modules/administration/auth/entities/auth-session.entity';
import { Menu } from '../modules/administration/menus/entities/menu.entity';
import { AuditLog } from '../modules/administration/audit/entities/audit-log.entity';
import { Configuration } from '../modules/administration/configurations/domain/entities/configuration.entity';
import { QrSession } from '../modules/administration/auth/entities/qr-session.entity';
import { UserPasswordHistory } from '../modules/administration/users/entities/user-password-history.entity';
import { UserStatusHistory } from '../modules/administration/users/entities/user-status-history.entity';
import { Branch } from '../modules/administration/branches/domain/entities/branch.entity';
import { AuthorizationRequest } from '../modules/administration/authorizations/domain/entities/authorization-request.entity';
import { Holiday } from '../modules/administration/holidays/domain/entities/holiday.entity';
import { Currency } from '../modules/accounting/domain/entities/currency.entity';
import { ExchangeRate } from '../modules/accounting/domain/entities/exchange-rate.entity';
import { FiscalYear } from '../modules/accounting/domain/entities/fiscal-year.entity';
import { AccountingPeriod } from '../modules/accounting/domain/entities/accounting-period.entity';
import { VoucherType } from '../modules/accounting/domain/entities/voucher-type.entity';
import { AnalysisType } from '../modules/accounting/domain/entities/analysis-type.entity';
import { AnalysisConcept } from '../modules/accounting/domain/entities/analysis-concept.entity';
import { Account } from '../modules/accounting/domain/entities/account.entity';
import { AccountStructureLevel } from '../modules/accounting/domain/entities/account-structure-level.entity';
import { AccountingVoucher } from '../modules/accounting/domain/entities/accounting-voucher.entity';
import { AccountingVoucherLine } from '../modules/accounting/domain/entities/accounting-voucher-line.entity';
import { AccountingOperationTemplate } from '../modules/accounting/domain/entities/accounting-operation-template.entity';
import { RevaluationRange } from '../modules/accounting/domain/entities/revaluation-range.entity';
import { CashMovementType } from '../modules/cash/domain/entities/cash-movement-type.entity';
import { CashCurrencyParam } from '../modules/cash/domain/entities/cash-currency-param.entity';
import { CurrencyDenomination } from '../modules/cash/domain/entities/currency-denomination.entity';
import { CashRegister } from '../modules/cash/domain/entities/cash-register.entity';
import { CashRegisterBalance } from '../modules/cash/domain/entities/cash-register-balance.entity';
import { UserCurrencyLimit } from '../modules/cash/domain/entities/user-currency-limit.entity';
import { CashTransaction } from '../modules/cash/domain/entities/cash-transaction.entity';
import { CashTransfer } from '../modules/cash/domain/entities/cash-transfer.entity';
import { FxAuthorization } from '../modules/cash/domain/entities/fx-authorization.entity';
import { CashCount } from '../modules/cash/domain/entities/cash-count.entity';
import { CashCountDenomination } from '../modules/cash/domain/entities/cash-count-denomination.entity';
import { CashDayClosure } from '../modules/cash/domain/entities/cash-day-closure.entity';
import { TellerOrder } from '../modules/cash/domain/entities/teller-order.entity';

dotenv.config();

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'autentication_db',
  entities: [
    User,
    Role,
    Permission,
    AuthSession,
    Menu,
    AuditLog,
    Configuration,
    QrSession,
    UserPasswordHistory,
    UserStatusHistory,
    Branch,
    AuthorizationRequest,
    Holiday,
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
  ],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  namingStrategy: new SnakeNamingStrategy(),
  synchronize: false,
};

const dataSource = new DataSource(dataSourceOptions);
export default dataSource;
