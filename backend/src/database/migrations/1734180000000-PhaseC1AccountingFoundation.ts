import { MigrationInterface, QueryRunner } from 'typeorm';

export class PhaseC1AccountingFoundation1734180000000 implements MigrationInterface {
  name = 'PhaseC1AccountingFoundation1734180000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Monedas
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "currencies" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "code" character varying(10) NOT NULL,
        "name" character varying(100) NOT NULL,
        "symbol" character varying(10) NOT NULL,
        "is_base" boolean NOT NULL DEFAULT false,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_currencies_code"
      ON "currencies" ("code")
      WHERE "deleted_at" IS NULL;
    `);

    // 2. Tipos de Cambio Diarios
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "exchange_rates" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "currency_id" uuid NOT NULL,
        "rate_date" date NOT NULL,
        "official_rate" numeric(12,6) NOT NULL,
        "buy_rate" numeric(12,6) NULL,
        "sell_rate" numeric(12,6) NULL,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_exchange_rates_currency"
          FOREIGN KEY ("currency_id") REFERENCES "currencies"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_exchange_rates_currency_date"
      ON "exchange_rates" ("currency_id", "rate_date")
      WHERE "deleted_at" IS NULL;
    `);

    // 3. Gestiones Contables
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "fiscal_years" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "year" integer NOT NULL,
        "name" character varying(100) NOT NULL,
        "start_date" date NOT NULL,
        "end_date" date NOT NULL,
        "status" character varying(20) NOT NULL DEFAULT 'OPEN',
        "is_current" boolean NOT NULL DEFAULT false,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_fiscal_years_year"
      ON "fiscal_years" ("year")
      WHERE "deleted_at" IS NULL;
    `);

    // 4. Períodos Contables Mensuales
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "accounting_periods" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "fiscal_year_id" uuid NOT NULL,
        "month" integer NOT NULL,
        "name" character varying(50) NOT NULL,
        "start_date" date NOT NULL,
        "end_date" date NOT NULL,
        "status" character varying(20) NOT NULL DEFAULT 'OPEN',
        "closed_at" timestamptz NULL,
        "closed_by" character varying(100) NULL,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_accounting_periods_fiscal_year"
          FOREIGN KEY ("fiscal_year_id") REFERENCES "fiscal_years"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_accounting_periods_fy_month"
      ON "accounting_periods" ("fiscal_year_id", "month")
      WHERE "deleted_at" IS NULL;
    `);

    // 5. Tipos de Comprobante
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "voucher_types" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "code" character varying(10) NOT NULL,
        "name" character varying(100) NOT NULL,
        "numbering_mode" character varying(20) NOT NULL DEFAULT 'MONTHLY',
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_voucher_types_code"
      ON "voucher_types" ("code")
      WHERE "deleted_at" IS NULL;
    `);

    // 6. Análisis Adicional (Tipos y Conceptos)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "analysis_types" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "code" character varying(20) NOT NULL,
        "name" character varying(150) NOT NULL,
        "description" text NULL,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_analysis_types_code"
      ON "analysis_types" ("code")
      WHERE "deleted_at" IS NULL;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "analysis_concepts" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "analysis_type_id" uuid NOT NULL,
        "code" character varying(30) NOT NULL,
        "name" character varying(150) NOT NULL,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_analysis_concepts_type"
          FOREIGN KEY ("analysis_type_id") REFERENCES "analysis_types"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_analysis_concepts_type_code"
      ON "analysis_concepts" ("analysis_type_id", "code")
      WHERE "deleted_at" IS NULL;
    `);

    // 7. Plan de Cuentas (Estructura 5 niveles: 1-1-1-2-2 => longitudes 1, 2, 3, 5, 7)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "accounts" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "code" character varying(30) NOT NULL,
        "name" character varying(200) NOT NULL,
        "parent_id" uuid NULL,
        "level" integer NOT NULL,
        "account_type" character varying(20) NOT NULL,
        "account_group" character varying(30) NOT NULL,
        "nature" character varying(10) NOT NULL,
        "currency_code" character varying(10) NOT NULL DEFAULT 'BOB',
        "requires_analysis" boolean NOT NULL DEFAULT false,
        "analysis_type_id" uuid NULL,
        "is_revaluable" boolean NOT NULL DEFAULT false,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_accounts_parent"
          FOREIGN KEY ("parent_id") REFERENCES "accounts"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_accounts_analysis_type"
          FOREIGN KEY ("analysis_type_id") REFERENCES "analysis_types"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_accounts_code"
      ON "accounts" ("code")
      WHERE "deleted_at" IS NULL;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_accounts_parent_id"
      ON "accounts" ("parent_id")
      WHERE "deleted_at" IS NULL;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_accounts_group_level"
      ON "accounts" ("account_group", "level")
      WHERE "deleted_at" IS NULL;
    `);

    // --- SEMILLAS INICIALES ---

    // Monedas base
    const currencies: Array<[string, string, string, boolean]> = [
      ['BOB', 'Bolivianos', 'Bs.', true],
      ['USD', 'Dólares Americanos', '$us', false],
      ['UFV', 'Unidad de Fomento de Vivienda', 'UFV', false],
    ];
    for (const [code, name, symbol, isBase] of currencies) {
      await queryRunner.query(
        `
          INSERT INTO "currencies" ("code", "name", "symbol", "is_base", "is_active", "created_by")
          VALUES ($1::varchar, $2::varchar, $3::varchar, $4::boolean, true, 'system')
          ON CONFLICT ("code") WHERE "deleted_at" IS NULL DO NOTHING;
        `,
        [code, name, symbol, isBase],
      );
    }

    // Cotizaciones iniciales USD y UFV
    await queryRunner.query(`
      INSERT INTO "exchange_rates" ("currency_id", "rate_date", "official_rate", "buy_rate", "sell_rate", "created_by")
      SELECT id, CURRENT_DATE, 6.960000, 6.860000, 6.960000, 'system'
      FROM "currencies" WHERE "code" = 'USD' AND "deleted_at" IS NULL
      ON CONFLICT ("currency_id", "rate_date") WHERE "deleted_at" IS NULL DO NOTHING;
    `);
    await queryRunner.query(`
      INSERT INTO "exchange_rates" ("currency_id", "rate_date", "official_rate", "created_by")
      SELECT id, CURRENT_DATE, 2.550000, 'system'
      FROM "currencies" WHERE "code" = 'UFV' AND "deleted_at" IS NULL
      ON CONFLICT ("currency_id", "rate_date") WHERE "deleted_at" IS NULL DO NOTHING;
    `);

    // Gestión actual (2026) y sus 12 períodos mensuales
    await queryRunner.query(`
      INSERT INTO "fiscal_years" ("year", "name", "start_date", "end_date", "status", "is_current", "created_by")
      VALUES (2026, 'Gestión 2026', '2026-01-01', '2026-12-31', 'OPEN', true, 'system')
      ON CONFLICT ("year") WHERE "deleted_at" IS NULL DO NOTHING;
    `);

    const months = [
      [1, 'Enero 2026', '2026-01-01', '2026-01-31'],
      [2, 'Febrero 2026', '2026-02-01', '2026-02-28'],
      [3, 'Marzo 2026', '2026-03-01', '2026-03-31'],
      [4, 'Abril 2026', '2026-04-01', '2026-04-30'],
      [5, 'Mayo 2026', '2026-05-01', '2026-05-31'],
      [6, 'Junio 2026', '2026-06-01', '2026-06-30'],
      [7, 'Julio 2026', '2026-07-01', '2026-07-31'],
      [8, 'Agosto 2026', '2026-08-01', '2026-08-31'],
      [9, 'Septiembre 2026', '2026-09-01', '2026-09-30'],
      [10, 'Octubre 2026', '2026-10-01', '2026-10-31'],
      [11, 'Noviembre 2026', '2026-11-01', '2026-11-30'],
      [12, 'Diciembre 2026', '2026-12-01', '2026-12-31'],
    ];
    for (const [m, name, startDate, endDate] of months) {
      await queryRunner.query(
        `
          INSERT INTO "accounting_periods" ("fiscal_year_id", "month", "name", "start_date", "end_date", "status", "created_by")
          SELECT id, $1::int, $2::varchar, $3::date, $4::date, 'OPEN', 'system'
          FROM "fiscal_years" WHERE "year" = 2026 AND "deleted_at" IS NULL
          ON CONFLICT ("fiscal_year_id", "month") WHERE "deleted_at" IS NULL DO NOTHING;
        `,
        [m, name, startDate, endDate],
      );
    }

    // Tipos de Comprobante estándar
    const voucherTypes: Array<[string, string, string]> = [
      ['ING', 'Comprobante de Ingreso', 'MONTHLY'],
      ['EGR', 'Comprobante de Egreso', 'MONTHLY'],
      ['TRA', 'Comprobante de Traspaso', 'MONTHLY'],
      ['AJU', 'Comprobante de Ajuste', 'MONTHLY'],
      ['APE', 'Comprobante de Apertura', 'ANNUAL'],
      ['CIE', 'Comprobante de Cierre', 'ANNUAL'],
    ];
    for (const [code, name, mode] of voucherTypes) {
      await queryRunner.query(
        `
          INSERT INTO "voucher_types" ("code", "name", "numbering_mode", "is_active", "created_by")
          VALUES ($1::varchar, $2::varchar, $3::varchar, true, 'system')
          ON CONFLICT ("code") WHERE "deleted_at" IS NULL DO NOTHING;
        `,
        [code, name, mode],
      );
    }

    // Plan de Cuentas inicial siguiendo formato 1-1-1-2-2 (del gráfico adjunto)
    const rootAccounts: Array<[string, string, string | null, number, string, string, string, string]> = [
      ['1', 'ACTIVO', null, 1, 'TITLE', 'ASSET', 'DEBIT', 'MULTI'],
      ['11', 'ACTIVO CORRIENTE', '1', 2, 'TITLE', 'ASSET', 'DEBIT', 'MULTI'],
      ['111', 'ACTIVO DISPONIBLE', '11', 3, 'TITLE', 'ASSET', 'DEBIT', 'MULTI'],
      ['11101', 'CAJA', '111', 4, 'TITLE', 'ASSET', 'DEBIT', 'MULTI'],
      ['1110101', 'Caja Moneda Nacional', '11101', 5, 'MOVEMENT', 'ASSET', 'DEBIT', 'BOB'],
      ['1110103', 'Caja Moneda Extranjera', '11101', 5, 'MOVEMENT', 'ASSET', 'DEBIT', 'USD'],
      ['2', 'PASIVO', null, 1, 'TITLE', 'LIABILITY', 'CREDIT', 'MULTI'],
      ['3', 'PATRIMONIO', null, 1, 'TITLE', 'EQUITY', 'CREDIT', 'MULTI'],
      ['4', 'GASTOS', null, 1, 'TITLE', 'EXPENSE', 'DEBIT', 'MULTI'],
      ['5', 'INGRESOS', null, 1, 'TITLE', 'INCOME', 'CREDIT', 'MULTI'],
      ['6', 'CONTINGENTES DEUDORAS', null, 1, 'TITLE', 'CONTINGENT_DEBIT', 'DEBIT', 'MULTI'],
      ['7', 'CONTINGENTES ACREEDORAS', null, 1, 'TITLE', 'CONTINGENT_CREDIT', 'CREDIT', 'MULTI'],
      ['8', 'CUENTAS DE ORDEN DEUDORAS', null, 1, 'TITLE', 'ORDER_DEBIT', 'DEBIT', 'MULTI'],
      ['9', 'CUENTAS DE ORDEN ACREEDORAS', null, 1, 'TITLE', 'ORDER_CREDIT', 'CREDIT', 'MULTI'],
    ];

    for (const [code, name, parentCode, level, accType, accGroup, nature, currencyCode] of rootAccounts) {
      await queryRunner.query(
        `
          INSERT INTO "accounts" (
            "code", "name", "parent_id", "level", "account_type", "account_group",
            "nature", "currency_code", "is_revaluable", "is_active", "created_by"
          )
          VALUES (
            $1::varchar,
            $2::varchar,
            CASE WHEN $3::varchar IS NULL THEN NULL
                 ELSE (SELECT id FROM "accounts" WHERE "code" = $3::varchar AND "deleted_at" IS NULL LIMIT 1)
            END,
            $4::int,
            $5::varchar,
            $6::varchar,
            $7::varchar,
            $8::varchar,
            $8::varchar IN ('USD', 'UFV'),
            true,
            'system'
          )
          ON CONFLICT ("code") WHERE "deleted_at" IS NULL DO NOTHING;
        `,
        [code, name, parentCode, level, accType, accGroup, nature, currencyCode],
      );
    }

    // Permisos de Contabilidad (Fase C1)
    const perms: Array<[string, string, string, string]> = [
      ['contabilidad:view', 'Consultar módulo de Contabilidad y catálogos', 'contabilidad', 'view'],
      ['contabilidad:manage_accounts', 'Crear, editar, importar y eliminar cuentas del Plan de Cuentas', 'contabilidad', 'manage_accounts'],
      ['contabilidad:manage_currencies', 'Administrar monedas y tipos de cambio diarios', 'contabilidad', 'manage_currencies'],
      ['contabilidad:manage_periods', 'Administrar gestiones y abrir/cerrar períodos contables', 'contabilidad', 'manage_periods'],
      ['contabilidad:manage_parameters', 'Administrar tipos de comprobante y análisis adicional', 'contabilidad', 'manage_parameters'],
    ];

    for (const [name, description, resource, action] of perms) {
      await queryRunner.query(
        `
          INSERT INTO "permissions" ("name", "description", "resource", "action", "created_by")
          VALUES ($1::varchar, $2::text, $3::varchar, $4::varchar, 'system')
          ON CONFLICT ("name") WHERE "deleted_at" IS NULL DO NOTHING;
        `,
        [name, description, resource, action],
      );
    }

    await queryRunner.query(`
      INSERT INTO "role_permissions" ("role_id", "permission_id")
      SELECT DISTINCT rp."role_id", p."id"
      FROM "role_permissions" rp
      INNER JOIN "permissions" up ON up."id" = rp."permission_id" AND up."name" = 'usuarios:view'
      CROSS JOIN "permissions" p
      WHERE p."name" IN (
        'contabilidad:view',
        'contabilidad:manage_accounts',
        'contabilidad:manage_currencies',
        'contabilidad:manage_periods',
        'contabilidad:manage_parameters'
      )
        AND p."deleted_at" IS NULL
      ON CONFLICT DO NOTHING;
    `);

    // Submenús bajo el menú padre "Contabilidad"
    const submenus: Array<[string, string, string, number]> = [
      ['Plan de Cuentas', 'account_tree', '/accounting/accounts', 1],
      ['Monedas y T/C', 'currency_exchange', '/accounting/currencies', 2],
      ['Gestiones y Períodos', 'calendar_month', '/accounting/fiscal-years', 3],
      ['Parámetros Contables', 'tune', '/accounting/parameters', 4],
    ];

    for (const [label, icon, route, order] of submenus) {
      await queryRunner.query(
        `
          INSERT INTO "menus" ("label", "icon", "route", "order", "parent_id", "created_by")
          SELECT
            $1::varchar, $2::varchar, $3::varchar, $4::int,
            (SELECT "id" FROM "menus" WHERE LOWER("label") = 'contabilidad' AND "parent_id" IS NULL AND "deleted_at" IS NULL LIMIT 1),
            'system'
          WHERE NOT EXISTS (
            SELECT 1 FROM "menus" WHERE "route" = $3::varchar AND "deleted_at" IS NULL
          );
        `,
        [label, icon, route, order],
      );

      await queryRunner.query(
        `
          INSERT INTO "menu_roles" ("menu_id", "role_id")
          SELECT m."id", mr."role_id"
          FROM "menus" m
          CROSS JOIN (
            SELECT DISTINCT "role_id"
            FROM "menu_roles" mr2
            INNER JOIN "menus" um ON um."id" = mr2."menu_id" AND um."route" IN ('/users', '/configuration')
          ) mr
          WHERE m."route" = $1::varchar AND m."deleted_at" IS NULL
          ON CONFLICT DO NOTHING;
        `,
        [route],
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "menu_roles"
      WHERE "menu_id" IN (
        SELECT "id" FROM "menus"
        WHERE "route" IN (
          '/accounting/accounts',
          '/accounting/currencies',
          '/accounting/fiscal-years',
          '/accounting/parameters'
        )
      );
    `);
    await queryRunner.query(`
      DELETE FROM "menus"
      WHERE "route" IN (
        '/accounting/accounts',
        '/accounting/currencies',
        '/accounting/fiscal-years',
        '/accounting/parameters'
      );
    `);
    await queryRunner.query(`
      DELETE FROM "role_permissions"
      WHERE "permission_id" IN (
        SELECT "id" FROM "permissions"
        WHERE "name" IN (
          'contabilidad:view',
          'contabilidad:manage_accounts',
          'contabilidad:manage_currencies',
          'contabilidad:manage_periods',
          'contabilidad:manage_parameters'
        )
      );
    `);
    await queryRunner.query(`
      DELETE FROM "permissions"
      WHERE "name" IN (
        'contabilidad:view',
        'contabilidad:manage_accounts',
        'contabilidad:manage_currencies',
        'contabilidad:manage_periods',
        'contabilidad:manage_parameters'
      );
    `);

    await queryRunner.query(`DROP TABLE IF EXISTS "accounts";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "analysis_concepts";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "analysis_types";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "voucher_types";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "accounting_periods";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "fiscal_years";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "exchange_rates";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "currencies";`);
  }
}
