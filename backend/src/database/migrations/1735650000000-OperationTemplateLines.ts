import { MigrationInterface, QueryRunner } from 'typeorm';

export class OperationTemplateLines1735650000000 implements MigrationInterface {
  name = 'OperationTemplateLines1735650000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE contabilidad.accounting_operation_templates
      ADD COLUMN IF NOT EXISTS currency_code VARCHAR(10) NOT NULL DEFAULT 'BOB';
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS contabilidad.accounting_operation_template_lines (
        id UUID NOT NULL DEFAULT gen_random_uuid(),
        template_id UUID NOT NULL,
        line_number INTEGER NOT NULL,
        side VARCHAR(10) NOT NULL CHECK (side IN ('DEBIT', 'CREDIT')),
        account_id UUID NOT NULL,
        amount_concept VARCHAR(30) NOT NULL DEFAULT 'TOTAL',
        percentage NUMERIC(5,2) NOT NULL DEFAULT 100.00,
        analysis_concept_id UUID NULL,
        line_gloss TEXT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMPTZ NULL,
        created_by VARCHAR(100) NULL,
        updated_by VARCHAR(100) NULL,
        deleted_by VARCHAR(100) NULL,
        CONSTRAINT accounting_operation_template_lines_pkey PRIMARY KEY (id),
        CONSTRAINT fk_op_tpl_lines_template FOREIGN KEY (template_id) REFERENCES contabilidad.accounting_operation_templates(id) ON DELETE RESTRICT,
        CONSTRAINT fk_op_tpl_lines_account FOREIGN KEY (account_id) REFERENCES contabilidad.accounts(id) ON DELETE RESTRICT,
        CONSTRAINT fk_op_tpl_lines_analysis FOREIGN KEY (analysis_concept_id) REFERENCES contabilidad.analysis_concepts(id) ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_op_tpl_lines_template_id
      ON contabilidad.accounting_operation_template_lines (template_id)
      WHERE deleted_at IS NULL;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS contabilidad.idx_op_tpl_lines_template_id;`);
    await queryRunner.query(`DROP TABLE IF EXISTS contabilidad.accounting_operation_template_lines;`);
    await queryRunner.query(`
      ALTER TABLE contabilidad.accounting_operation_templates
      DROP COLUMN IF EXISTS currency_code;
    `);
  }
}
