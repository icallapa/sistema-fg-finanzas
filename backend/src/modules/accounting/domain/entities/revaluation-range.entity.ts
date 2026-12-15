import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import { Account } from './account.entity';

export type RevaluationType = 'USD' | 'UFV' | 'AITB';

@Entity({ name: 'revaluation_ranges', schema: 'contabilidad' })
@Index('idx_unique_revaluation_ranges_code', ['code'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class RevaluationRange extends BaseAuditEntity {
  @Column({ type: 'varchar', length: 20 })
  code: string;

  @Column({ type: 'varchar', length: 150 })
  description: string;

  @Column({ name: 'account_code_from', type: 'varchar', length: 30 })
  accountCodeFrom: string;

  @Column({ name: 'account_code_to', type: 'varchar', length: 30 })
  accountCodeTo: string;

  @Column({ name: 'revaluation_type', type: 'varchar', length: 20, default: 'USD' })
  revaluationType: RevaluationType;

  @Column({ name: 'counterpart_account_id', type: 'uuid' })
  counterpartAccountId: string;

  @ManyToOne(() => Account, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'counterpart_account_id' })
  counterpartAccount?: Account;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
}
