import { Entity, Column, ManyToOne, OneToMany, JoinColumn, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import { VoucherType } from './voucher-type.entity';
import { FiscalYear } from './fiscal-year.entity';
import { AccountingPeriod } from './accounting-period.entity';
import type { AccountingVoucherLine } from './accounting-voucher-line.entity';
import type { Branch } from '../../../administration/branches/domain/entities/branch.entity';
import type { AuthorizationRequest } from '../../../administration/authorizations/domain/entities/authorization-request.entity';

export type VoucherStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'POSTED' | 'VOIDED';

@Entity({ name: 'accounting_vouchers', schema: 'contabilidad' })
@Index('idx_unique_accounting_vouchers_number', ['voucherNumber'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class AccountingVoucher extends BaseAuditEntity {
  @Column({ name: 'voucher_number', type: 'varchar', length: 30 })
  voucherNumber: string;

  @Column({ name: 'sequence_number', type: 'int' })
  sequenceNumber: number;

  @Column({ name: 'voucher_type_id', type: 'uuid' })
  voucherTypeId: string;

  @ManyToOne(() => VoucherType, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'voucher_type_id' })
  voucherType?: VoucherType;

  @Column({ name: 'fiscal_year_id', type: 'uuid' })
  fiscalYearId: string;

  @ManyToOne(() => FiscalYear, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'fiscal_year_id' })
  fiscalYear?: FiscalYear;

  @Column({ name: 'accounting_period_id', type: 'uuid' })
  accountingPeriodId: string;

  @ManyToOne(() => AccountingPeriod, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'accounting_period_id' })
  accountingPeriod?: AccountingPeriod;

  @Column({ name: 'branch_id', type: 'uuid', nullable: true })
  branchId?: string | null;

  @ManyToOne('Branch', { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'branch_id' })
  branch?: Branch | null;

  @Column({ name: 'accounting_date', type: 'date' })
  accountingDate: string;

  @Column({ name: 'currency_code', type: 'varchar', length: 10, default: 'BOB' })
  currencyCode: string;

  @Column({ name: 'exchange_rate', type: 'numeric', precision: 12, scale: 6, default: 6.96 })
  exchangeRate: number;

  @Column({ type: 'varchar', length: 200, nullable: true })
  beneficiary?: string | null;

  @Column({ name: 'reference_document', type: 'varchar', length: 100, nullable: true })
  referenceDocument?: string | null;

  @Column({ type: 'text' })
  gloss: string;

  @Column({ name: 'total_debit_bob', type: 'numeric', precision: 14, scale: 2, default: 0 })
  totalDebitBob: number;

  @Column({ name: 'total_credit_bob', type: 'numeric', precision: 14, scale: 2, default: 0 })
  totalCreditBob: number;

  @Column({ name: 'total_debit_usd', type: 'numeric', precision: 14, scale: 2, default: 0 })
  totalDebitUsd: number;

  @Column({ name: 'total_credit_usd', type: 'numeric', precision: 14, scale: 2, default: 0 })
  totalCreditUsd: number;

  @Column({ type: 'varchar', length: 25, default: 'DRAFT' })
  status: VoucherStatus;

  @Column({ name: 'source_module', type: 'varchar', length: 40, default: 'CONTABILIDAD' })
  sourceModule: string;

  @Column({ name: 'source_reference_id', type: 'varchar', length: 100, nullable: true })
  sourceReferenceId?: string | null;

  @Column({ name: 'authorization_request_id', type: 'uuid', nullable: true })
  authorizationRequestId?: string | null;

  @ManyToOne('AuthorizationRequest', { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'authorization_request_id' })
  authorizationRequest?: AuthorizationRequest | null;

  @Column({ name: 'reversed_voucher_id', type: 'uuid', nullable: true })
  reversedVoucherId?: string | null;

  @Column({ name: 'posted_at', type: 'timestamptz', nullable: true })
  postedAt?: Date | null;

  @Column({ name: 'posted_by', type: 'varchar', length: 100, nullable: true })
  postedBy?: string | null;

  @Column({ name: 'voided_at', type: 'timestamptz', nullable: true })
  voidedAt?: Date | null;

  @Column({ name: 'voided_by', type: 'varchar', length: 100, nullable: true })
  voidedBy?: string | null;

  @Column({ name: 'void_reason', type: 'text', nullable: true })
  voidReason?: string | null;

  @OneToMany('AccountingVoucherLine', 'voucher', { cascade: false })
  lines?: AccountingVoucherLine[];
}
