import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import { Branch } from '../../../administration/branches/domain/entities/branch.entity';
import { User } from '../../../administration/users/entities/user.entity';
import type { CashDayClosureStatus } from '../enums/cash.enums';

@Entity({ name: 'cash_day_closures', schema: 'cajas' })
@Index('idx_unique_cash_day_clos_branch_date', ['branchId', 'businessDate'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class CashDayClosure extends BaseAuditEntity {
  @Column({ name: 'business_date', type: 'date' })
  businessDate: string;

  @Column({ name: 'branch_id', type: 'uuid' })
  branchId: string;

  @ManyToOne(() => Branch, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'branch_id' })
  branch?: Branch;

  @Column({ type: 'varchar', length: 20, default: 'CLOSED' })
  status: CashDayClosureStatus;

  @Column({ name: 'closed_by_user_id', type: 'uuid', nullable: true })
  closedByUserId?: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'closed_by_user_id' })
  closedByUser?: User | null;

  @Column({ name: 'closed_at', type: 'timestamptz', nullable: true })
  closedAt?: Date | null;

  @Column({ name: 'reopened_by_user_id', type: 'uuid', nullable: true })
  reopenedByUserId?: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'reopened_by_user_id' })
  reopenedByUser?: User | null;

  @Column({ name: 'reopened_at', type: 'timestamptz', nullable: true })
  reopenedAt?: Date | null;

  @Column({ name: 'reopen_reason', type: 'varchar', length: 500, nullable: true })
  reopenReason?: string | null;

  @Column({ name: 'posted_voucher_id', type: 'uuid', nullable: true })
  postedVoucherId?: string | null;

  @Column({ name: 'posted_at', type: 'timestamptz', nullable: true })
  postedAt?: Date | null;

  @Column({ name: 'posted_by_user_id', type: 'uuid', nullable: true })
  postedByUserId?: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'posted_by_user_id' })
  postedByUser?: User | null;
}
