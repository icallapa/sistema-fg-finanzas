import { Entity, Column, ManyToOne, OneToMany, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import type { AccountGroup, AccountNature, AccountType } from '../enums/accounting.enums';
import { AnalysisType } from './analysis-type.entity';

@Entity({ name: 'accounts', schema: 'contabilidad' })
@Index('idx_unique_accounts_code', ['code'], { unique: true, where: '"deleted_at" IS NULL' })
export class Account extends BaseAuditEntity {
  @Column({ type: 'varchar', length: 30 })
  code: string;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ name: 'parent_id', type: 'uuid', nullable: true })
  parentId?: string | null;

  @ManyToOne(() => Account, (account) => account.children, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'parent_id' })
  parent?: Account | null;

  @OneToMany(() => Account, (account) => account.parent)
  children?: Account[];

  @Column({ type: 'int' })
  level: number;

  @Column({ name: 'account_type', type: 'varchar', length: 20 })
  accountType: AccountType;

  @Column({ name: 'account_group', type: 'varchar', length: 30 })
  accountGroup: AccountGroup;

  @Column({ type: 'varchar', length: 10 })
  nature: AccountNature;

  @Column({ name: 'currency_code', type: 'varchar', length: 10, default: 'BOB' })
  currencyCode: string;

  @Column({ name: 'requires_analysis', type: 'boolean', default: false })
  requiresAnalysis: boolean;

  @Column({ name: 'analysis_type_id', type: 'uuid', nullable: true })
  analysisTypeId?: string | null;

  @ManyToOne(() => AnalysisType, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'analysis_type_id' })
  analysisType?: AnalysisType | null;

  @Column({ name: 'is_revaluable', type: 'boolean', default: false })
  isRevaluable: boolean;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
}
