import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import { Branch } from '../../../administration/branches/domain/entities/branch.entity';
import { User } from '../../../administration/users/entities/user.entity';
import { CashMovementType } from './cash-movement-type.entity';
import { CashTransaction } from './cash-transaction.entity';
import type {
  TellerOrderSourceModule,
  TellerOrderStatus,
  TellerOrderType,
} from '../enums/cash.enums';

@Entity({ name: 'teller_orders', schema: 'cajas' })
@Index('idx_unique_teller_orders_number', ['orderNumber'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class TellerOrder extends BaseAuditEntity {
  @Column({ name: 'order_number', type: 'varchar', length: 30 })
  orderNumber: string;

  @Column({ name: 'order_date', type: 'date' })
  orderDate: string;

  @Column({ name: 'source_module', type: 'varchar', length: 30 })
  sourceModule: TellerOrderSourceModule;

  @Column({ name: 'order_type', type: 'varchar', length: 20 })
  orderType: TellerOrderType;

  @Column({ name: 'branch_id', type: 'uuid' })
  branchId: string;

  @ManyToOne(() => Branch, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'branch_id' })
  branch?: Branch;

  @Column({ name: 'reference_code', type: 'varchar', length: 60 })
  referenceCode: string;

  @Column({ name: 'client_name', type: 'varchar', length: 200 })
  clientName: string;

  @Column({ name: 'client_doc', type: 'varchar', length: 50, nullable: true })
  clientDoc?: string | null;

  @Column({ name: 'currency_code', type: 'varchar', length: 10 })
  currencyCode: string;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  amount: number;

  @Column({ name: 'movement_type_id', type: 'uuid', nullable: true })
  movementTypeId?: string | null;

  @ManyToOne(() => CashMovementType, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'movement_type_id' })
  movementType?: CashMovementType | null;

  @Column({ name: 'breakdown_json', type: 'jsonb', nullable: true })
  breakdownJson?: Record<string, number> | null;

  @Column({ type: 'text' })
  gloss: string;

  @Column({ type: 'varchar', length: 20, default: 'PENDING' })
  status: TellerOrderStatus;

  @Column({ name: 'settled_at', type: 'timestamptz', nullable: true })
  settledAt?: Date | null;

  @Column({ name: 'settled_by_user_id', type: 'uuid', nullable: true })
  settledByUserId?: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'settled_by_user_id' })
  settledByUser?: User | null;

  @Column({ name: 'cash_transaction_id', type: 'uuid', nullable: true })
  cashTransactionId?: string | null;

  @ManyToOne(() => CashTransaction, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'cash_transaction_id' })
  cashTransaction?: CashTransaction | null;

  @Column({ name: 'cancellation_reason', type: 'varchar', length: 300, nullable: true })
  cancellationReason?: string | null;
}
