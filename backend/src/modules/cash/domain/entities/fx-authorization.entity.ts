import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import { User } from '../../../administration/users/entities/user.entity';
import type { FxAuthorizationStatus } from '../enums/cash.enums';

@Entity({ name: 'fx_authorizations', schema: 'cajas' })
@Index('idx_unique_fx_auth_code', ['authCode'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class FxAuthorization extends BaseAuditEntity {
  @Column({ name: 'auth_code', type: 'varchar', length: 30 })
  authCode: string;

  @Column({ name: 'client_name', type: 'varchar', length: 200 })
  clientName: string;

  @Column({ name: 'client_doc', type: 'varchar', length: 50, nullable: true })
  clientDoc?: string | null;

  @Column({ name: 'received_currency', type: 'varchar', length: 10 })
  receivedCurrency: string;

  @Column({ name: 'received_amount', type: 'numeric', precision: 14, scale: 2 })
  receivedAmount: number;

  @Column({ name: 'delivered_currency', type: 'varchar', length: 10 })
  deliveredCurrency: string;

  @Column({ name: 'delivered_amount', type: 'numeric', precision: 14, scale: 2 })
  deliveredAmount: number;

  @Column({ name: 'preferred_rate', type: 'numeric', precision: 12, scale: 6 })
  preferredRate: number;

  @Column({ name: 'official_rate', type: 'numeric', precision: 12, scale: 6 })
  officialRate: number;

  @Column({ type: 'varchar', length: 200, nullable: true })
  concept?: string | null;

  @Column({ name: 'authorized_by_user_id', type: 'uuid' })
  authorizedByUserId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'authorized_by_user_id' })
  authorizedByUser?: User;

  @Column({ type: 'varchar', length: 20, default: 'APPROVED' })
  status: FxAuthorizationStatus;

  @Column({ name: 'used_at', type: 'timestamptz', nullable: true })
  usedAt?: Date | null;

  @Column({ name: 'used_transaction_id', type: 'uuid', nullable: true })
  usedTransactionId?: string | null;
}
