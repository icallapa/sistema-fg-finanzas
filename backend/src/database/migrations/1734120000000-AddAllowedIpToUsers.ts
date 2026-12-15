import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAllowedIpToUsers1734120000000 implements MigrationInterface {
  name = 'AddAllowedIpToUsers1734120000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "users"
      ADD COLUMN IF NOT EXISTS "allowed_ip" character varying(45) NULL;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_user_allowed_ip"
      ON "users" ("allowed_ip")
      WHERE "deleted_at" IS NULL AND "allowed_ip" IS NOT NULL;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "idx_user_allowed_ip";
    `);

    await queryRunner.query(`
      ALTER TABLE "users"
      DROP COLUMN IF EXISTS "allowed_ip";
    `);
  }
}
