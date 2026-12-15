import { Entity, Column, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import type { NumberingMode } from '../enums/accounting.enums';

@Entity({ name: 'voucher_types', schema: 'contabilidad' })
@Index('idx_unique_voucher_types_code', ['code'], { unique: true, where: '"deleted_at" IS NULL' })
export class VoucherType extends BaseAuditEntity {
  @Column({ type: 'varchar', length: 10 })
  code: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ name: 'numbering_mode', type: 'varchar', length: 20, default: 'MONTHLY' })
  numberingMode: NumberingMode;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
}
