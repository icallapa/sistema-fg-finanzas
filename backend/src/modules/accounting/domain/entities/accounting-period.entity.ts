import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import type { PeriodStatus } from '../enums/accounting.enums';
import type { FiscalYear } from './fiscal-year.entity';

@Entity({ name: 'accounting_periods', schema: 'contabilidad' })
@Index('idx_unique_accounting_periods_fy_month', ['fiscalYearId', 'month'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class AccountingPeriod extends BaseAuditEntity {
  @Column({ name: 'fiscal_year_id', type: 'uuid' })
  fiscalYearId: string;

  @ManyToOne('FiscalYear', 'periods', { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'fiscal_year_id' })
  fiscalYear?: FiscalYear;

  @Column({ type: 'int' })
  month: number;

  @Column({ type: 'varchar', length: 50 })
  name: string;

  @Column({ name: 'start_date', type: 'date' })
  startDate: string;

  @Column({ name: 'end_date', type: 'date' })
  endDate: string;

  @Column({ type: 'varchar', length: 20, default: 'OPEN' })
  status: PeriodStatus;

  @Column({ name: 'closed_at', type: 'timestamptz', nullable: true })
  closedAt?: Date | null;

  @Column({ name: 'closed_by', type: 'varchar', length: 100, nullable: true })
  closedBy?: string | null;
}
