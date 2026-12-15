import { Entity, Column, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import type { DenominationType } from '../enums/cash.enums';

@Entity({ name: 'currency_denominations', schema: 'cajas' })
@Index('idx_unique_curr_denom_code_val', ['currencyCode', 'value'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class CurrencyDenomination extends BaseAuditEntity {
  @Column({ name: 'currency_code', type: 'varchar', length: 10 })
  currencyCode: string;

  @Column({ name: 'denomination_type', type: 'varchar', length: 10 })
  denominationType: DenominationType;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  value: number;

  @Column({ type: 'varchar', length: 50 })
  label: string;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
}
