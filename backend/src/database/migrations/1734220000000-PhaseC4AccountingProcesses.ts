import { MigrationInterface, QueryRunner } from 'typeorm';

export class PhaseC4AccountingProcesses1734220000000 implements MigrationInterface {
  name = 'PhaseC4AccountingProcesses1734220000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "contabilidad"."revaluation_ranges" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "code" character varying(20) NOT NULL,
        "description" character varying(150) NOT NULL,
        "account_code_from" character varying(30) NOT NULL,
        "account_code_to" character varying(30) NOT NULL,
        "revaluation_type" character varying(20) NOT NULL DEFAULT 'USD',
        "counterpart_account_id" uuid NOT NULL,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_reval_ranges_counterpart"
          FOREIGN KEY ("counterpart_account_id") REFERENCES "contabilidad"."accounts"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_revaluation_ranges_code"
      ON "contabilidad"."revaluation_ranges" ("code")
      WHERE "deleted_at" IS NULL;
    `);

    await queryRunner.query(`
      INSERT INTO "public"."permissions" ("name", "description", "resource", "action", "created_by")
      VALUES (
        'contabilidad:run_processes',
        'Administrar rangos de revalúo y ejecutar procesos de revalúo/AITB y cierre de gestión',
        'contabilidad',
        'run_processes',
        'system'
      )
      ON CONFLICT ("name") WHERE "deleted_at" IS NULL DO NOTHING;
    `);

    await queryRunner.query(`
      INSERT INTO "public"."role_permissions" ("role_id", "permission_id")
      SELECT DISTINCT rp."role_id", p."id"
      FROM "public"."role_permissions" rp
      INNER JOIN "public"."permissions" up ON up."id" = rp."permission_id" AND up."name" = 'usuarios:view'
      CROSS JOIN "public"."permissions" p
      WHERE p."name" = 'contabilidad:run_processes' AND p."deleted_at" IS NULL
      ON CONFLICT DO NOTHING;
    `);

    await queryRunner.query(`
      INSERT INTO "public"."menus" ("label", "icon", "route", "order", "parent_id", "created_by")
      SELECT
        'Procesos y Cierres'::varchar,
        'settings_suggest'::varchar,
        '/accounting/processes'::varchar,
        9::int,
        (SELECT "id" FROM "public"."menus" WHERE LOWER("label") = 'contabilidad' AND "parent_id" IS NULL AND "deleted_at" IS NULL LIMIT 1),
        'system'
      WHERE NOT EXISTS (
        SELECT 1 FROM "public"."menus" WHERE "route" = '/accounting/processes' AND "deleted_at" IS NULL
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
      WHERE m."route" = '/accounting/processes' AND m."deleted_at" IS NULL
      ON CONFLICT DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "public"."menu_roles"
      WHERE "menu_id" IN (SELECT "id" FROM "public"."menus" WHERE "route" = '/accounting/processes');
    `);
    await queryRunner.query(`
      DELETE FROM "public"."menus" WHERE "route" = '/accounting/processes';
    `);
    await queryRunner.query(`
      DELETE FROM "public"."role_permissions"
      WHERE "permission_id" IN (SELECT "id" FROM "public"."permissions" WHERE "name" = 'contabilidad:run_processes');
    `);
    await queryRunner.query(`
      DELETE FROM "public"."permissions" WHERE "name" = 'contabilidad:run_processes';
    `);
    await queryRunner.query(`DROP TABLE IF EXISTS "contabilidad"."revaluation_ranges";`);
  }
}
