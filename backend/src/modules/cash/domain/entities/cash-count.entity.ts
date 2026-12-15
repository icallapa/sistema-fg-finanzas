import { Entity, Column, ManyToOne, OneToMany, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import { CashRegister } from './cash-register.entity';
import { Branch } from '../../../administration/branches/domain/entities/branch.entity';
import { User } from '../../../administration/users/entities/user.entity';
import type { CashCountStatus } from '../enums/cash.enums';
import type { CashCountDenomination } from './cash-count-denomination.entity';

@Entity({ name: 'cash_counts', schema: 'cajas' })
@Index('idx_unique_cash_counts_reg_date_curr', ['cashRegisterId', 'countDate', 'currencyCode'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class CashCount extends BaseAuditEntity {
  @Column({ name: 'count_date', type: 'date' })
  countDate: string;

  @Column({ name: 'cash_register_id', type: 'uuid' })
  cashRegisterId: string;

  @ManyToOne(() => CashRegister, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'cash_register_id' })
  cashRegister?: CashRegister;

  @Column({ name: 'branch_id', type: 'uuid' })
  branchId: string;

  @ManyToOne(() => Branch, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'branch_id' })
  branch?: Branch;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @Column({ name: 'currency_code', type: 'varchar', length: 10 })
  currencyCode: string;

  @Column({ name: 'system_balance', type: 'numeric', precision: 14, scale: 2, default: 0 })
  systemBalance: number;

  @Column({ name: 'counted_balance', type: 'numeric', precision: 14, scale: 2, default: 0 })
  countedBalance: number;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: 0 })
  difference: number;

  @Column({ type: 'varchar', length: 20, default: 'SUBMITTED' })
  status: CashCountStatus;

  @Column({ name: 'approved_by_user_id', type: 'uuid', nullable: true })
  approvedByUserId?: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'approved_by_user_id' })
  approvedByUser?: User | null;

  @Column({ name: 'approved_at', type: 'timestamptz', nullable: true })
  approvedAt?: Date | null;

  @Column({ type: 'text', nullable: true })
  notes?: string | null;

  @OneToMany('CashCountDenomination', 'cashCount')
  denominations?: CashCountDenomination[];
}
