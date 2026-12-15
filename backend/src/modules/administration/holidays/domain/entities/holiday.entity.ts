import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../../common/entities/base-audit.entity';
import type { Branch } from '../../../branches/domain/entities/branch.entity';

export type HolidayScope = 'NATIONAL' | 'BRANCH';

@Entity('holidays')
@Index('idx_holidays_date_active', ['holidayDate', 'isActive'])
export class Holiday extends BaseAuditEntity {
  @Column({ name: 'holiday_date', type: 'date' })
  holidayDate: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @Column({ type: 'varchar', length: 20, default: 'NATIONAL' })
  scope: HolidayScope;

  @Column({ name: 'branch_id', type: 'uuid', nullable: true })
  branchId?: string | null;

  @ManyToOne('Branch', { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'branch_id' })
  branch?: Branch | null;

  @Column({ name: 'is_recurring', type: 'boolean', default: false })
  isRecurring: boolean;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
}
