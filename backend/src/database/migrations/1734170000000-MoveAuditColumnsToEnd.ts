import { MigrationInterface, QueryRunner } from 'typeorm';

const AUDIT_COLUMNS = [
  'created_at',
  'updated_at',
  'deleted_at',
  'created_by',
  'updated_by',
  'deleted_by',
];

const TARGET_TABLES = [
  'audit_logs',
  'auth_sessions',
  'configurations',
  'menus',
  'permissions',
  'qr_sessions',
  'roles',
  'users',
];

interface ColumnDef {
  attname: string;
  data_type: string;
  attnotnull: boolean;
  default_expr: string | null;
}

interface ConstraintDef {
  tbl: string;
  conname: string;
  contype: string;
  def: string;
}

interface IndexDef {
  indexdef: string;
}

export class MoveAuditColumnsToEnd1734170000000 implements MigrationInterface {
  name = 'MoveAuditColumnsToEnd1734170000000';

  private quoteIdent(ident: string): string {
    return `"${ident.replace(/"/g, '""')}"`;
  }

  private async reorderTable(
    queryRunner: QueryRunner,
    tableName: string,
    auditAtEnd: boolean,
  ): Promise<void> {
    const columns: ColumnDef[] = await queryRunner.query(
      `
        SELECT
          a.attname,
          pg_catalog.format_type(a.atttypid, a.atttypmod) AS data_type,
          a.attnotnull,
          pg_catalog.pg_get_expr(ad.adbin, ad.adrelid) AS default_expr
        FROM pg_catalog.pg_attribute a
        LEFT JOIN pg_catalog.pg_attrdef ad
          ON a.attrelid = ad.adrelid AND a.attnum = ad.adnum
        WHERE a.attrelid = $1::regclass
          AND a.attnum > 0
          AND NOT a.attisdropped
        ORDER BY a.attnum ASC;
      `,
      [`public.${this.quoteIdent(tableName)}`],
    );

    if (columns.length === 0) return;

    const idCol = columns.find((c) => c.attname === 'id');
    const auditCols = AUDIT_COLUMNS.map((name) => columns.find((c) => c.attname === name)).filter(
      (c): c is ColumnDef => Boolean(c),
    );
    const businessCols = columns.filter(
      (c) => c.attname !== 'id' && !AUDIT_COLUMNS.includes(c.attname),
    );

    const orderedCols: ColumnDef[] = auditAtEnd
      ? [...(idCol ? [idCol] : []), ...businessCols, ...auditCols]
      : [...(idCol ? [idCol] : []), ...auditCols, ...businessCols];

    const currentOrder = columns.map((c) => c.attname).join(',');
    const targetOrder = orderedCols.map((c) => c.attname).join(',');
    if (currentOrder === targetOrder) {
      return;
    }

    // 1. Guardar FKs entrantes desde OTRAS tablas hacia tableName
    const incomingFks: ConstraintDef[] = await queryRunner.query(
      `
        SELECT
          conrelid::regclass::text AS tbl,
          conname,
          contype,
          pg_get_constraintdef(oid) AS def
        FROM pg_constraint
        WHERE connamespace = 'public'::regnamespace
          AND contype = 'f'
          AND confrelid = $1::regclass
          AND conrelid <> $1::regclass;
      `,
      [`public.${this.quoteIdent(tableName)}`],
    );

    // 2. Guardar constraints propios de tableName (PK, UNIQUE, CHECK, FK salientes y self-FK)
    const ownConstraints: ConstraintDef[] = await queryRunner.query(
      `
        SELECT
          conrelid::regclass::text AS tbl,
          conname,
          contype,
          pg_get_constraintdef(oid) AS def
        FROM pg_constraint
        WHERE connamespace = 'public'::regnamespace
          AND conrelid = $1::regclass
          AND contype IN ('p', 'u', 'c', 'f')
        ORDER BY CASE contype WHEN 'p' THEN 1 WHEN 'u' THEN 2 WHEN 'c' THEN 3 ELSE 4 END, conname;
      `,
      [`public.${this.quoteIdent(tableName)}`],
    );

    // 3. Guardar índices independientes (que no respaldan un PK/UNIQUE constraint)
    const standaloneIndexes: IndexDef[] = await queryRunner.query(
      `
        SELECT pg_get_indexdef(i.indexrelid) AS indexdef
        FROM pg_index i
        WHERE i.indrelid = $1::regclass
          AND NOT EXISTS (
            SELECT 1 FROM pg_constraint c WHERE c.conindid = i.indexrelid
          );
      `,
      [`public.${this.quoteIdent(tableName)}`],
    );

    // 4. Eliminar temporalmente las FKs entrantes
    for (const fk of incomingFks) {
      await queryRunner.query(
        `ALTER TABLE ${fk.tbl} DROP CONSTRAINT ${this.quoteIdent(fk.conname)};`,
      );
    }

    // 5. Crear tabla temporal con el orden deseado de columnas
    const tempName = `${tableName}__reordered`;
    const colSql = orderedCols
      .map((c) => {
        const parts = [this.quoteIdent(c.attname), c.data_type];
        if (c.default_expr !== null) parts.push(`DEFAULT ${c.default_expr}`);
        if (c.attnotnull) parts.push('NOT NULL');
        return parts.join(' ');
      })
      .join(',\n        ');

    await queryRunner.query(`
      CREATE TABLE ${this.quoteIdent(tempName)} (
        ${colSql}
      );
    `);

    // 6. Copiar todos los registros preservando los datos exactos
    const colList = orderedCols.map((c) => this.quoteIdent(c.attname)).join(', ');
    await queryRunner.query(`
      INSERT INTO ${this.quoteIdent(tempName)} (${colList})
      SELECT ${colList} FROM ${this.quoteIdent(tableName)};
    `);

    // 7. Reemplazar tabla original
    await queryRunner.query(`DROP TABLE ${this.quoteIdent(tableName)};`);
    await queryRunner.query(
      `ALTER TABLE ${this.quoteIdent(tempName)} RENAME TO ${this.quoteIdent(tableName)};`,
    );

    // 8. Restaurar PK, UNIQUE, CHECK, FKs salientes y self-FK
    for (const con of ownConstraints) {
      await queryRunner.query(
        `ALTER TABLE ${this.quoteIdent(tableName)} ADD CONSTRAINT ${this.quoteIdent(con.conname)} ${con.def};`,
      );
    }

    // 9. Restaurar índices independientes
    for (const idx of standaloneIndexes) {
      await queryRunner.query(`${idx.indexdef};`);
    }

    // 10. Restaurar FKs entrantes desde otras tablas
    for (const fk of incomingFks) {
      await queryRunner.query(
        `ALTER TABLE ${fk.tbl} ADD CONSTRAINT ${this.quoteIdent(fk.conname)} ${fk.def};`,
      );
    }
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const table of TARGET_TABLES) {
      await this.reorderTable(queryRunner, table, true);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    for (const table of TARGET_TABLES) {
      await this.reorderTable(queryRunner, table, false);
    }
  }
}
