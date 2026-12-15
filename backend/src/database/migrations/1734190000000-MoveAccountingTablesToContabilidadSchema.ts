import { MigrationInterface, QueryRunner } from 'typeorm';

const ACCOUNTING_TABLES = [
  'currencies',
  'exchange_rates',
  'fiscal_years',
  'accounting_periods',
  'voucher_types',
  'analysis_types',
  'analysis_concepts',
  'accounts',
];

export class MoveAccountingTablesToContabilidadSchema1734190000000 implements MigrationInterface {
  name = 'MoveAccountingTablesToContabilidadSchema1734190000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "contabilidad";`);

    for (const table of ACCOUNTING_TABLES) {
      await queryRunner.query(`
        DO $$
        BEGIN
          IF EXISTS (
            SELECT 1 FROM information_schema.tables
            WHERE table_schema = 'public' AND table_name = '${table}'
          ) THEN
            ALTER TABLE "public"."${table}" SET SCHEMA "contabilidad";
          END IF;
        END $$;
      `);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    for (const table of ACCOUNTING_TABLES) {
      await queryRunner.query(`
        DO $$
        BEGIN
          IF EXISTS (
            SELECT 1 FROM information_schema.tables
            WHERE table_schema = 'contabilidad' AND table_name = '${table}'
          ) THEN
            ALTER TABLE "contabilidad"."${table}" SET SCHEMA "public";
          END IF;
        END $$;
      `);
    }
  }
}
