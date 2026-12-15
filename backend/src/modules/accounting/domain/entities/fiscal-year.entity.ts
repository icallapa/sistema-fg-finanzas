import { Entity, Column, OneToMany, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import type { FiscalYearStatus } from '../enums/accounting.enums';
import type { AccountingPeriod } from './accounting-period.entity';

@Entity({ name: 'fiscal_years', schema: 'contabilidad' })
@Index('idx_unique_fiscal_years_year', ['year'], { unique: true, where: '"deleted_at" IS NULL' })
export class FiscalYear extends BaseAuditEntity {
  @Column({ type: 'int' })
  year: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ name: 'start_date', type: 'date' })
  startDate: string;

  @Column({ name: 'end_date', type: 'date' })
  endDate: string;

  @Column({ type: 'varchar', length: 20, default: 'OPEN' })
  status: FiscalYearStatus;

  @Column({ name: 'is_current', type: 'boolean', default: false })
  isCurrent: boolean;

  @OneToMany('AccountingPeriod', 'fiscalYear')
  periods?: AccountingPeriod[];
}
