import { Entity, Column, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import type { AccountType } from '../enums/accounting.enums';

@Entity({ name: 'account_structure_levels', schema: 'contabilidad' })
@Index('idx_unique_account_structure_level', ['level'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class AccountStructureLevel extends BaseAuditEntity {
  @Column({ type: 'int' })
  level: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ name: 'segment_digits', type: 'int' })
  segmentDigits: number;

  @Column({ name: 'cumulative_length', type: 'int' })
  cumulativeLength: number;

  @Column({ name: 'default_type', type: 'varchar', length: 20, default: 'TITLE' })
  defaultType: AccountType;

  @Column({ name: 'example_code', type: 'varchar', length: 30, nullable: true })
  exampleCode?: string | null;

  @Column({ name: 'example_name', type: 'varchar', length: 150, nullable: true })
  exampleName?: string | null;
}
