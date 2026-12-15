import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import { Currency } from './currency.entity';

@Entity({ name: 'exchange_rates', schema: 'contabilidad' })
@Index('idx_unique_exchange_rates_currency_date', ['currencyId', 'rateDate'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class ExchangeRate extends BaseAuditEntity {
  @Column({ name: 'currency_id', type: 'uuid' })
  currencyId: string;

  @ManyToOne(() => Currency, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'currency_id' })
  currency?: Currency;

  @Column({ name: 'rate_date', type: 'date' })
  rateDate: string;

  @Column({ name: 'official_rate', type: 'numeric', precision: 12, scale: 6 })
  officialRate: number;

  @Column({ name: 'buy_rate', type: 'numeric', precision: 12, scale: 6, nullable: true })
  buyRate?: number | null;

  @Column({ name: 'sell_rate', type: 'numeric', precision: 12, scale: 6, nullable: true })
  sellRate?: number | null;
}
