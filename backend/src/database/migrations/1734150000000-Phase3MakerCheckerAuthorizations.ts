import { MigrationInterface, QueryRunner } from 'typeorm';

export class Phase3MakerCheckerAuthorizations1734150000000 implements MigrationInterface {
  name = 'Phase3MakerCheckerAuthorizations1734150000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "authorization_requests" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "authorization_number" character varying(30) NULL,
        "module" character varying(50) NOT NULL,
        "operation_type" character varying(100) NOT NULL,
        "operation_reference" character varying(100) NULL,
        "title" character varying(150) NOT NULL,
        "description" text NULL,
        "client_reference" character varying(150) NULL,
        "currency" character varying(10) NOT NULL DEFAULT 'BOB',
        "amount" numeric(14,2) NOT NULL DEFAULT 0,
        "exchange_rate" numeric(10,4) NULL,
        "status" character varying(20) NOT NULL DEFAULT 'PENDING',
        "branch_id" uuid NULL,
        "requested_by_id" uuid NOT NULL,
        "assigned_authorizer_id" uuid NULL,
        "authorized_by_id" uuid NULL,
        "authorized_at" timestamptz NULL,
        "rejection_reason" text NULL,
        "metadata" jsonb NULL,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_auth_req_branch"
          FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_auth_req_requested_by"
          FOREIGN KEY ("requested_by_id") REFERENCES "users"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_auth_req_assigned_authorizer"
          FOREIGN KEY ("assigned_authorizer_id") REFERENCES "users"("id") ON DELETE RESTRICT,
        CONSTRAINT "fk_auth_req_authorized_by"
          FOREIGN KEY ("authorized_by_id") REFERENCES "users"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_auth_req_number"
      ON "authorization_requests" ("authorization_number")
      WHERE "deleted_at" IS NULL AND "authorization_number" IS NOT NULL;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_auth_req_status_created"
      ON "authorization_requests" ("status", "created_at" DESC)
      WHERE "deleted_at" IS NULL;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_auth_req_module_status"
      ON "authorization_requests" ("module", "status")
      WHERE "deleted_at" IS NULL;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_auth_req_requested_by"
      ON "authorization_requests" ("requested_by_id")
      WHERE "deleted_at" IS NULL;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_auth_req_assigned_authorizer"
      ON "authorization_requests" ("assigned_authorizer_id")
      WHERE "deleted_at" IS NULL;
    `);

    // Permisos de Autorizaciones
    const perms: Array<[string, string, string, string]> = [
      ['autorizaciones:view', 'Consultar solicitudes e historial de autorizaciones', 'autorizaciones', 'view'],
      ['autorizaciones:create', 'Crear solicitudes de autorización para supervisor', 'autorizaciones', 'create'],
      ['autorizaciones:approve', 'Autorizar o rechazar solicitudes pendientes (Supervisor)', 'autorizaciones', 'approve'],
      ['autorizaciones:reassign', 'Reasignar autorizador de solicitudes pendientes', 'autorizaciones', 'reassign'],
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
      WHERE p."name" IN (
        'autorizaciones:view',
        'autorizaciones:create',
        'autorizaciones:approve',
        'autorizaciones:reassign'
      )
        AND p."deleted_at" IS NULL
      ON CONFLICT DO NOTHING;
    `);

    // Menú Autorizaciones
    await queryRunner.query(`
      INSERT INTO "menus" ("label", "icon", "route", "order", "parent_id", "created_by")
      SELECT
        'Autorizaciones',
        'verified_user',
        '/authorizations',
        26,
        (SELECT "parent_id" FROM "menus" WHERE "route" IN ('/configuration', '/users') AND "deleted_at" IS NULL LIMIT 1),
        'system'
      WHERE NOT EXISTS (
        SELECT 1 FROM "menus" WHERE "route" = '/authorizations' AND "deleted_at" IS NULL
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
      WHERE m."route" = '/authorizations' AND m."deleted_at" IS NULL
      ON CONFLICT DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "menu_roles" WHERE "menu_id" IN (SELECT "id" FROM "menus" WHERE "route" = '/authorizations');
    `);
    await queryRunner.query(`DELETE FROM "menus" WHERE "route" = '/authorizations';`);
    await queryRunner.query(`
      DELETE FROM "role_permissions"
      WHERE "permission_id" IN (
        SELECT "id" FROM "permissions"
        WHERE "name" IN (
          'autorizaciones:view',
          'autorizaciones:create',
          'autorizaciones:approve',
          'autorizaciones:reassign'
        )
      );
    `);
    await queryRunner.query(`
      DELETE FROM "permissions"
      WHERE "name" IN (
        'autorizaciones:view',
        'autorizaciones:create',
        'autorizaciones:approve',
        'autorizaciones:reassign'
      );
    `);

    await queryRunner.query(`DROP INDEX IF EXISTS "idx_auth_req_assigned_authorizer";`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_auth_req_requested_by";`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_auth_req_module_status";`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_auth_req_status_created";`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_unique_auth_req_number";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "authorization_requests";`);
  }
}
