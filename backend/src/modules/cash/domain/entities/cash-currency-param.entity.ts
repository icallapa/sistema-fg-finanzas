import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import { Account } from '../../../accounting/domain/entities/account.entity';

@Entity({ name: 'cash_currency_params', schema: 'cajas' })
@Index('idx_unique_cash_curr_params_code', ['currencyCode'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class CashCurrencyParam extends BaseAuditEntity {
  @Column({ name: 'currency_code', type: 'varchar', length: 10 })
  currencyCode: string;

  @Column({ name: 'cash_account_id', type: 'uuid' })
  cashAccountId: string;

  @ManyToOne(() => Account, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'cash_account_id' })
  cashAccount?: Account;

  @Column({ name: 'fx_diff_account_id', type: 'uuid' })
  fxDiffAccountId: string;

  @ManyToOne(() => Account, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'fx_diff_account_id' })
  fxDiffAccount?: Account;

  @Column({ name: 'itf_account_id', type: 'uuid', nullable: true })
  itfAccountId?: string | null;

  @ManyToOne(() => Account, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'itf_account_id' })
  itfAccount?: Account | null;

  @Column({ name: 'shortage_account_id', type: 'uuid', nullable: true })
  shortageAccountId?: string | null;

  @ManyToOne(() => Account, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'shortage_account_id' })
  shortageAccount?: Account | null;

  @Column({ name: 'overage_account_id', type: 'uuid', nullable: true })
  overageAccountId?: string | null;

  @ManyToOne(() => Account, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'overage_account_id' })
  overageAccount?: Account | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
}
