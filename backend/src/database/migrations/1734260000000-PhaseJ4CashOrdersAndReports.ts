import { MigrationInterface, QueryRunner } from 'typeorm';

export class PhaseJ4CashOrdersAndReports1734260000000 implements MigrationInterface {
  name = 'PhaseJ4CashOrdersAndReports1734260000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "cajas"."teller_orders" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "order_number" character varying(30) NOT NULL,
        "order_date" date NOT NULL,
        "source_module" character varying(30) NOT NULL,
        "order_type" character varying(20) NOT NULL,
        "branch_id" uuid NOT NULL,
        "reference_code" character varying(60) NOT NULL,
        "client_name" character varying(200) NOT NULL,
        "client_doc" character varying(50) NULL,
        "currency_code" character varying(10) NOT NULL,
        "amount" numeric(14,2) NOT NULL,
        "movement_type_id" uuid NULL,
        "breakdown_json" jsonb NULL,
        "gloss" text NOT NULL,
        "status" character varying(20) NOT NULL DEFAULT 'PENDING',
        "settled_at" timestamptz NULL,
        "settled_by_user_id" uuid NULL,
        "cash_transaction_id" uuid NULL,
        "cancellation_reason" character varying(300) NULL,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_teller_orders_branch"
          FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_teller_orders_mov_type"
          FOREIGN KEY ("movement_type_id") REFERENCES "cajas"."cash_movement_types"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_teller_orders_settled_by"
          FOREIGN KEY ("settled_by_user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_teller_orders_cash_tx"
          FOREIGN KEY ("cash_transaction_id") REFERENCES "cajas"."cash_transactions"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_teller_orders_number"
      ON "cajas"."teller_orders" ("order_number")
      WHERE "deleted_at" IS NULL;
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_teller_orders_status_module"
      ON "cajas"."teller_orders" ("status", "source_module", "branch_id");
    `);

    const submenus: Array<[string, string, string, number]> = [
      ['Ventanilla de Órdenes', 'assignment_turned_in', '/cash/orders', 6],
      ['Consultas y Reportes', 'assessment', '/cash/reports', 7],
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
      WHERE m."route" IN ('/cash/orders', '/cash/reports')
        AND m."deleted_at" IS NULL
      ON CONFLICT DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "public"."menu_roles"
      WHERE "menu_id" IN (
        SELECT "id" FROM "public"."menus" WHERE "route" IN ('/cash/orders', '/cash/reports')
      );
    `);
    await queryRunner.query(`
      DELETE FROM "public"."menus" WHERE "route" IN ('/cash/orders', '/cash/reports');
    `);
    await queryRunner.query(`DROP TABLE IF EXISTS "cajas"."teller_orders";`);
  }
}
