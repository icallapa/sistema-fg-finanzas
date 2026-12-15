import { MigrationInterface, QueryRunner } from 'typeorm';

export class PhaseC2AccountingVouchers1734200000000 implements MigrationInterface {
  name = 'PhaseC2AccountingVouchers1734200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "contabilidad";`);

    // 1. Cabecera de Comprobantes Contables (Bimoneda Bs / $us)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "contabilidad"."accounting_vouchers" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "voucher_number" character varying(30) NOT NULL,
        "sequence_number" integer NOT NULL,
        "voucher_type_id" uuid NOT NULL,
        "fiscal_year_id" uuid NOT NULL,
        "accounting_period_id" uuid NOT NULL,
        "branch_id" uuid NULL,
        "accounting_date" date NOT NULL,
        "currency_code" character varying(10) NOT NULL DEFAULT 'BOB',
        "exchange_rate" numeric(12,6) NOT NULL DEFAULT 6.960000,
        "beneficiary" character varying(200) NULL,
        "reference_document" character varying(100) NULL,
        "gloss" text NOT NULL,
        "total_debit_bob" numeric(14,2) NOT NULL DEFAULT 0,
        "total_credit_bob" numeric(14,2) NOT NULL DEFAULT 0,
        "total_debit_usd" numeric(14,2) NOT NULL DEFAULT 0,
        "total_credit_usd" numeric(14,2) NOT NULL DEFAULT 0,
        "status" character varying(25) NOT NULL DEFAULT 'DRAFT',
        "source_module" character varying(40) NOT NULL DEFAULT 'CONTABILIDAD',
        "source_reference_id" character varying(100) NULL,
        "authorization_request_id" uuid NULL,
        "reversed_voucher_id" uuid NULL,
        "posted_at" timestamptz NULL,
        "posted_by" character varying(100) NULL,
        "voided_at" timestamptz NULL,
        "voided_by" character varying(100) NULL,
        "void_reason" text NULL,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_vouchers_type"
          FOREIGN KEY ("voucher_type_id") REFERENCES "contabilidad"."voucher_types"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_vouchers_fiscal_year"
          FOREIGN KEY ("fiscal_year_id") REFERENCES "contabilidad"."fiscal_years"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_vouchers_period"
          FOREIGN KEY ("accounting_period_id") REFERENCES "contabilidad"."accounting_periods"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_vouchers_branch"
          FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_vouchers_auth_req"
          FOREIGN KEY ("authorization_request_id") REFERENCES "public"."authorization_requests"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_vouchers_reversed"
          FOREIGN KEY ("reversed_voucher_id") REFERENCES "contabilidad"."accounting_vouchers"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_accounting_vouchers_number"
      ON "contabilidad"."accounting_vouchers" ("voucher_number")
      WHERE "deleted_at" IS NULL;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_accounting_vouchers_date_status"
      ON "contabilidad"."accounting_vouchers" ("accounting_date", "status")
      WHERE "deleted_at" IS NULL;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_accounting_vouchers_period_type"
      ON "contabilidad"."accounting_vouchers" ("accounting_period_id", "voucher_type_id")
      WHERE "deleted_at" IS NULL;
    `);

    // 2. Detalle / Líneas de Comprobante
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "contabilidad"."accounting_voucher_lines" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "voucher_id" uuid NOT NULL,
        "line_number" integer NOT NULL,
        "account_id" uuid NOT NULL,
        "analysis_concept_id" uuid NULL,
        "gloss" text NULL,
        "reference" character varying(100) NULL,
        "debit_bob" numeric(14,2) NOT NULL DEFAULT 0,
        "credit_bob" numeric(14,2) NOT NULL DEFAULT 0,
        "debit_usd" numeric(14,2) NOT NULL DEFAULT 0,
        "credit_usd" numeric(14,2) NOT NULL DEFAULT 0,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_voucher_lines_voucher"
          FOREIGN KEY ("voucher_id") REFERENCES "contabilidad"."accounting_vouchers"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_voucher_lines_account"
          FOREIGN KEY ("account_id") REFERENCES "contabilidad"."accounts"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_voucher_lines_analysis_concept"
          FOREIGN KEY ("analysis_concept_id") REFERENCES "contabilidad"."analysis_concepts"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_voucher_lines_voucher"
      ON "contabilidad"."accounting_voucher_lines" ("voucher_id", "line_number")
      WHERE "deleted_at" IS NULL;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_voucher_lines_account"
      ON "contabilidad"."accounting_voucher_lines" ("account_id")
      WHERE "deleted_at" IS NULL;
    `);

    // 3. Plantillas de Asientos Automáticos (puente para Cajas y Créditos)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "contabilidad"."accounting_operation_templates" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "code" character varying(50) NOT NULL,
        "name" character varying(150) NOT NULL,
        "source_module" character varying(40) NOT NULL,
        "voucher_type_id" uuid NOT NULL,
        "debit_account_id" uuid NOT NULL,
        "credit_account_id" uuid NOT NULL,
        "default_gloss" text NULL,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_op_templates_voucher_type"
          FOREIGN KEY ("voucher_type_id") REFERENCES "contabilidad"."voucher_types"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_op_templates_debit_account"
          FOREIGN KEY ("debit_account_id") REFERENCES "contabilidad"."accounts"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_op_templates_credit_account"
          FOREIGN KEY ("credit_account_id") REFERENCES "contabilidad"."accounts"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_op_templates_code"
      ON "contabilidad"."accounting_operation_templates" ("code")
      WHERE "deleted_at" IS NULL;
    `);

    // 4. Permisos Fase C2
    const perms: Array<[string, string, string, string]> = [
      ['contabilidad:create_voucher', 'Crear y editar comprobantes contables en borrador', 'contabilidad', 'create_voucher'],
      ['contabilidad:post_voucher', 'Contabilizar comprobantes contables', 'contabilidad', 'post_voucher'],
      ['contabilidad:void_voucher', 'Anular/revertir comprobantes contabilizados', 'contabilidad', 'void_voucher'],
    ];

    for (const [name, description, resource, action] of perms) {
      await queryRunner.query(
        `
          INSERT INTO "public"."permissions" ("name", "description", "resource", "action", "created_by")
          VALUES ($1::varchar, $2::text, $3::varchar, $4::varchar, 'system')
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
      WHERE p."name" IN (
        'contabilidad:create_voucher',
        'contabilidad:post_voucher',
        'contabilidad:void_voucher'
      )
        AND p."deleted_at" IS NULL
      ON CONFLICT DO NOTHING;
    `);

    // 5. Submenús bajo "Contabilidad"
    const submenus: Array<[string, string, string, number]> = [
      ['Comprobantes', 'receipt_long', '/accounting/vouchers', 5],
      ['Plantillas Automáticas', 'auto_fix_high', '/accounting/templates', 6],
    ];

    for (const [label, icon, route, order] of submenus) {
      await queryRunner.query(
        `
          INSERT INTO "public"."menus" ("label", "icon", "route", "order", "parent_id", "created_by")
          SELECT
            $1::varchar, $2::varchar, $3::varchar, $4::int,
            (SELECT "id" FROM "public"."menus" WHERE LOWER("label") = 'contabilidad' AND "parent_id" IS NULL AND "deleted_at" IS NULL LIMIT 1),
            'system'
          WHERE NOT EXISTS (
            SELECT 1 FROM "public"."menus" WHERE "route" = $3::varchar AND "deleted_at" IS NULL
          );
        `,
        [label, icon, route, order],
      );

      await queryRunner.query(
        `
          INSERT INTO "public"."menu_roles" ("menu_id", "role_id")
          SELECT m."id", mr."role_id"
          FROM "public"."menus" m
          CROSS JOIN (
            SELECT DISTINCT "role_id"
            FROM "public"."menu_roles" mr2
            INNER JOIN "public"."menus" um ON um."id" = mr2."menu_id" AND um."route" IN ('/users', '/configuration')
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
      DELETE FROM "public"."menu_roles"
      WHERE "menu_id" IN (SELECT "id" FROM "public"."menus" WHERE "route" IN ('/accounting/vouchers', '/accounting/templates'));
    `);
    await queryRunner.query(`
      DELETE FROM "public"."menus" WHERE "route" IN ('/accounting/vouchers', '/accounting/templates');
    `);
    await queryRunner.query(`
      DELETE FROM "public"."role_permissions"
      WHERE "permission_id" IN (
        SELECT "id" FROM "public"."permissions"
        WHERE "name" IN ('contabilidad:create_voucher', 'contabilidad:post_voucher', 'contabilidad:void_voucher')
      );
    `);
    await queryRunner.query(`
      DELETE FROM "public"."permissions"
      WHERE "name" IN ('contabilidad:create_voucher', 'contabilidad:post_voucher', 'contabilidad:void_voucher');
    `);

    await queryRunner.query(`DROP TABLE IF EXISTS "contabilidad"."accounting_operation_templates";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "contabilidad"."accounting_voucher_lines";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "contabilidad"."accounting_vouchers";`);
  }
}
