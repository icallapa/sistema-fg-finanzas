import { Entity, Column, ManyToOne, OneToMany, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import { Branch } from '../../../administration/branches/domain/entities/branch.entity';
import { User } from '../../../administration/users/entities/user.entity';
import type { CashRegisterStatus, CashRegisterType } from '../enums/cash.enums';
import type { CashRegisterBalance } from './cash-register-balance.entity';

@Entity({ name: 'cash_registers', schema: 'cajas' })
@Index('idx_unique_cash_registers_code', ['code'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class CashRegister extends BaseAuditEntity {
  @Column({ type: 'varchar', length: 20 })
  code: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ name: 'register_type', type: 'varchar', length: 20, default: 'TELLER' })
  registerType: CashRegisterType;

  @Column({ name: 'branch_id', type: 'uuid' })
  branchId: string;

  @ManyToOne(() => Branch, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'branch_id' })
  branch?: Branch;

  @Column({ name: 'assigned_user_id', type: 'uuid', nullable: true })
  assignedUserId?: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'assigned_user_id' })
  assignedUser?: User | null;

  @Column({ name: 'min_limit_bob', type: 'numeric', precision: 14, scale: 2, default: 0 })
  minLimitBob: number;

  @Column({ name: 'max_limit_bob', type: 'numeric', precision: 14, scale: 2, default: 0 })
  maxLimitBob: number;

  @Column({ name: 'min_limit_usd', type: 'numeric', precision: 14, scale: 2, default: 0 })
  minLimitUsd: number;

  @Column({ name: 'max_limit_usd', type: 'numeric', precision: 14, scale: 2, default: 0 })
  maxLimitUsd: number;

  @Column({ type: 'varchar', length: 20, default: 'CLOSED' })
  status: CashRegisterStatus;

  @Column({ name: 'opened_at', type: 'timestamptz', nullable: true })
  openedAt?: Date | null;

  @Column({ name: 'opened_by', type: 'varchar', length: 50, nullable: true })
  openedBy?: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany('CashRegisterBalance', 'cashRegister')
  balances?: CashRegisterBalance[];
}
