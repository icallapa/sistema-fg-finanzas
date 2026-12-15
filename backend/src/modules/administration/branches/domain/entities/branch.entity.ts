import { Entity, Column, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../../common/entities/base-audit.entity';

@Entity('branches')
@Index('idx_unique_branches_code', ['code'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class Branch extends BaseAuditEntity {
  @Column({ type: 'varchar', length: 20 })
  code: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  city?: string | null;

  @Column({ type: 'text', nullable: true })
  address?: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  phone?: string | null;

  @Column({ name: 'is_headquarters', type: 'boolean', default: false })
  isHeadquarters: boolean;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
}
