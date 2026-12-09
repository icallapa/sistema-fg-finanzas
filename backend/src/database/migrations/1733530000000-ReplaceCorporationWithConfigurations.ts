import { MigrationInterface, QueryRunner } from 'typeorm';

export class ReplaceCorporationWithConfigurations1733530000000 implements MigrationInterface {
  name = 'ReplaceCorporationWithConfigurations1733530000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "configurations" (
        "id" uuid NOT NULL DEFAULT uuidv7(),
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMPTZ NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        "key" character varying(100) NOT NULL,
        "value" text NULL,
        "value_type" character varying(20) NOT NULL,
        "category" character varying(50) NOT NULL,
        "label" character varying(150) NOT NULL,
        "description" text NULL,
        "is_public" boolean NOT NULL DEFAULT false,
        "is_editable" boolean NOT NULL DEFAULT true,
        "display_order" integer NOT NULL DEFAULT 0,
        "metadata" jsonb NULL,
        CONSTRAINT "pk_configurations_id" PRIMARY KEY ("id")
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_configurations_key"
      ON "configurations" ("key")
      WHERE "deleted_at" IS NULL;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_configurations_category"
      ON "configurations" ("category")
      WHERE "deleted_at" IS NULL;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_configurations_is_public"
      ON "configurations" ("is_public")
      WHERE "deleted_at" IS NULL;
    `);

    const hasCorporationTable = await queryRunner.hasTable('corporation');
    let corpRow: Record<string, unknown> | undefined;

    if (hasCorporationTable) {
      const rows: Record<string, unknown>[] = await queryRunner.query(`
        SELECT *
        FROM "corporation"
        WHERE "deleted_at" IS NULL
        ORDER BY "created_at" ASC
        LIMIT 1;
      `);
      corpRow = rows[0];
    }

    const strVal = (val: unknown, fallback: string | null = null): string | null => {
      if (val === undefined || val === null) return fallback;
      return String(val);
    };

    const boolVal = (val: unknown, fallback = false): string => {
      if (typeof val === 'boolean') return val ? 'true' : 'false';
      return fallback ? 'true' : 'false';
    };

    const jsonVal = (val: unknown): string | null => {
      if (val === undefined || val === null) return null;
      return typeof val === 'string' ? val : JSON.stringify(val);
    };

    const supportEmailDefault = strVal(corpRow?.email, 'soporte@empresa.com');

    const seedRows: Array<{
      key: string;
      value: string | null;
      valueType: string;
      category: string;
      label: string;
      description: string;
      isPublic: boolean;
      isEditable: boolean;
      displayOrder: number;
      metadata: Record<string, unknown> | null;
    }> = [
      {
        key: 'corp.name',
        value: strVal(corpRow?.name, 'Mi Empresa'),
        valueType: 'STRING',
        category: 'GENERAL',
        label: 'Razón Social / Nombre de la Empresa',
        description: 'Nombre oficial de la organización mostrado en encabezados, pie de página y reportes.',
        isPublic: true,
        isEditable: true,
        displayOrder: 1,
        metadata: { maxLength: 255, placeholder: 'Ej. Finanza Group S.R.L.' },
      },
      {
        key: 'corp.nit',
        value: strVal(corpRow?.nit, ''),
        valueType: 'STRING',
        category: 'GENERAL',
        label: 'NIT / Identificación Tributaria',
        description: 'Número de identificación tributaria de la empresa.',
        isPublic: false,
        isEditable: true,
        displayOrder: 2,
        metadata: { maxLength: 50, placeholder: 'Ej. 4002877045' },
      },
      {
        key: 'corp.address',
        value: strVal(corpRow?.address, ''),
        valueType: 'STRING',
        category: 'GENERAL',
        label: 'Dirección Fiscal',
        description: 'Dirección física principal de la empresa.',
        isPublic: false,
        isEditable: true,
        displayOrder: 3,
        metadata: { placeholder: 'Av. Principal #123' },
      },
      {
        key: 'corp.phone',
        value: strVal(corpRow?.phone, ''),
        valueType: 'STRING',
        category: 'GENERAL',
        label: 'Teléfono de Contacto',
        description: 'Teléfonos corporativos de referencia.',
        isPublic: false,
        isEditable: true,
        displayOrder: 4,
        metadata: { maxLength: 50, placeholder: '70000000' },
      },
      {
        key: 'corp.email',
        value: strVal(corpRow?.email, ''),
        valueType: 'EMAIL',
        category: 'GENERAL',
        label: 'Correo Corporativo',
        description: 'Dirección de correo electrónico institucional.',
        isPublic: false,
        isEditable: true,
        displayOrder: 5,
        metadata: { maxLength: 100, placeholder: 'contacto@empresa.com' },
      },
      {
        key: 'corp.support_email',
        value: supportEmailDefault,
        valueType: 'EMAIL',
        category: 'GENERAL',
        label: 'Correo de Soporte Técnico',
        description: 'Correo de asistencia mostrado en el pie de las pantallas de autenticación.',
        isPublic: true,
        isEditable: true,
        displayOrder: 6,
        metadata: { maxLength: 100, placeholder: 'soporte@empresa.com' },
      },
      {
        key: 'system.name',
        value: 'ERP Corporativo',
        valueType: 'STRING',
        category: 'GENERAL',
        label: 'Nombre del Sistema',
        description: 'Etiqueta principal del sistema mostrada en el encabezado de autenticación.',
        isPublic: true,
        isEditable: true,
        displayOrder: 7,
        metadata: { maxLength: 100, placeholder: 'Nombre del sistema' },
      },
      {
        key: 'system.description',
        value: 'Plataforma de Gestión y Seguridad',
        valueType: 'STRING',
        category: 'GENERAL',
        label: 'Descripción del Sistema',
        description: 'Subtítulo descriptivo mostrado bajo el nombre del sistema en el login.',
        isPublic: true,
        isEditable: true,
        displayOrder: 8,
        metadata: { maxLength: 150, placeholder: 'Descripción corta del sistema' },
      },
      {
        key: 'corp.logo_url',
        value: strVal(corpRow?.logo_url, null),
        valueType: 'IMAGE',
        category: 'GENERAL',
        label: 'Logo Corporativo',
        description: 'Logotipo institucional utilizado en la barra superior, autenticación y reportes PDF.',
        isPublic: true,
        isEditable: true,
        displayOrder: 9,
        metadata: { maxSizeMb: 2 },
      },
      {
        key: 'ui.primary_color',
        value: strVal(corpRow?.primary_color, '#1976D2'),
        valueType: 'COLOR',
        category: 'APPEARANCE',
        label: 'Color Primario',
        description: 'Color principal de identidad visual de la plataforma.',
        isPublic: true,
        isEditable: true,
        displayOrder: 1,
        metadata: null,
      },
      {
        key: 'ui.secondary_color',
        value: strVal(corpRow?.secondary_color, '#26A69A'),
        valueType: 'COLOR',
        category: 'APPEARANCE',
        label: 'Color Secundario',
        description: 'Color de acento secundario para controles y elementos destacados.',
        isPublic: true,
        isEditable: true,
        displayOrder: 2,
        metadata: null,
      },
      {
        key: 'auth.allow_external_auth',
        value: boolVal(corpRow?.allow_external_auth, false),
        valueType: 'BOOLEAN',
        category: 'SECURITY',
        label: 'Inicio de Sesión con Google / OAuth',
        description: 'Permite a los usuarios autenticarse mediante proveedores externos como Google Workspace.',
        isPublic: true,
        isEditable: true,
        displayOrder: 1,
        metadata: { exclusiveGroup: 'auth_method', icon: 'public', color: 'blue' },
      },
      {
        key: 'auth.enable_two_factor',
        value: boolVal(corpRow?.enable_two_factor, false),
        valueType: 'BOOLEAN',
        category: 'SECURITY',
        label: 'Doble Factor (2FA)',
        description: 'Exigir un código de seguridad adicional enviado al correo electrónico.',
        isPublic: true,
        isEditable: true,
        displayOrder: 2,
        metadata: { exclusiveGroup: 'auth_method', icon: 'vibration', color: 'orange' },
      },
      {
        key: 'auth.enable_qr_auth',
        value: boolVal(corpRow?.enable_qr_auth, false),
        valueType: 'BOOLEAN',
        category: 'SECURITY',
        label: 'Autenticación por Código QR',
        description: 'Habilitar el inicio de sesión rápido escaneando un código QR desde dispositivo autorizado.',
        isPublic: true,
        isEditable: true,
        displayOrder: 3,
        metadata: { exclusiveGroup: 'auth_method', icon: 'qr_code_2', color: 'positive' },
      },
      {
        key: 'auth.enable_email_otp',
        value: boolVal(corpRow?.enable_email_otp, false),
        valueType: 'BOOLEAN',
        category: 'SECURITY',
        label: 'Autenticación por Correo (OTP)',
        description: 'Enviar siempre un código temporal de un solo uso por correo electrónico al iniciar sesión.',
        isPublic: true,
        isEditable: true,
        displayOrder: 4,
        metadata: { exclusiveGroup: 'auth_method', icon: 'mail', color: 'purple' },
      },
      {
        key: 'auth.external_auth_config',
        value: jsonVal(corpRow?.external_auth_config),
        valueType: 'JSON',
        category: 'SECURITY',
        label: 'Configuración Proveedor Externo (JSON)',
        description: 'Parámetros internos para proveedores OAuth externos (no expuesto públicamente).',
        isPublic: false,
        isEditable: true,
        displayOrder: 5,
        metadata: null,
      },
    ];

    for (const row of seedRows) {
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
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
          ON CONFLICT ("key") WHERE "deleted_at" IS NULL DO NOTHING;
        `,
        [
          row.key,
          row.value,
          row.valueType,
          row.category,
          row.label,
          row.description,
          row.isPublic,
          row.isEditable,
          row.displayOrder,
          row.metadata ? JSON.stringify(row.metadata) : null,
          strVal(corpRow?.created_by, 'system'),
        ],
      );
    }

    if (hasCorporationTable) {
      await queryRunner.query(`DROP TABLE "corporation";`);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "corporation" (
        "id" uuid NOT NULL DEFAULT uuidv7(),
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMPTZ NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL,
        "name" character varying(255) NOT NULL DEFAULT 'Mi Empresa',
        "nit" character varying(50) NULL,
        "address" text NULL,
        "phone" character varying(50) NULL,
        "email" character varying(100) NULL,
        "logo_url" text NULL,
        "primary_color" character varying(20) NOT NULL DEFAULT '#1976D2',
        "secondary_color" character varying(20) NOT NULL DEFAULT '#26A69A',
        "allow_external_auth" boolean NOT NULL DEFAULT false,
        "external_auth_config" jsonb NULL,
        "enable_two_factor" boolean NOT NULL DEFAULT false,
        "enable_qr_auth" boolean NOT NULL DEFAULT false,
        "enable_email_otp" boolean NOT NULL DEFAULT false,
        "is_active" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_corporation_id" PRIMARY KEY ("id")
      );
    `);

    const rows: Array<{ key: string; value: string | null }> = await queryRunner.query(`
      SELECT "key", "value"
      FROM "configurations"
      WHERE "deleted_at" IS NULL;
    `);

    const map = new Map<string, string | null>(rows.map((r) => [r.key, r.value]));

    await queryRunner.query(
      `
        INSERT INTO "corporation" (
          "name",
          "nit",
          "address",
          "phone",
          "email",
          "logo_url",
          "primary_color",
          "secondary_color",
          "allow_external_auth",
          "external_auth_config",
          "enable_two_factor",
          "enable_qr_auth",
          "enable_email_otp",
          "is_active"
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, true);
      `,
      [
        map.get('corp.name') || 'Mi Empresa',
        map.get('corp.nit') || null,
        map.get('corp.address') || null,
        map.get('corp.phone') || null,
        map.get('corp.email') || null,
        map.get('corp.logo_url') || null,
        map.get('ui.primary_color') || '#1976D2',
        map.get('ui.secondary_color') || '#26A69A',
        map.get('auth.allow_external_auth') === 'true',
        map.get('auth.external_auth_config') ? JSON.parse(map.get('auth.external_auth_config') as string) : null,
        map.get('auth.enable_two_factor') === 'true',
        map.get('auth.enable_qr_auth') === 'true',
        map.get('auth.enable_email_otp') === 'true',
      ],
    );

    await queryRunner.query(`DROP INDEX IF EXISTS "idx_configurations_is_public";`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_configurations_category";`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_unique_configurations_key";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "configurations";`);
  }
}
