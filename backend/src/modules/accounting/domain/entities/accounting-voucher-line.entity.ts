import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import type { AccountingVoucher } from './accounting-voucher.entity';
import { Account } from './account.entity';
import { AnalysisConcept } from './analysis-concept.entity';

@Entity({ name: 'accounting_voucher_lines', schema: 'contabilidad' })
export class AccountingVoucherLine extends BaseAuditEntity {
  @Column({ name: 'voucher_id', type: 'uuid' })
  voucherId: string;

  @ManyToOne('AccountingVoucher', 'lines', { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'voucher_id' })
  voucher?: AccountingVoucher;

  @Column({ name: 'line_number', type: 'int' })
  lineNumber: number;

  @Column({ name: 'account_id', type: 'uuid' })
  accountId: string;

  @ManyToOne(() => Account, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'account_id' })
  account?: Account;

  @Column({ name: 'analysis_concept_id', type: 'uuid', nullable: true })
  analysisConceptId?: string | null;

  @ManyToOne(() => AnalysisConcept, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'analysis_concept_id' })
  analysisConcept?: AnalysisConcept | null;

  @Column({ type: 'text', nullable: true })
  gloss?: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  reference?: string | null;

  @Column({ name: 'debit_bob', type: 'numeric', precision: 14, scale: 2, default: 0 })
  debitBob: number;

  @Column({ name: 'credit_bob', type: 'numeric', precision: 14, scale: 2, default: 0 })
  creditBob: number;

  @Column({ name: 'debit_usd', type: 'numeric', precision: 14, scale: 2, default: 0 })
  debitUsd: number;

  @Column({ name: 'credit_usd', type: 'numeric', precision: 14, scale: 2, default: 0 })
  creditUsd: number;
}
