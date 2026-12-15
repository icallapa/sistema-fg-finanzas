import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import type { AnalysisType } from './analysis-type.entity';

@Entity({ name: 'analysis_concepts', schema: 'contabilidad' })
@Index('idx_unique_analysis_concepts_type_code', ['analysisTypeId', 'code'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class AnalysisConcept extends BaseAuditEntity {
  @Column({ name: 'analysis_type_id', type: 'uuid' })
  analysisTypeId: string;

  @ManyToOne('AnalysisType', 'concepts', { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'analysis_type_id' })
  analysisType?: AnalysisType;

  @Column({ type: 'varchar', length: 30 })
  code: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
}
