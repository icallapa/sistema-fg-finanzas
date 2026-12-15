import { MigrationInterface, QueryRunner } from 'typeorm';

export class PhaseJ2CashOperations1734240000000 implements MigrationInterface {
  name = 'PhaseJ2CashOperations1734240000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Transacciones de Caja (inmutable, con soporte de reversión y posteo contable)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "cajas"."cash_transactions" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "transaction_number" character varying(30) NOT NULL,
        "transaction_date" date NOT NULL,
        "cash_register_id" uuid NOT NULL,
        "branch_id" uuid NOT NULL,
        "user_id" uuid NOT NULL,
        "operation_type" character varying(30) NOT NULL,
        "movement_type_id" uuid NULL,
        "currency_code" character varying(10) NOT NULL,
        "amount" numeric(14,2) NOT NULL,
        "itf_amount" numeric(14,2) NOT NULL DEFAULT 0,
        "total_amount" numeric(14,2) NOT NULL,
        "exchange_rate" numeric(12,6) NOT NULL DEFAULT 1,
        "fx_counter_currency" character varying(10) NULL,
        "fx_counter_amount" numeric(14,2) NULL,
        "fx_diff_bob" numeric(14,2) NOT NULL DEFAULT 0,
        "fx_authorization_id" uuid NULL,
        "counterparty_name" character varying(200) NULL,
        "counterparty_doc" character varying(50) NULL,
        "counterparty_nit" character varying(30) NULL,
        "reference_doc" character varying(100) NULL,
        "gloss" text NOT NULL,
        "status" character varying(20) NOT NULL DEFAULT 'POSTED',
        "reversed_at" timestamptz NULL,
        "reversed_by" character varying(50) NULL,
        "reversal_reason" character varying(500) NULL,
        "posted_voucher_id" uuid NULL,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_cash_tx_register"
          FOREIGN KEY ("cash_register_id") REFERENCES "cajas"."cash_registers"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_tx_branch"
          FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_tx_user"
          FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_tx_movement_type"
          FOREIGN KEY ("movement_type_id") REFERENCES "cajas"."cash_movement_types"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_tx_posted_voucher"
          FOREIGN KEY ("posted_voucher_id") REFERENCES "contabilidad"."accounting_vouchers"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_cash_tx_number"
      ON "cajas"."cash_transactions" ("transaction_number")
      WHERE "deleted_at" IS NULL;
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_cash_tx_date_branch"
      ON "cajas"."cash_transactions" ("transaction_date", "branch_id");
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_cash_tx_register"
      ON "cajas"."cash_transactions" ("cash_register_id");
    `);

    // 2. Traspasos entre Cajas / Bóveda (flujo seguro en 2 pasos)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "cajas"."cash_transfers" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "transfer_number" character varying(30) NOT NULL,
        "transfer_date" date NOT NULL,
        "from_register_id" uuid NOT NULL,
        "to_register_id" uuid NOT NULL,
        "branch_id" uuid NOT NULL,
        "currency_code" character varying(10) NOT NULL,
        "amount" numeric(14,2) NOT NULL,
        "exchange_rate" numeric(12,6) NOT NULL DEFAULT 1,
        "reference_doc" character varying(100) NULL,
        "gloss" text NOT NULL,
        "status" character varying(20) NOT NULL DEFAULT 'PENDING',
        "requested_by_user_id" uuid NOT NULL,
        "resolved_by_user_id" uuid NULL,
        "resolved_at" timestamptz NULL,
        "rejection_reason" character varying(300) NULL,
        "out_transaction_id" uuid NULL,
        "in_transaction_id" uuid NULL,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_cash_trf_from_reg"
          FOREIGN KEY ("from_register_id") REFERENCES "cajas"."cash_registers"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_trf_to_reg"
          FOREIGN KEY ("to_register_id") REFERENCES "cajas"."cash_registers"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_trf_branch"
          FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_trf_req_user"
          FOREIGN KEY ("requested_by_user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_trf_res_user"
          FOREIGN KEY ("resolved_by_user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_trf_out_tx"
          FOREIGN KEY ("out_transaction_id") REFERENCES "cajas"."cash_transactions"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_cash_trf_in_tx"
          FOREIGN KEY ("in_transaction_id") REFERENCES "cajas"."cash_transactions"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_cash_trf_number"
      ON "cajas"."cash_transfers" ("transfer_number")
      WHERE "deleted_at" IS NULL;
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_cash_trf_status"
      ON "cajas"."cash_transfers" ("status", "branch_id");
    `);

    // 3. Autorizaciones de Tipo de Cambio Preferencial (Compra/Venta Divisas - NetBank 2.2)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "cajas"."fx_authorizations" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "auth_code" character varying(30) NOT NULL,
        "client_name" character varying(200) NOT NULL,
        "client_doc" character varying(50) NULL,
        "received_currency" character varying(10) NOT NULL,
        "received_amount" numeric(14,2) NOT NULL,
        "delivered_currency" character varying(10) NOT NULL,
        "delivered_amount" numeric(14,2) NOT NULL,
        "preferred_rate" numeric(12,6) NOT NULL,
        "official_rate" numeric(12,6) NOT NULL,
        "concept" character varying(200) NULL,
        "authorized_by_user_id" uuid NOT NULL,
        "status" character varying(20) NOT NULL DEFAULT 'APPROVED',
        "used_at" timestamptz NULL,
        "used_transaction_id" uuid NULL,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_fx_auth_user"
          FOREIGN KEY ("authorized_by_user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_fx_auth_tx"
          FOREIGN KEY ("used_transaction_id") REFERENCES "cajas"."cash_transactions"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_fx_auth_code"
      ON "cajas"."fx_authorizations" ("auth_code")
      WHERE "deleted_at" IS NULL;
    `);

    // 4. Submenú "Operaciones de Ventanilla"
    await queryRunner.query(`
      INSERT INTO "public"."menus" ("label", "icon", "route", "order", "parent_id", "created_by")
      SELECT
        'Operaciones de Ventanilla'::varchar,
        'payments'::varchar,
        '/cash/operations'::varchar,
        3::int,
        (SELECT "id" FROM "public"."menus" WHERE LOWER("label") = 'cajas' AND "parent_id" IS NULL AND "deleted_at" IS NULL LIMIT 1),
        'system'
      WHERE NOT EXISTS (
        SELECT 1 FROM "public"."menus" WHERE "route" = '/cash/operations' AND "deleted_at" IS NULL
      );
    `);

    await queryRunner.query(`
      INSERT INTO "public"."menu_roles" ("menu_id", "role_id")
      SELECT m."id", mr."role_id"
      FROM "public"."menus" m
      CROSS JOIN (
        SELECT DISTINCT "role_id"
        FROM "public"."menu_roles" mr2
        INNER JOIN "public"."menus" um ON um."id" = mr2."menu_id" AND um."route" IN ('/users', '/configuration')
      ) mr
      WHERE m."route" = '/cash/operations' AND m."deleted_at" IS NULL
      ON CONFLICT DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "public"."menu_roles"
      WHERE "menu_id" IN (SELECT "id" FROM "public"."menus" WHERE "route" = '/cash/operations');
    `);
    await queryRunner.query(`
      DELETE FROM "public"."menus" WHERE "route" = '/cash/operations';
    `);
    await queryRunner.query(`DROP TABLE IF EXISTS "cajas"."fx_authorizations";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "cajas"."cash_transfers";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "cajas"."cash_transactions";`);
  }
}
