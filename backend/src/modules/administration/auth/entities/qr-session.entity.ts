import { Entity, Column } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';

@Entity('qr_sessions')
export class QrSession extends BaseAuditEntity {
  @Column({ name: 'token', type: 'varchar', length: 255, unique: true })
  token: string;

  @Column({ name: 'status', type: 'varchar', length: 50, default: 'PENDING' })
  status: string;

  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId?: string;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt: Date;
}
