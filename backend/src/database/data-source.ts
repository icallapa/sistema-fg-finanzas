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
  ],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  namingStrategy: new SnakeNamingStrategy(),
  synchronize: false,
};

const dataSource = new DataSource(dataSourceOptions);
export default dataSource;
