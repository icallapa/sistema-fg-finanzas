import { MigrationInterface, QueryRunner } from 'typeorm';

export class PhaseJ1CashFoundation1734230000000 implements MigrationInterface {
  name = 'PhaseJ1CashFoundation1734230000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "cajas";`);

    // 1. Tipos de Movimiento / Conceptos de Caja
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "cajas"."cash_movement_types" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "category" character varying(30) NOT NULL,
        "code" character varying(20) NOT NULL,
        "name" character varying(150) NOT NULL,
        "account_id" uuid NOT NULL,
        "analysis_concept_id" uuid NULL,
        "requires_invoice" boolean NOT NULL DEFAULT false,
        "applies_itf" boolean NOT NULL DEFAULT false,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_cash_mov_types_account"
          FOREIGN KEY ("account_id") REFERENCES "contabilidad"."accounts"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_mov_types_analysis"
          FOREIGN KEY ("analysis_concept_id") REFERENCES "contabilidad"."analysis_concepts"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_cash_mov_types_cat_code"
      ON "cajas"."cash_movement_types" ("category", "code")
      WHERE "deleted_at" IS NULL;
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_cash_mov_types_account"
      ON "cajas"."cash_movement_types" ("account_id");
    `);

    // 2. Parámetros Contables por Moneda
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "cajas"."cash_currency_params" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "currency_code" character varying(10) NOT NULL,
        "cash_account_id" uuid NOT NULL,
        "fx_diff_account_id" uuid NOT NULL,
        "itf_account_id" uuid NULL,
        "shortage_account_id" uuid NULL,
        "overage_account_id" uuid NULL,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_cash_curr_params_cash_acc"
          FOREIGN KEY ("cash_account_id") REFERENCES "contabilidad"."accounts"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_curr_params_fx_acc"
          FOREIGN KEY ("fx_diff_account_id") REFERENCES "contabilidad"."accounts"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_curr_params_itf_acc"
          FOREIGN KEY ("itf_account_id") REFERENCES "contabilidad"."accounts"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_curr_params_shortage_acc"
          FOREIGN KEY ("shortage_account_id") REFERENCES "contabilidad"."accounts"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_curr_params_overage_acc"
          FOREIGN KEY ("overage_account_id") REFERENCES "contabilidad"."accounts"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_cash_curr_params_code"
      ON "cajas"."cash_currency_params" ("currency_code")
      WHERE "deleted_at" IS NULL;
    `);

    // 3. Cortes de Billetes y Monedas (para Arqueo)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "cajas"."currency_denominations" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "currency_code" character varying(10) NOT NULL,
        "denomination_type" character varying(10) NOT NULL,
        "value" numeric(14,2) NOT NULL,
        "label" character varying(50) NOT NULL,
        "sort_order" integer NOT NULL DEFAULT 0,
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
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_curr_denom_code_val"
      ON "cajas"."currency_denominations" ("currency_code", "value")
      WHERE "deleted_at" IS NULL;
    `);

    // Seed cortes estándar BOB y USD
    await queryRunner.query(`
      INSERT INTO "cajas"."currency_denominations"
        ("currency_code", "denomination_type", "value", "label", "sort_order", "created_by")
      VALUES
        ('BOB', 'BILL', 200.00, 'Billete Bs 200', 1, 'system'),
        ('BOB', 'BILL', 100.00, 'Billete Bs 100', 2, 'system'),
        ('BOB', 'BILL', 50.00, 'Billete Bs 50', 3, 'system'),
        ('BOB', 'BILL', 20.00, 'Billete Bs 20', 4, 'system'),
        ('BOB', 'BILL', 10.00, 'Billete Bs 10', 5, 'system'),
        ('BOB', 'COIN', 5.00, 'Moneda Bs 5', 6, 'system'),
        ('BOB', 'COIN', 2.00, 'Moneda Bs 2', 7, 'system'),
        ('BOB', 'COIN', 1.00, 'Moneda Bs 1', 8, 'system'),
        ('BOB', 'COIN', 0.50, 'Moneda Bs 0.50', 9, 'system'),
        ('BOB', 'COIN', 0.20, 'Moneda Bs 0.20', 10, 'system'),
        ('BOB', 'COIN', 0.10, 'Moneda Bs 0.10', 11, 'system'),
        ('USD', 'BILL', 100.00, 'Billete $us 100', 1, 'system'),
        ('USD', 'BILL', 50.00, 'Billete $us 50', 2, 'system'),
        ('USD', 'BILL', 20.00, 'Billete $us 20', 3, 'system'),
        ('USD', 'BILL', 10.00, 'Billete $us 10', 4, 'system'),
        ('USD', 'BILL', 5.00, 'Billete $us 5', 5, 'system'),
        ('USD', 'BILL', 2.00, 'Billete $us 2', 6, 'system'),
        ('USD', 'BILL', 1.00, 'Billete $us 1', 7, 'system')
      ON CONFLICT ("currency_code", "value") WHERE "deleted_at" IS NULL DO NOTHING;
    `);

    // 4. Mantenimiento de Cajas y Bóvedas
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "cajas"."cash_registers" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "code" character varying(20) NOT NULL,
        "name" character varying(150) NOT NULL,
        "register_type" character varying(20) NOT NULL DEFAULT 'TELLER',
        "branch_id" uuid NOT NULL,
        "assigned_user_id" uuid NULL,
        "min_limit_bob" numeric(14,2) NOT NULL DEFAULT 0,
        "max_limit_bob" numeric(14,2) NOT NULL DEFAULT 0,
        "min_limit_usd" numeric(14,2) NOT NULL DEFAULT 0,
        "max_limit_usd" numeric(14,2) NOT NULL DEFAULT 0,
        "status" character varying(20) NOT NULL DEFAULT 'CLOSED',
        "opened_at" timestamptz NULL,
        "opened_by" character varying(50) NULL,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_cash_registers_branch"
          FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_registers_user"
          FOREIGN KEY ("assigned_user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_cash_registers_code"
      ON "cajas"."cash_registers" ("code")
      WHERE "deleted_at" IS NULL;
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_cash_registers_branch"
      ON "cajas"."cash_registers" ("branch_id");
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_cash_registers_user"
      ON "cajas"."cash_registers" ("assigned_user_id");
    `);

    // 5. Saldos por Moneda de cada Caja
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "cajas"."cash_register_balances" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "cash_register_id" uuid NOT NULL,
        "currency_code" character varying(10) NOT NULL,
        "opening_balance" numeric(14,2) NOT NULL DEFAULT 0,
        "current_balance" numeric(14,2) NOT NULL DEFAULT 0,
        "last_movement_at" timestamptz NULL,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_cash_reg_bal_register"
          FOREIGN KEY ("cash_register_id") REFERENCES "cajas"."cash_registers"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_cash_reg_bal_reg_curr"
      ON "cajas"."cash_register_balances" ("cash_register_id", "currency_code")
      WHERE "deleted_at" IS NULL;
    `);

    // 6. Límites por Usuario y Moneda (NetBank 2.3)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "cajas"."user_currency_limits" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "user_id" uuid NOT NULL,
        "currency_code" character varying(10) NOT NULL,
        "min_amount" numeric(14,2) NOT NULL DEFAULT 0,
        "max_amount" numeric(14,2) NOT NULL DEFAULT 0,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_user_curr_limits_user"
          FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_user_curr_limits_user_curr"
      ON "cajas"."user_currency_limits" ("user_id", "currency_code")
      WHERE "deleted_at" IS NULL;
    `);

    // 7. Permisos del Módulo de Cajas
    const permissions = [
      ['cajas:view', 'Ver módulo de cajas, saldos y consultas', 'cajas', 'view'],
      ['cajas:manage_params', 'Administrar parámetros, monedas, cortes y motivos de caja', 'cajas', 'manage_params'],
      ['cajas:manage_registers', 'Administrar cajas, bóvedas, aperturas y límites por usuario', 'cajas', 'manage_registers'],
      ['cajas:operate', 'Ejecutar operaciones de ventanilla (ingresos, egresos, divisas, traspasos)', 'cajas', 'operate'],
      ['cajas:authorize', 'Autorizar reversiones, T/C preferencial y excesos de límite en cajas', 'cajas', 'authorize'],
      ['cajas:close_day', 'Ejecutar cuadre de cajas, cierre diario, reapertura y posteo contable', 'cajas', 'close_day'],
    ];

    for (const [name, description, resource, action] of permissions) {
      await queryRunner.query(
        `
        INSERT INTO "public"."permissions" ("name", "description", "resource", "action", "created_by")
        VALUES ($1::varchar, $2::varchar, $3::varchar, $4::varchar, 'system')
        ON CONFLICT ("name") WHERE "deleted_at" IS NULL DO NOTHING;
        `,
        [name, description, resource, action],
      );
    }

    await queryRunner.query(`
      INSERT INTO "public"."role_permissions" ("role_id", "permission_id")
      SELECT DISTINCT rp."role_id", p."id"
      FROM "public"."role_permissions" rp
      INNER JOIN "public"."permissions" up ON up."id" = rp."permission_id" AND up."name" = 'usuarios:view'
      CROSS JOIN "public"."permissions" p
      WHERE p."resource" = 'cajas' AND p."deleted_at" IS NULL
      ON CONFLICT DO NOTHING;
    `);

    // 8. Menú Principal "Cajas" y Submenús Fase J1
    await queryRunner.query(`
      INSERT INTO "public"."menus" ("label", "icon", "route", "order", "parent_id", "created_by")
      SELECT 'Cajas'::varchar, 'point_of_sale'::varchar, NULL, 30::int, NULL, 'system'
      WHERE NOT EXISTS (
        SELECT 1 FROM "public"."menus"
        WHERE LOWER("label") = 'cajas' AND "parent_id" IS NULL AND "deleted_at" IS NULL
      );
    `);

    const submenus: Array<[string, string, string, number]> = [
      ['Parámetros de Caja', 'tune', '/cash/parameters', 1],
      ['Mantenimiento de Cajas', 'storefront', '/cash/registers', 2],
    ];

    for (const [label, icon, route, order] of submenus) {
      await queryRunner.query(
        `
        INSERT INTO "public"."menus" ("label", "icon", "route", "order", "parent_id", "created_by")
        SELECT
          $1::varchar,
          $2::varchar,
          $3::varchar,
          $4::int,
          (SELECT "id" FROM "public"."menus" WHERE LOWER("label") = 'cajas' AND "parent_id" IS NULL AND "deleted_at" IS NULL LIMIT 1),
          'system'
        WHERE NOT EXISTS (
          SELECT 1 FROM "public"."menus" WHERE "route" = $3::varchar AND "deleted_at" IS NULL
        );
        `,
        [label, icon, route, order],
      );
    }

    await queryRunner.query(`
      INSERT INTO "public"."menu_roles" ("menu_id", "role_id")
      SELECT m."id", mr."role_id"
      FROM "public"."menus" m
      CROSS JOIN (
        SELECT DISTINCT "role_id"
        FROM "public"."menu_roles" mr2
        INNER JOIN "public"."menus" um ON um."id" = mr2."menu_id" AND um."route" IN ('/users', '/configuration')
      ) mr
      WHERE (
        (LOWER(m."label") = 'cajas' AND m."parent_id" IS NULL)
        OR m."route" IN ('/cash/parameters', '/cash/registers')
      )
      AND m."deleted_at" IS NULL
      ON CONFLICT DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "public"."menu_roles"
      WHERE "menu_id" IN (
        SELECT "id" FROM "public"."menus"
        WHERE "route" IN ('/cash/parameters', '/cash/registers')
           OR (LOWER("label") = 'cajas' AND "parent_id" IS NULL)
      );
    `);
    await queryRunner.query(`
      DELETE FROM "public"."menus" WHERE "route" IN ('/cash/parameters', '/cash/registers');
    `);
    await queryRunner.query(`
      DELETE FROM "public"."menus" WHERE LOWER("label") = 'cajas' AND "parent_id" IS NULL;
    `);
    await queryRunner.query(`
      DELETE FROM "public"."role_permissions"
      WHERE "permission_id" IN (SELECT "id" FROM "public"."permissions" WHERE "resource" = 'cajas');
    `);
    await queryRunner.query(`
      DELETE FROM "public"."permissions" WHERE "resource" = 'cajas';
    `);
    await queryRunner.query(`DROP TABLE IF EXISTS "cajas"."user_currency_limits";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "cajas"."cash_register_balances";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "cajas"."cash_registers";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "cajas"."currency_denominations";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "cajas"."cash_currency_params";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "cajas"."cash_movement_types";`);
    await queryRunner.query(`DROP SCHEMA IF EXISTS "cajas";`);
  }
}
