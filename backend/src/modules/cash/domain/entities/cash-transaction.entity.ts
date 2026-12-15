import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import { CashRegister } from './cash-register.entity';
import { CashMovementType } from './cash-movement-type.entity';
import { Branch } from '../../../administration/branches/domain/entities/branch.entity';
import { User } from '../../../administration/users/entities/user.entity';
import type { CashOperationType, CashTransactionStatus } from '../enums/cash.enums';

@Entity({ name: 'cash_transactions', schema: 'cajas' })
@Index('idx_unique_cash_tx_number', ['transactionNumber'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class CashTransaction extends BaseAuditEntity {
  @Column({ name: 'transaction_number', type: 'varchar', length: 30 })
  transactionNumber: string;

  @Column({ name: 'transaction_date', type: 'date' })
  transactionDate: string;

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

  @Column({ name: 'operation_type', type: 'varchar', length: 30 })
  operationType: CashOperationType;

  @Column({ name: 'movement_type_id', type: 'uuid', nullable: true })
  movementTypeId?: string | null;

  @ManyToOne(() => CashMovementType, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'movement_type_id' })
  movementType?: CashMovementType | null;

  @Column({ name: 'currency_code', type: 'varchar', length: 10 })
  currencyCode: string;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  amount: number;

  @Column({ name: 'itf_amount', type: 'numeric', precision: 14, scale: 2, default: 0 })
  itfAmount: number;

  @Column({ name: 'total_amount', type: 'numeric', precision: 14, scale: 2 })
  totalAmount: number;

  @Column({ name: 'exchange_rate', type: 'numeric', precision: 12, scale: 6, default: 1 })
  exchangeRate: number;

  @Column({ name: 'fx_counter_currency', type: 'varchar', length: 10, nullable: true })
  fxCounterCurrency?: string | null;

  @Column({ name: 'fx_counter_amount', type: 'numeric', precision: 14, scale: 2, nullable: true })
  fxCounterAmount?: number | null;

  @Column({ name: 'fx_diff_bob', type: 'numeric', precision: 14, scale: 2, default: 0 })
  fxDiffBob: number;

  @Column({ name: 'fx_authorization_id', type: 'uuid', nullable: true })
  fxAuthorizationId?: string | null;

  @Column({ name: 'counterparty_name', type: 'varchar', length: 200, nullable: true })
  counterpartyName?: string | null;

  @Column({ name: 'counterparty_doc', type: 'varchar', length: 50, nullable: true })
  counterpartyDoc?: string | null;

  @Column({ name: 'counterparty_nit', type: 'varchar', length: 30, nullable: true })
  counterpartyNit?: string | null;

  @Column({ name: 'reference_doc', type: 'varchar', length: 100, nullable: true })
  referenceDoc?: string | null;

  @Column({ type: 'text' })
  gloss: string;

  @Column({ type: 'varchar', length: 20, default: 'POSTED' })
  status: CashTransactionStatus;

  @Column({ name: 'reversed_at', type: 'timestamptz', nullable: true })
  reversedAt?: Date | null;

  @Column({ name: 'reversed_by', type: 'varchar', length: 50, nullable: true })
  reversedBy?: string | null;

  @Column({ name: 'reversal_reason', type: 'varchar', length: 500, nullable: true })
  reversalReason?: string | null;

  @Column({ name: 'posted_voucher_id', type: 'uuid', nullable: true })
  postedVoucherId?: string | null;
}
