import { MigrationInterface, QueryRunner } from 'typeorm';

export class PhaseC3AccountingReportsMenus1734210000000 implements MigrationInterface {
  name = 'PhaseC3AccountingReportsMenus1734210000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO "public"."permissions" ("name", "description", "resource", "action", "created_by")
      VALUES (
        'contabilidad:view_reports',
        'Consultar y exportar Libros Contables y Estados Financieros',
        'contabilidad',
        'view_reports',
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
      WHERE p."name" = 'contabilidad:view_reports' AND p."deleted_at" IS NULL
      ON CONFLICT DO NOTHING;
    `);

    const submenus: Array<[string, string, string, number]> = [
      ['Libros Contables', 'menu_book', '/accounting/books', 7],
      ['Estados Financieros', 'assessment', '/accounting/statements', 8],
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
      WHERE "menu_id" IN (SELECT "id" FROM "public"."menus" WHERE "route" IN ('/accounting/books', '/accounting/statements'));
    `);
    await queryRunner.query(`
      DELETE FROM "public"."menus" WHERE "route" IN ('/accounting/books', '/accounting/statements');
    `);
    await queryRunner.query(`
      DELETE FROM "public"."role_permissions"
      WHERE "permission_id" IN (SELECT "id" FROM "public"."permissions" WHERE "name" = 'contabilidad:view_reports');
    `);
    await queryRunner.query(`
      DELETE FROM "public"."permissions" WHERE "name" = 'contabilidad:view_reports';
    `);
  }
}
