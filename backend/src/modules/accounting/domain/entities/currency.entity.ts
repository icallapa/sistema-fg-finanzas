import { Entity, Column, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';

@Entity({ name: 'currencies', schema: 'contabilidad' })
@Index('idx_unique_currencies_code', ['code'], { unique: true, where: '"deleted_at" IS NULL' })
export class Currency extends BaseAuditEntity {
  @Column({ type: 'varchar', length: 10 })
  code: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 10 })
  symbol: string;

  @Column({ name: 'is_base', type: 'boolean', default: false })
  isBase: boolean;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
}
