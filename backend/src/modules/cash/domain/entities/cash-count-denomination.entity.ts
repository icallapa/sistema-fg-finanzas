import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import { CurrencyDenomination } from './currency-denomination.entity';
import type { CashCount } from './cash-count.entity';

@Entity({ name: 'cash_count_denominations', schema: 'cajas' })
export class CashCountDenomination extends BaseAuditEntity {
  @Column({ name: 'cash_count_id', type: 'uuid' })
  cashCountId: string;

  @ManyToOne('CashCount', 'denominations', { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'cash_count_id' })
  cashCount?: CashCount;

  @Column({ name: 'denomination_id', type: 'uuid' })
  denominationId: string;

  @ManyToOne(() => CurrencyDenomination, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'denomination_id' })
  denomination?: CurrencyDenomination;

  @Column({ name: 'unit_value', type: 'numeric', precision: 14, scale: 2 })
  unitValue: number;

  @Column({ type: 'int', default: 0 })
  quantity: number;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: 0 })
  subtotal: number;
}
