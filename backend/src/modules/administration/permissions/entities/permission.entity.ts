import { Entity, Column, ManyToMany, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';

@Entity('permissions')
export class Permission extends BaseAuditEntity {
  @Index('idx_unique_permission_name', {
    where: '"deleted_at" IS NULL',
    unique: true,
  })
  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 100 })
  resource: string;

  @Column({ type: 'varchar', length: 50 })
  action: string;

  @ManyToMany('Role', 'permissions')
  roles: any[];
}

