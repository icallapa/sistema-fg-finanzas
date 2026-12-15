import { MigrationInterface, QueryRunner } from 'typeorm';

export class AdminControlsSessionsHolidays1734160000000 implements MigrationInterface {
  name = 'AdminControlsSessionsHolidays1734160000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Parámetros de Sesión Única Concurrente y Horarios de Acceso (Punto 4)
    const configs: Array<[
      string,
      string,
      string,
      string,
      string,
      string,
      boolean,
      boolean,
      number,
      string | null,
    ]> = [
      [
        'security.single_session_policy',
        'REVOKE_PREVIOUS',
        'SELECT',
        'SECURITY',
        'Control de Sesiones Concurrentes',
        'Define el comportamiento cuando un usuario intenta iniciar sesión teniendo ya otra sesión activa.',
        false,
        true,
        18,
        JSON.stringify({
          options: [
            { label: 'Permitir múltiples sesiones', value: 'ALLOW_MULTIPLE' },
            { label: 'Cerrar sesión anterior automáticamente (Sesión única)', value: 'REVOKE_PREVIOUS' },
            { label: 'Bloquear nuevo inicio si ya existe sesión activa', value: 'BLOCK_NEW' },
          ],
        }),
      ],
      [
        'security.enforce_access_schedule',
        'false',
        'BOOLEAN',
        'SECURITY',
        'Restringir acceso por horario laboral',
        'Impide el inicio de sesión fuera del horario y días autorizados (excepto usuarios ADMIN y AUDITOR).',
        false,
        true,
        19,
        JSON.stringify({ icon: 'schedule', color: 'deep-purple' }),
      ],
      [
        'security.access_schedule_start',
        '07:30',
        'STRING',
        'SECURITY',
        'Hora de inicio de acceso permitido (HH:mm)',
        'Hora de apertura de acceso al sistema en formato 24 horas (ej. 07:30).',
        false,
        true,
        20,
        JSON.stringify({ placeholder: '07:30' }),
      ],
      [
        'security.access_schedule_end',
        '19:30',
        'STRING',
        'SECURITY',
        'Hora de fin de acceso permitido (HH:mm)',
        'Hora de cierre de acceso al sistema en formato 24 horas (ej. 19:30).',
        false,
        true,
        21,
        JSON.stringify({ placeholder: '19:30' }),
      ],
      [
        'security.access_schedule_days',
        '1,2,3,4,5',
        'STRING',
        'SECURITY',
        'Días laborales permitidos (0=Dom, 1=Lun ... 6=Sáb)',
        'Lista de días de la semana separados por coma en los que se permite acceso (ej. 1,2,3,4,5 para Lunes a Viernes).',
        false,
        true,
        22,
        JSON.stringify({ placeholder: '1,2,3,4,5' }),
      ],
    ];

    for (const cfg of configs) {
      await queryRunner.query(
        `
          INSERT INTO "configurations" (
            "key", "value", "value_type", "category", "label", "description",
            "is_public", "is_editable", "display_order", "metadata", "created_by"
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, 'system')
          ON CONFLICT ("key") WHERE "deleted_at" IS NULL DO NOTHING;
        `,
        cfg,
      );
    }

    // 2. Tabla de Calendario de Feriados / Días Hábiles (Punto 5)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "holidays" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "holiday_date" date NOT NULL,
        "name" character varying(150) NOT NULL,
        "description" text NULL,
        "scope" character varying(20) NOT NULL DEFAULT 'NATIONAL',
        "branch_id" uuid NULL,
        "is_recurring" boolean NOT NULL DEFAULT false,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_holidays_branch"
          FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_holidays_date_active"
      ON "holidays" ("holiday_date", "is_active")
      WHERE "deleted_at" IS NULL;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_holidays_branch_id"
      ON "holidays" ("branch_id")
      WHERE "deleted_at" IS NULL;
    `);

    // Semilla inicial de feriados nacionales fijos (Bolivia)
    const defaultHolidays: Array<[string, string, string]> = [
      ['2026-01-01', 'Año Nuevo', 'Feriado nacional fijo'],
      ['2026-05-01', 'Día del Trabajo', 'Feriado nacional fijo'],
      ['2026-08-06', 'Día de la Independencia de Bolivia', 'Feriado nacional fijo'],
      ['2026-12-25', 'Navidad', 'Feriado nacional fijo'],
    ];

    for (const [dateStr, name, desc] of defaultHolidays) {
      await queryRunner.query(
        `
          INSERT INTO "holidays" ("holiday_date", "name", "description", "scope", "is_recurring", "is_active", "created_by")
          SELECT $1::date, $2::varchar, $3::text, 'NATIONAL', true, true, 'system'
          WHERE NOT EXISTS (
            SELECT 1 FROM "holidays"
            WHERE "holiday_date" = $1::date AND "name" = $2::varchar AND "deleted_at" IS NULL
          );
        `,
        [dateStr, name, desc],
      );
    }

    // 3. Permisos de Feriados y Sesiones Administrativas (Puntos 5 y 6)
    const perms: Array<[string, string, string, string]> = [
      ['feriados:view', 'Consultar calendario de feriados y días hábiles', 'feriados', 'view'],
      ['feriados:create', 'Registrar feriados en el calendario', 'feriados', 'create'],
      ['feriados:update', 'Editar feriados del calendario', 'feriados', 'update'],
      ['feriados:delete', 'Eliminar feriados del calendario', 'feriados', 'delete'],
      ['sesiones:view', 'Monitorear sesiones activas de todos los usuarios', 'sesiones', 'view'],
      ['sesiones:revoke', 'Revocar/expulsar sesiones activas de cualquier usuario', 'sesiones', 'revoke'],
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
        'feriados:view', 'feriados:create', 'feriados:update', 'feriados:delete',
        'sesiones:view', 'sesiones:revoke'
      )
        AND p."deleted_at" IS NULL
      ON CONFLICT DO NOTHING;
    `);

    // 4. Menús Feriados (/holidays) y Sesiones Activas (/admin-sessions)
    const menus: Array<[string, string, string, number]> = [
      ['Feriados', 'event_busy', '/holidays', 27],
      ['Sesiones Activas', 'devices', '/admin-sessions', 28],
    ];

    for (const [label, icon, route, order] of menus) {
      await queryRunner.query(
        `
          INSERT INTO "menus" ("label", "icon", "route", "order", "parent_id", "created_by")
          SELECT
            $1::varchar, $2::varchar, $3::varchar, $4::int,
            (SELECT "parent_id" FROM "menus" WHERE "route" IN ('/configuration', '/users') AND "deleted_at" IS NULL LIMIT 1),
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
          WHERE m."route" = $1 AND m."deleted_at" IS NULL
          ON CONFLICT DO NOTHING;
        `,
        [route],
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "menu_roles"
      WHERE "menu_id" IN (SELECT "id" FROM "menus" WHERE "route" IN ('/holidays', '/admin-sessions'));
    `);
    await queryRunner.query(`DELETE FROM "menus" WHERE "route" IN ('/holidays', '/admin-sessions');`);

    await queryRunner.query(`
      DELETE FROM "role_permissions"
      WHERE "permission_id" IN (
        SELECT "id" FROM "permissions"
        WHERE "name" IN (
          'feriados:view', 'feriados:create', 'feriados:update', 'feriados:delete',
          'sesiones:view', 'sesiones:revoke'
        )
      );
    `);
    await queryRunner.query(`
      DELETE FROM "permissions"
      WHERE "name" IN (
        'feriados:view', 'feriados:create', 'feriados:update', 'feriados:delete',
        'sesiones:view', 'sesiones:revoke'
      );
    `);

    await queryRunner.query(`DROP INDEX IF EXISTS "idx_holidays_branch_id";`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_holidays_date_active";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "holidays";`);

    await queryRunner.query(`
      DELETE FROM "configurations"
      WHERE "key" IN (
        'security.single_session_policy',
        'security.enforce_access_schedule',
        'security.access_schedule_start',
        'security.access_schedule_end',
        'security.access_schedule_days'
      );
    `);
  }
}
