import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';

export type UserLifecycleStatus = 'ACTIVE' | 'INACTIVE' | 'LOCKED';

@Entity('user_status_histories')
@Index('idx_user_status_histories_user_created', ['userId', 'createdAt'])
export class UserStatusHistory extends BaseAuditEntity {
  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'previous_status', type: 'varchar', length: 30 })
  previousStatus: UserLifecycleStatus;

  @Column({ name: 'new_status', type: 'varchar', length: 30 })
  newStatus: UserLifecycleStatus;

  @Column({ name: 'reason', type: 'text', nullable: true })
  reason?: string | null;

  @Column({ name: 'changed_by_user_id', type: 'uuid', nullable: true })
  changedByUserId?: string | null;

  @ManyToOne('User', { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user: unknown;
}
