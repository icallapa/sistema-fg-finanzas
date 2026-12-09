import { Entity, Column, ManyToMany, JoinTable, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';


@Entity('roles')
export class Role extends BaseAuditEntity {
  @Index('idx_unique_role_name', {
    where: '"deleted_at" IS NULL',
    unique: true,
  })
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @ManyToMany('User', 'roles')
  users: any[];

  @ManyToMany('Permission', 'roles', {
    eager: false,
  })
  @JoinTable({
    name: 'role_permissions',
    joinColumn: { name: 'role_id', referencedColumnName: 'id' },
    inverseJoinColumn: {
      name: 'permission_id',
      referencedColumnName: 'id',
    },
  })
  permissions: any[];

  @ManyToMany('Menu', 'roles')
  menus: any[];
}

