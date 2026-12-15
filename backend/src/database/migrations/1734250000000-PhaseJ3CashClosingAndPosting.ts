import { MigrationInterface, QueryRunner } from 'typeorm';

export class PhaseJ3CashClosingAndPosting1734250000000 implements MigrationInterface {
  name = 'PhaseJ3CashClosingAndPosting1734250000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Arqueos de Cajero (Ingreso de Saldos por Corte)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "cajas"."cash_counts" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "count_date" date NOT NULL,
        "cash_register_id" uuid NOT NULL,
        "branch_id" uuid NOT NULL,
        "user_id" uuid NOT NULL,
        "currency_code" character varying(10) NOT NULL,
        "system_balance" numeric(14,2) NOT NULL DEFAULT 0,
        "counted_balance" numeric(14,2) NOT NULL DEFAULT 0,
        "difference" numeric(14,2) NOT NULL DEFAULT 0,
        "status" character varying(20) NOT NULL DEFAULT 'SUBMITTED',
        "approved_by_user_id" uuid NULL,
        "approved_at" timestamptz NULL,
        "notes" text NULL,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_cash_counts_register"
          FOREIGN KEY ("cash_register_id") REFERENCES "cajas"."cash_registers"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_counts_branch"
          FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_counts_user"
          FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_counts_approved_by"
          FOREIGN KEY ("approved_by_user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_cash_counts_reg_date_curr"
      ON "cajas"."cash_counts" ("cash_register_id", "count_date", "currency_code")
      WHERE "deleted_at" IS NULL;
    `);

    // 2. Detalle de Cortes por Arqueo
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "cajas"."cash_count_denominations" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "cash_count_id" uuid NOT NULL,
        "denomination_id" uuid NOT NULL,
        "unit_value" numeric(14,2) NOT NULL,
        "quantity" integer NOT NULL DEFAULT 0,
        "subtotal" numeric(14,2) NOT NULL DEFAULT 0,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_cash_count_denom_count"
          FOREIGN KEY ("cash_count_id") REFERENCES "cajas"."cash_counts"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_count_denom_denomination"
          FOREIGN KEY ("denomination_id") REFERENCES "cajas"."currency_denominations"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_cash_count_denom_count"
      ON "cajas"."cash_count_denominations" ("cash_count_id");
    `);

    // 3. Cierre Diario del Módulo de Cajas y Control de Posteo Contable
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "cajas"."cash_day_closures" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "business_date" date NOT NULL,
        "branch_id" uuid NOT NULL,
        "status" character varying(20) NOT NULL DEFAULT 'CLOSED',
        "closed_by_user_id" uuid NULL,
        "closed_at" timestamptz NULL,
        "reopened_by_user_id" uuid NULL,
        "reopened_at" timestamptz NULL,
        "reopen_reason" character varying(500) NULL,
        "posted_voucher_id" uuid NULL,
        "posted_at" timestamptz NULL,
        "posted_by_user_id" uuid NULL,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_cash_day_clos_branch"
          FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_day_clos_closed_by"
          FOREIGN KEY ("closed_by_user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_day_clos_reopened_by"
          FOREIGN KEY ("reopened_by_user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_day_clos_voucher"
          FOREIGN KEY ("posted_voucher_id") REFERENCES "contabilidad"."accounting_vouchers"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_day_clos_posted_by"
          FOREIGN KEY ("posted_by_user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_cash_day_clos_branch_date"
      ON "cajas"."cash_day_closures" ("branch_id", "business_date")
      WHERE "deleted_at" IS NULL;
    `);

    // 4. Submenús Fase J3 bajo "Cajas"
    const submenus: Array<[string, string, string, number]> = [
      ['Arqueo y Cuadre', 'calculate', '/cash/reconciliation', 4],
      ['Cierre y Posteo Contable', 'event_available', '/cash/closing', 5],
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
      WHERE m."route" IN ('/cash/reconciliation', '/cash/closing')
        AND m."deleted_at" IS NULL
      ON CONFLICT DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "public"."menu_roles"
      WHERE "menu_id" IN (
        SELECT "id" FROM "public"."menus" WHERE "route" IN ('/cash/reconciliation', '/cash/closing')
      );
    `);
    await queryRunner.query(`
      DELETE FROM "public"."menus" WHERE "route" IN ('/cash/reconciliation', '/cash/closing');
    `);
    await queryRunner.query(`DROP TABLE IF EXISTS "cajas"."cash_day_closures";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "cajas"."cash_count_denominations";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "cajas"."cash_counts";`);
  }
}
