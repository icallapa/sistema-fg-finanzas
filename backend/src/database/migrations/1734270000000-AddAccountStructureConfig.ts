import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAccountStructureConfig1734270000000 implements MigrationInterface {
  name = 'AddAccountStructureConfig1734270000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "contabilidad"."account_structure_levels" (
        "id" uuid PRIMARY KEY DEFAULT uuidv7(),
        "level" integer NOT NULL,
        "name" character varying(100) NOT NULL,
        "segment_digits" integer NOT NULL,
        "cumulative_length" integer NOT NULL,
        "default_type" character varying(20) NOT NULL DEFAULT 'TITLE',
        "example_code" character varying(30) NULL,
        "example_name" character varying(150) NULL,
        "created_at" timestamptz NOT NULL DEFAULT NOW(),
        "updated_at" timestamptz NOT NULL DEFAULT NOW(),
        "deleted_at" timestamptz NULL,
        "created_by" character varying(50) NULL,
        "updated_by" character varying(50) NULL,
        "deleted_by" character varying(50) NULL
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_account_structure_level"
      ON "contabilidad"."account_structure_levels" ("level")
      WHERE "deleted_at" IS NULL;
    `);

    const defaultLevels: Array<[number, string, number, number, string, string, string]> = [
      [1, 'Grupo', 1, 1, 'TITLE', '1', 'ACTIVO'],
      [2, 'Rubro', 1, 2, 'TITLE', '11', 'ACTIVO CORRIENTE'],
      [3, 'Subrubro', 1, 3, 'TITLE', '111', 'ACTIVO DISPONIBLE'],
      [4, 'Cuenta Mayor', 2, 5, 'TITLE', '11101', 'CAJA'],
      [5, 'Analítica', 2, 7, 'MOVEMENT', '1110101', 'Caja Moneda Nacional'],
    ];

    for (const [level, name, segDigits, cumLen, defType, exCode, exName] of defaultLevels) {
      await queryRunner.query(
        `
        INSERT INTO "contabilidad"."account_structure_levels" (
          "level", "name", "segment_digits", "cumulative_length",
          "default_type", "example_code", "example_name", "created_by"
        )
        VALUES ($1::int, $2::varchar, $3::int, $4::int, $5::varchar, $6::varchar, $7::varchar, 'system')
        ON CONFLICT ("level") WHERE "deleted_at" IS NULL DO NOTHING;
        `,
        [level, name, segDigits, cumLen, defType, exCode, exName],
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "contabilidad"."account_structure_levels";`);
  }
}
