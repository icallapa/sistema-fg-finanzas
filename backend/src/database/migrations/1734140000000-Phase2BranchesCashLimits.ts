import { MigrationInterface, QueryRunner } from 'typeorm';

export class Phase2BranchesCashLimits1734140000000 implements MigrationInterface {
  name = 'Phase2BranchesCashLimits1734140000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Catálogo de Agencias / Sucursales
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "branches" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "code" character varying(20) NOT NULL,
        "name" character varying(150) NOT NULL,
        "city" character varying(100) NULL,
        "address" text NULL,
        "phone" character varying(50) NULL,
        "is_headquarters" boolean NOT NULL DEFAULT false,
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
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_branches_code"
      ON "branches" ("code")
      WHERE "deleted_at" IS NULL;
    `);

    // Agencia Central por defecto
    await queryRunner.query(`
      INSERT INTO "branches" ("code", "name", "city", "is_headquarters", "is_active", "created_by")
      SELECT '001', 'Agencia Central', 'Santa Cruz', true, true, 'system'
      WHERE NOT EXISTS (
        SELECT 1 FROM "branches" WHERE "code" = '001' AND "deleted_at" IS NULL
      );
    `);

    // 2. Extensión de tabla users: datos laborales, agencia principal, caja y límites
    await queryRunner.query(`
      ALTER TABLE "users"
      ADD COLUMN IF NOT EXISTS "code" character varying(20) NULL,
      ADD COLUMN IF NOT EXISTS "birth_date" date NULL,
      ADD COLUMN IF NOT EXISTS "address" text NULL,
      ADD COLUMN IF NOT EXISTS "phone" character varying(50) NULL,
      ADD COLUMN IF NOT EXISTS "internal_phone" character varying(20) NULL,
      ADD COLUMN IF NOT EXISTS "user_type" character varying(30) NOT NULL DEFAULT 'OPERATOR',
      ADD COLUMN IF NOT EXISTS "branch_id" uuid NULL,
      ADD COLUMN IF NOT EXISTS "cash_register_number" character varying(20) NULL,
      ADD COLUMN IF NOT EXISTS "deposit_limit" numeric(14,2) NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS "withdrawal_limit" numeric(14,2) NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS "max_approval_amount" numeric(14,2) NOT NULL DEFAULT 0;
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'fk_users_branch_id'
        ) THEN
          ALTER TABLE "users"
          ADD CONSTRAINT "fk_users_branch_id"
          FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT;
        END IF;
      END $$;
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_users_code"
      ON "users" ("code")
      WHERE "deleted_at" IS NULL AND "code" IS NOT NULL;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_users_branch_id"
      ON "users" ("branch_id")
      WHERE "deleted_at" IS NULL;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_users_user_type"
      ON "users" ("user_type")
      WHERE "deleted_at" IS NULL;
    `);

    // 3. Tabla pivote multi-agencia (Sección 1.6 — Asignación de agencias por usuario para reportes)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "user_branches" (
        "user_id" uuid NOT NULL,
        "branch_id" uuid NOT NULL,
        PRIMARY KEY ("user_id", "branch_id"),
        CONSTRAINT "fk_user_branches_user"
          FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_user_branches_branch"
          FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_user_branches_branch_id"
      ON "user_branches" ("branch_id");
    `);

    // 4. Permisos de Agencias (idempotentes) y asignación a roles con usuarios:view
    const perms: Array<[string, string, string, string]> = [
      ['agencias:view', 'Ver listado y detalle de agencias/sucursales', 'agencias', 'view'],
      ['agencias:create', 'Crear nuevas agencias/sucursales', 'agencias', 'create'],
      ['agencias:update', 'Editar y cambiar estado de agencias/sucursales', 'agencias', 'update'],
      ['agencias:delete', 'Eliminar lógicamente agencias/sucursales', 'agencias', 'delete'],
    ];

    for (const [name, description, resource, action] of perms) {
      await queryRunner.query(
        `
          INSERT INTO "permissions" ("name", "description", "resource", "action", "created_by")
          VALUES ($1, $2, $3, $4, 'system')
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
      WHERE p."name" IN ('agencias:view', 'agencias:create', 'agencias:update', 'agencias:delete')
        AND p."deleted_at" IS NULL
      ON CONFLICT DO NOTHING;
    `);

    // 5. Menú Agencias (bajo el mismo padre que /users o /configuration)
    await queryRunner.query(`
      INSERT INTO "menus" ("label", "icon", "route", "order", "parent_id", "created_by")
      SELECT
        'Agencias',
        'store',
        '/branches',
        25,
        (SELECT "parent_id" FROM "menus" WHERE "route" IN ('/configuration', '/users') AND "deleted_at" IS NULL LIMIT 1),
        'system'
      WHERE NOT EXISTS (
        SELECT 1 FROM "menus" WHERE "route" = '/branches' AND "deleted_at" IS NULL
      );
    `);

    await queryRunner.query(`
      INSERT INTO "menu_roles" ("menu_id", "role_id")
      SELECT m."id", mr."role_id"
      FROM "menus" m
      CROSS JOIN (
        SELECT DISTINCT "role_id"
        FROM "menu_roles" mr2
        INNER JOIN "menus" um ON um."id" = mr2."menu_id" AND um."route" IN ('/users', '/configuration')
      ) mr
      WHERE m."route" = '/branches' AND m."deleted_at" IS NULL
      ON CONFLICT DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "menu_roles" WHERE "menu_id" IN (SELECT "id" FROM "menus" WHERE "route" = '/branches');
    `);
    await queryRunner.query(`DELETE FROM "menus" WHERE "route" = '/branches';`);
    await queryRunner.query(`
      DELETE FROM "role_permissions"
      WHERE "permission_id" IN (
        SELECT "id" FROM "permissions"
        WHERE "name" IN ('agencias:view', 'agencias:create', 'agencias:update', 'agencias:delete')
      );
    `);
    await queryRunner.query(`
      DELETE FROM "permissions"
      WHERE "name" IN ('agencias:view', 'agencias:create', 'agencias:update', 'agencias:delete');
    `);

    await queryRunner.query(`DROP INDEX IF EXISTS "idx_user_branches_branch_id";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "user_branches";`);

    await queryRunner.query(`DROP INDEX IF EXISTS "idx_users_user_type";`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_users_branch_id";`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_unique_users_code";`);
    await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "fk_users_branch_id";`);
    await queryRunner.query(`
      ALTER TABLE "users"
      DROP COLUMN IF EXISTS "max_approval_amount",
      DROP COLUMN IF EXISTS "withdrawal_limit",
      DROP COLUMN IF EXISTS "deposit_limit",
      DROP COLUMN IF EXISTS "cash_register_number",
      DROP COLUMN IF EXISTS "branch_id",
      DROP COLUMN IF EXISTS "user_type",
      DROP COLUMN IF EXISTS "internal_phone",
      DROP COLUMN IF EXISTS "phone",
      DROP COLUMN IF EXISTS "address",
      DROP COLUMN IF EXISTS "birth_date",
      DROP COLUMN IF EXISTS "code";
    `);

    await queryRunner.query(`DROP INDEX IF EXISTS "idx_unique_branches_code";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "branches";`);
  }
}
