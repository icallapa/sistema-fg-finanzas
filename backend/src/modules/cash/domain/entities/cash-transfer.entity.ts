import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import { CashRegister } from './cash-register.entity';
import { CashTransaction } from './cash-transaction.entity';
import { Branch } from '../../../administration/branches/domain/entities/branch.entity';
import { User } from '../../../administration/users/entities/user.entity';
import type { CashTransferStatus } from '../enums/cash.enums';

@Entity({ name: 'cash_transfers', schema: 'cajas' })
@Index('idx_unique_cash_trf_number', ['transferNumber'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class CashTransfer extends BaseAuditEntity {
  @Column({ name: 'transfer_number', type: 'varchar', length: 30 })
  transferNumber: string;

  @Column({ name: 'transfer_date', type: 'date' })
  transferDate: string;

  @Column({ name: 'from_register_id', type: 'uuid' })
  fromRegisterId: string;

  @ManyToOne(() => CashRegister, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'from_register_id' })
  fromRegister?: CashRegister;

  @Column({ name: 'to_register_id', type: 'uuid' })
  toRegisterId: string;

  @ManyToOne(() => CashRegister, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'to_register_id' })
  toRegister?: CashRegister;

  @Column({ name: 'branch_id', type: 'uuid' })
  branchId: string;

  @ManyToOne(() => Branch, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'branch_id' })
  branch?: Branch;

  @Column({ name: 'currency_code', type: 'varchar', length: 10 })
  currencyCode: string;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  amount: number;

  @Column({ name: 'exchange_rate', type: 'numeric', precision: 12, scale: 6, default: 1 })
  exchangeRate: number;

  @Column({ name: 'reference_doc', type: 'varchar', length: 100, nullable: true })
  referenceDoc?: string | null;

  @Column({ type: 'text' })
  gloss: string;

  @Column({ type: 'varchar', length: 20, default: 'PENDING' })
  status: CashTransferStatus;

  @Column({ name: 'requested_by_user_id', type: 'uuid' })
  requestedByUserId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'requested_by_user_id' })
  requestedByUser?: User;

  @Column({ name: 'resolved_by_user_id', type: 'uuid', nullable: true })
  resolvedByUserId?: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'resolved_by_user_id' })
  resolvedByUser?: User | null;

  @Column({ name: 'resolved_at', type: 'timestamptz', nullable: true })
  resolvedAt?: Date | null;

  @Column({ name: 'rejection_reason', type: 'varchar', length: 300, nullable: true })
  rejectionReason?: string | null;

  @Column({ name: 'out_transaction_id', type: 'uuid', nullable: true })
  outTransactionId?: string | null;

  @ManyToOne(() => CashTransaction, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'out_transaction_id' })
  outTransaction?: CashTransaction | null;

  @Column({ name: 'in_transaction_id', type: 'uuid', nullable: true })
  inTransactionId?: string | null;

  @ManyToOne(() => CashTransaction, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'in_transaction_id' })
  inTransaction?: CashTransaction | null;
}
