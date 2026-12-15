import { MigrationInterface, QueryRunner } from 'typeorm';

export class Phase1BankingSecurity1734130000000 implements MigrationInterface {
  name = 'Phase1BankingSecurity1734130000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Columnas de bloqueo y control de intentos fallidos en users
    await queryRunner.query(`
      ALTER TABLE "users"
      ADD COLUMN IF NOT EXISTS "failed_login_attempts" integer NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS "is_locked" boolean NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS "locked_at" timestamptz NULL,
      ADD COLUMN IF NOT EXISTS "locked_reason" text NULL;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_users_is_locked"
      ON "users" ("is_locked")
      WHERE "deleted_at" IS NULL AND "is_locked" = true;
    `);

    // 2. Seguimiento de actividad de sesión para expiración por inactividad (Regla 105)
    await queryRunner.query(`
      ALTER TABLE "auth_sessions"
      ADD COLUMN IF NOT EXISTS "last_activity_at" timestamptz NOT NULL DEFAULT NOW();
    `);

    // 3. Historial de contraseñas de usuarios (Regla 104)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "user_password_histories" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "user_id" uuid NOT NULL,
        "password_hash" character varying(255) NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_user_password_histories_user"
          FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_user_password_histories_user_created"
      ON "user_password_histories" ("user_id", "created_at" DESC)
      WHERE "deleted_at" IS NULL;
    `);

    // 4. Historial de cambios de estado de usuario (Reportes 2.7 y 2.8)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "user_status_histories" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "user_id" uuid NOT NULL,
        "previous_status" character varying(30) NOT NULL,
        "new_status" character varying(30) NOT NULL,
        "reason" text NULL,
        "changed_by_user_id" uuid NULL,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        CONSTRAINT "fk_user_status_histories_user"
          FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_user_status_histories_user_created"
      ON "user_status_histories" ("user_id", "created_at" DESC)
      WHERE "deleted_at" IS NULL;
    `);

    // 5. Semilla de Reglas de Seguridad (100-106 + restricción IP) y parámetros SMTP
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
        'security.enforce_ip_restriction',
        'true',
        'BOOLEAN',
        'SECURITY',
        'Restricción estricta por IP autorizada',
        'Valida que el usuario inicie sesión únicamente desde su dirección IP autorizada (si tiene una asignada).',
        false,
        true,
        10,
        JSON.stringify({ icon: 'lan', color: 'teal' }),
      ],
      [
        'security.password_expiration_days',
        '90',
        'NUMBER',
        'SECURITY',
        'Regla 100 — Expiración de claves (días)',
        'Número de días de vigencia de la contraseña antes de exigir cambio obligatorio (0 = sin expiración).',
        false,
        true,
        11,
        JSON.stringify({ placeholder: '90' }),
      ],
      [
        'security.password_min_length',
        '8',
        'NUMBER',
        'SECURITY',
        'Regla 101 — Longitud mínima de clave',
        'Cantidad mínima de caracteres requeridos para las contraseñas de usuario.',
        true,
        true,
        12,
        JSON.stringify({ placeholder: '8' }),
      ],
      [
        'security.password_require_complexity',
        'true',
        'BOOLEAN',
        'SECURITY',
        'Regla 102 — Clave compleja (mayúsculas, minúsculas y números/símbolos)',
        'Exige que toda contraseña combine letras mayúsculas, minúsculas y al menos un número o carácter especial.',
        true,
        true,
        13,
        JSON.stringify({ icon: 'password', color: 'primary' }),
      ],
      [
        'security.password_diff_from_username',
        'true',
        'BOOLEAN',
        'SECURITY',
        'Regla 103 — Clave diferente al usuario',
        'Impide que la contraseña coincida o contenga el nombre de usuario o el correo electrónico.',
        false,
        true,
        14,
        JSON.stringify({ icon: 'no_accounts', color: 'indigo' }),
      ],
      [
        'security.password_history_count',
        '4',
        'NUMBER',
        'SECURITY',
        'Regla 104 — No permite claves repetidas (historial)',
        'Cantidad de contraseñas anteriores que el usuario no puede volver a utilizar (0 = desactivado).',
        false,
        true,
        15,
        JSON.stringify({ placeholder: '4' }),
      ],
      [
        'security.session_inactivity_minutes',
        '15',
        'NUMBER',
        'SECURITY',
        'Regla 105 — Expira sesión por inactividad (minutos)',
        'Tiempo máximo de inactividad en minutos antes de cerrar automáticamente la sesión (0 = desactivado).',
        true,
        true,
        16,
        JSON.stringify({ placeholder: '15' }),
      ],
      [
        'security.max_failed_login_attempts',
        '6',
        'NUMBER',
        'SECURITY',
        'Regla 106 — Bloquear usuario por intentos fallidos',
        'Número máximo de intentos fallidos consecutivos antes de bloquear automáticamente la cuenta (0 = desactivado).',
        false,
        true,
        17,
        JSON.stringify({ placeholder: '6' }),
      ],
      [
        'mail.smtp_host',
        '',
        'STRING',
        'MAIL',
        'Servidor SMTP',
        'Dirección del servidor de correo saliente SMTP (ej. smtp.gmail.com o mail.entidad.bo).',
        false,
        true,
        1,
        JSON.stringify({ placeholder: 'smtp.ejemplo.com' }),
      ],
      [
        'mail.smtp_security',
        'tls',
        'SELECT',
        'MAIL',
        'Seguridad de Puerto SMTP',
        'Protocolo de cifrado del servidor SMTP (usualmente TLS → 587, SSL → 465, Sin seguridad → 25).',
        false,
        true,
        2,
        JSON.stringify({
          options: [
            { label: 'TLS / STARTTLS (Puerto 587)', value: 'tls' },
            { label: 'SSL / TLS Implícito (Puerto 465)', value: 'ssl' },
            { label: 'Sin cifrado (Puerto 25)', value: 'none' },
          ],
        }),
      ],
      [
        'mail.smtp_port',
        '587',
        'NUMBER',
        'MAIL',
        'Puerto SMTP',
        'Puerto de salida del servidor SMTP.',
        false,
        true,
        3,
        JSON.stringify({ placeholder: '587' }),
      ],
      [
        'mail.smtp_user',
        '',
        'STRING',
        'MAIL',
        'Usuario SMTP',
        'Cuenta o usuario autenticado en el servidor SMTP.',
        false,
        true,
        4,
        JSON.stringify({ placeholder: 'notificaciones@entidad.bo' }),
      ],
      [
        'mail.smtp_password',
        '',
        'STRING',
        'MAIL',
        'Contraseña SMTP',
        'Contraseña o clave de aplicación de la cuenta SMTP.',
        false,
        true,
        5,
        JSON.stringify({ isSecret: true, placeholder: '••••••••' }),
      ],
      [
        'mail.from_email',
        '',
        'EMAIL',
        'MAIL',
        'Correo de envío (DE)',
        'Dirección remitente visible en los correos enviados por el sistema.',
        false,
        true,
        6,
        JSON.stringify({ placeholder: 'no-reply@entidad.bo' }),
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
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "configurations"
      WHERE "key" IN (
        'security.enforce_ip_restriction',
        'security.password_expiration_days',
        'security.password_min_length',
        'security.password_require_complexity',
        'security.password_diff_from_username',
        'security.password_history_count',
        'security.session_inactivity_minutes',
        'security.max_failed_login_attempts',
        'mail.smtp_host',
        'mail.smtp_security',
        'mail.smtp_port',
        'mail.smtp_user',
        'mail.smtp_password',
        'mail.from_email'
      );
    `);

    await queryRunner.query(`DROP INDEX IF EXISTS "idx_user_status_histories_user_created";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "user_status_histories";`);

    await queryRunner.query(`DROP INDEX IF EXISTS "idx_user_password_histories_user_created";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "user_password_histories";`);

    await queryRunner.query(`
      ALTER TABLE "auth_sessions"
      DROP COLUMN IF EXISTS "last_activity_at";
    `);

    await queryRunner.query(`DROP INDEX IF EXISTS "idx_users_is_locked";`);
    await queryRunner.query(`
      ALTER TABLE "users"
      DROP COLUMN IF EXISTS "locked_reason",
      DROP COLUMN IF EXISTS "locked_at",
      DROP COLUMN IF EXISTS "is_locked",
      DROP COLUMN IF EXISTS "failed_login_attempts";
    `);
  }
}
