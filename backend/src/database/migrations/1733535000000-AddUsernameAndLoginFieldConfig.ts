import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUsernameAndLoginFieldConfig1733535000000 implements MigrationInterface {
  name = 'AddUsernameAndLoginFieldConfig1733535000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "users"
      ADD COLUMN IF NOT EXISTS "username" character varying(50);
    `);

    const existingUsers: Array<{ id: string; email: string; username: string | null }> =
      await queryRunner.query(`
        SELECT "id", "email", "username"
        FROM "users"
        ORDER BY "created_at" ASC;
      `);

    const usedUsernames = new Set<string>();
    for (const u of existingUsers) {
      if (u.username && u.username.trim()) {
        usedUsernames.add(u.username.trim().toLowerCase());
      }
    }

    for (const u of existingUsers) {
      if (u.username && u.username.trim()) {
        continue;
      }

      const emailLocal = (u.email.split('@')[0] || 'user')
        .toLowerCase()
        .replace(/[^a-z0-9._-]/g, '');
      const base = (emailLocal.length >= 3 ? emailLocal : `user_${emailLocal}`).slice(0, 42);

      let candidate = base;
      let suffix = 2;
      while (usedUsernames.has(candidate)) {
        candidate = `${base}_${suffix}`;
        suffix += 1;
      }

      usedUsernames.add(candidate);
      await queryRunner.query(
        `UPDATE "users" SET "username" = $1 WHERE "id" = $2;`,
        [candidate, u.id],
      );
    }

    await queryRunner.query(`
      ALTER TABLE "users"
      ALTER COLUMN "username" SET NOT NULL;
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_user_username_unique"
      ON "users" ("username")
      WHERE "deleted_at" IS NULL;
    `);

    const loginFieldMetadata = JSON.stringify({
      options: [
        { label: 'Correo Electrónico', value: 'EMAIL' },
        { label: 'Nombre de Usuario (Username)', value: 'USERNAME' },
        { label: 'Ambos (Correo o Username)', value: 'BOTH' },
      ],
    });

    await queryRunner.query(
      `
        INSERT INTO "configurations" (
          "key",
          "value",
          "value_type",
          "category",
          "label",
          "description",
          "is_public",
          "is_editable",
          "display_order",
          "metadata",
          "created_by"
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11)
        ON CONFLICT ("key") WHERE "deleted_at" IS NULL DO NOTHING;
      `,
      [
        'auth.login_field',
        'EMAIL',
        'SELECT',
        'SECURITY',
        'Identificador de Inicio de Sesión',
        'Define si los usuarios inician sesión con su correo electrónico, su nombre de usuario (username) o cualquiera de los dos.',
        true,
        true,
        0,
        loginFieldMetadata,
        'system',
      ],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "configurations" WHERE "key" = 'auth.login_field';
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS "idx_user_username_unique";
    `);

    await queryRunner.query(`
      ALTER TABLE "users"
      DROP COLUMN IF EXISTS "username";
    `);
  }
}
