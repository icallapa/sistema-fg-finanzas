import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../../common/entities/base-audit.entity';
import type { Branch } from '../../../branches/domain/entities/branch.entity';
import type { User } from '../../../users/entities/user.entity';

export type AuthorizationModule =
  | 'CONTABILIDAD'
  | 'CAJA'
  | 'CREDITOS'
  | 'AHORROS'
  | 'DPF'
  | 'TESORERIA'
  | 'ADMINISTRACION';

export type AuthorizationStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'EXPIRED';

@Entity('authorization_requests')
@Index('idx_unique_auth_req_number', ['authorizationNumber'], {
  unique: true,
  where: '"deleted_at" IS NULL AND "authorization_number" IS NOT NULL',
})
@Index('idx_auth_req_status_created', ['status', 'createdAt'])
export class AuthorizationRequest extends BaseAuditEntity {
  @Column({ name: 'authorization_number', type: 'varchar', length: 30, nullable: true })
  authorizationNumber?: string | null;

  @Column({ type: 'varchar', length: 50 })
  module: AuthorizationModule;

  @Column({ name: 'operation_type', type: 'varchar', length: 100 })
  operationType: string;

  @Column({ name: 'operation_reference', type: 'varchar', length: 100, nullable: true })
  operationReference?: string | null;

  @Column({ type: 'varchar', length: 150 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @Column({ name: 'client_reference', type: 'varchar', length: 150, nullable: true })
  clientReference?: string | null;

  @Column({ type: 'varchar', length: 10, default: 'BOB' })
  currency: string;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: 0 })
  amount: number;

  @Column({ name: 'exchange_rate', type: 'numeric', precision: 10, scale: 4, nullable: true })
  exchangeRate?: number | null;

  @Column({ type: 'varchar', length: 20, default: 'PENDING' })
  status: AuthorizationStatus;

  @Column({ name: 'branch_id', type: 'uuid', nullable: true })
  branchId?: string | null;

  @ManyToOne('Branch', { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'branch_id' })
  branch?: Branch | null;

  @Column({ name: 'requested_by_id', type: 'uuid' })
  requestedById: string;

  @ManyToOne('User', { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'requested_by_id' })
  requestedBy?: User;

  @Column({ name: 'assigned_authorizer_id', type: 'uuid', nullable: true })
  assignedAuthorizerId?: string | null;

  @ManyToOne('User', { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'assigned_authorizer_id' })
  assignedAuthorizer?: User | null;

  @Column({ name: 'authorized_by_id', type: 'uuid', nullable: true })
  authorizedById?: string | null;

  @ManyToOne('User', { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'authorized_by_id' })
  authorizedBy?: User | null;

  @Column({ name: 'authorized_at', type: 'timestamptz', nullable: true })
  authorizedAt?: Date | null;

  @Column({ name: 'rejection_reason', type: 'text', nullable: true })
  rejectionReason?: string | null;

  @Column({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown> | null;
}
