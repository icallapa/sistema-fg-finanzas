import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import type { CashRegister } from './cash-register.entity';

@Entity({ name: 'cash_register_balances', schema: 'cajas' })
@Index('idx_unique_cash_reg_bal_reg_curr', ['cashRegisterId', 'currencyCode'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class CashRegisterBalance extends BaseAuditEntity {
  @Column({ name: 'cash_register_id', type: 'uuid' })
  cashRegisterId: string;

  @ManyToOne('CashRegister', 'balances', { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'cash_register_id' })
  cashRegister?: CashRegister;

  @Column({ name: 'currency_code', type: 'varchar', length: 10 })
  currencyCode: string;

  @Column({ name: 'opening_balance', type: 'numeric', precision: 14, scale: 2, default: 0 })
  openingBalance: number;

  @Column({ name: 'current_balance', type: 'numeric', precision: 14, scale: 2, default: 0 })
  currentBalance: number;

  @Column({ name: 'last_movement_at', type: 'timestamptz', nullable: true })
  lastMovementAt?: Date | null;
}
