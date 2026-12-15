import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import { Account } from '../../../accounting/domain/entities/account.entity';
import { AnalysisConcept } from '../../../accounting/domain/entities/analysis-concept.entity';
import type { CashMovementCategory } from '../enums/cash.enums';

@Entity({ name: 'cash_movement_types', schema: 'cajas' })
@Index('idx_unique_cash_mov_types_cat_code', ['category', 'code'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class CashMovementType extends BaseAuditEntity {
  @Column({ type: 'varchar', length: 30 })
  category: CashMovementCategory;

  @Column({ type: 'varchar', length: 20 })
  code: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ name: 'account_id', type: 'uuid' })
  accountId: string;

  @ManyToOne(() => Account, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'account_id' })
  account?: Account;

  @Column({ name: 'analysis_concept_id', type: 'uuid', nullable: true })
  analysisConceptId?: string | null;

  @ManyToOne(() => AnalysisConcept, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'analysis_concept_id' })
  analysisConcept?: AnalysisConcept | null;

  @Column({ name: 'requires_invoice', type: 'boolean', default: false })
  requiresInvoice: boolean;

  @Column({ name: 'applies_itf', type: 'boolean', default: false })
  appliesItf: boolean;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
}
