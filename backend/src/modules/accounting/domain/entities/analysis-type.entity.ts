import { Entity, Column, OneToMany, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import type { AnalysisConcept } from './analysis-concept.entity';

@Entity({ name: 'analysis_types', schema: 'contabilidad' })
@Index('idx_unique_analysis_types_code', ['code'], { unique: true, where: '"deleted_at" IS NULL' })
export class AnalysisType extends BaseAuditEntity {
  @Column({ type: 'varchar', length: 20 })
  code: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany('AnalysisConcept', 'analysisType')
  concepts?: AnalysisConcept[];
}
