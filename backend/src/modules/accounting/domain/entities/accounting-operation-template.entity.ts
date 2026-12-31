import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import { VoucherType } from './voucher-type.entity';
import { Account } from './account.entity';

@Entity({ name: 'accounting_operation_templates', schema: 'contabilidad' })
@Index('idx_unique_op_templates_code', ['code'], { unique: true, where: '"deleted_at" IS NULL' })
export class AccountingOperationTemplate extends BaseAuditEntity {
  @Column({ type: 'varchar', length: 50 })
  code: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ name: 'source_module', type: 'varchar', length: 40 })
  sourceModule: string;

  @Column({ name: 'currency_code', type: 'varchar', length: 10, default: 'BOB' })
  currencyCode: string;

  @Column({ name: 'voucher_type_id', type: 'uuid' })
  voucherTypeId: string;

  @ManyToOne(() => VoucherType, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'voucher_type_id' })
  voucherType?: VoucherType;

  @Column({ name: 'debit_account_id', type: 'uuid' })
  debitAccountId: string;

  @ManyToOne(() => Account, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'debit_account_id' })
  debitAccount?: Account;

  @Column({ name: 'credit_account_id', type: 'uuid' })
  creditAccountId: string;

  @ManyToOne(() => Account, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'credit_account_id' })
  creditAccount?: Account;

  @Column({ name: 'default_gloss', type: 'text', nullable: true })
  defaultGloss?: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
}
