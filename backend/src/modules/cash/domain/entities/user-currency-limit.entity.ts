import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import { User } from '../../../administration/users/entities/user.entity';

@Entity({ name: 'user_currency_limits', schema: 'cajas' })
@Index('idx_unique_user_curr_limits_user_curr', ['userId', 'currencyCode'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class UserCurrencyLimit extends BaseAuditEntity {
  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @Column({ name: 'currency_code', type: 'varchar', length: 10 })
  currencyCode: string;

  @Column({ name: 'min_amount', type: 'numeric', precision: 14, scale: 2, default: 0 })
  minAmount: number;

  @Column({ name: 'max_amount', type: 'numeric', precision: 14, scale: 2, default: 0 })
  maxAmount: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
}
