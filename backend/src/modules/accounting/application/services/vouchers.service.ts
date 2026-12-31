import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { AccountingVoucher } from '../../domain/entities/accounting-voucher.entity';
import { AccountingVoucherLine } from '../../domain/entities/accounting-voucher-line.entity';
import { AccountingOperationTemplate } from '../../domain/entities/accounting-operation-template.entity';
import { VoucherType } from '../../domain/entities/voucher-type.entity';
import { AccountingPeriod } from '../../domain/entities/accounting-period.entity';
import { Account } from '../../domain/entities/account.entity';
import { User } from '../../../administration/users/entities/user.entity';
import { AuthorizationRequest } from '../../../administration/authorizations/domain/entities/authorization-request.entity';
import { AuthorizationsService } from '../../../administration/authorizations/application/services/authorizations.service';
import {
  CreateOperationTemplateDto,
  CreateVoucherDto,
  CreateVoucherLineDto,
  ExecuteOperationTemplateDto,
  OperationTemplateLineDto,
  UpdateOperationTemplateDto,
  UpdateVoucherDto,
  VoidVoucherDto,
  VoucherQueryDto,
} from '../dtos/voucher.dto';
import { PaginatedResponseDto } from '../../../../common/dtos/paginated-response.dto';
import { AuditService } from '../../../administration/audit/services/audit.service';
import { AuditAction } from '../../../administration/audit/entities/audit-log.entity';
import * as path from 'path';
import type { Content, TableCell, TDocumentDefinitions } from 'pdfmake/interfaces';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const PdfPrinter = require('pdfmake/js/Printer').default;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const VirtualFs = require('pdfmake/js/virtual-fs').default;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const URLResolver = require('pdfmake/js/URLResolver').default;

export interface CorrelativityReportItem {
  voucherTypeCode: string;
  voucherTypeName: string;
  periodName: string;
  count: number;
  minSequence: number;
  maxSequence: number;
  missingSequences: number[];
  isCorrelative: boolean;
}

export interface AutoPostFromTemplateInput {
  templateCode: string;
  accountingDate: string;
  amountBob: number;
  amounts?: Record<string, number>;
  exchangeRate: number;
  branchId?: string | null;
  beneficiary?: string | null;
  referenceDocument?: string | null;
  gloss?: string;
  analysisConceptId?: string | null;
  postImmediately?: boolean;
  sourceReferenceId?: string;
  currentUserId: string;
  currentUserEmail?: string;
}

export interface OperationTemplateLineView {
  id: string;
  lineNumber: number;
  side: 'DEBIT' | 'CREDIT';
  accountId: string;
  accountCode: string;
  accountName: string;
  accountCurrency: string;
  amountConcept: string;
  percentage: number;
  analysisConceptId: string | null;
  analysisConceptName: string | null;
  lineGloss: string | null;
}

export interface OperationTemplateWithLines extends AccountingOperationTemplate {
  lines: OperationTemplateLineView[];
}

@Injectable()
export class VouchersService {
  constructor(
    @InjectRepository(AccountingVoucher)
    private readonly voucherRepository: Repository<AccountingVoucher>,
    @InjectRepository(AccountingVoucherLine)
    private readonly lineRepository: Repository<AccountingVoucherLine>,
    @InjectRepository(AccountingOperationTemplate)
    private readonly templateRepository: Repository<AccountingOperationTemplate>,
    @InjectRepository(VoucherType)
    private readonly voucherTypeRepository: Repository<VoucherType>,
    @InjectRepository(AccountingPeriod)
    private readonly periodRepository: Repository<AccountingPeriod>,
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(AuthorizationRequest)
    private readonly authReqRepository: Repository<AuthorizationRequest>,
    private readonly authorizationsService: AuthorizationsService,
    private readonly auditService: AuditService,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(query: VoucherQueryDto): Promise<PaginatedResponseDto<AccountingVoucher>> {
    const { page, limit, search, status, voucherTypeId, branchId, dateFrom, dateTo } = query;
    const skip = (page - 1) * limit;

    const qb = this.voucherRepository
      .createQueryBuilder('v')
      .leftJoinAndSelect('v.voucherType', 'voucherType')
      .leftJoinAndSelect('v.branch', 'branch')
      .leftJoinAndSelect('v.accountingPeriod', 'accountingPeriod')
      .leftJoinAndSelect('v.authorizationRequest', 'authorizationRequest')
      .orderBy('v.accountingDate', 'DESC')
      .addOrderBy('v.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (status) qb.andWhere('v.status = :status', { status });
    if (voucherTypeId) qb.andWhere('v.voucherTypeId = :voucherTypeId', { voucherTypeId });
    if (branchId) qb.andWhere('v.branchId = :branchId', { branchId });
    if (dateFrom) qb.andWhere('v.accountingDate >= :dateFrom', { dateFrom });
    if (dateTo) qb.andWhere('v.accountingDate <= :dateTo', { dateTo });
    if (search && search.trim()) {
      qb.andWhere(
        '(v.voucherNumber ILIKE :search OR v.gloss ILIKE :search OR v.beneficiary ILIKE :search OR v.referenceDocument ILIKE :search)',
        { search: `%${search.trim()}%` },
      );
    }

    const [rows, total] = await qb.getManyAndCount();
    return new PaginatedResponseDto(rows, total, page, limit);
  }

  async findOne(id: string): Promise<AccountingVoucher> {
    const voucher = await this.voucherRepository.findOne({
      where: { id },
      relations: [
        'voucherType',
        'fiscalYear',
        'accountingPeriod',
        'branch',
        'authorizationRequest',
        'lines',
        'lines.account',
        'lines.analysisConcept',
      ],
    });
    if (!voucher) {
      throw new NotFoundException(`Comprobante "${id}" no encontrado`);
    }
    if (voucher.lines) {
      voucher.lines.sort((a, b) => a.lineNumber - b.lineNumber);
    }
    return voucher;
  }

  async generateVoucherPdf(id: string, userName: string): Promise<any> {
    const voucher = await this.findOne(id);
    if (voucher.status !== 'POSTED') {
      throw new BadRequestException('Solo se pueden imprimir comprobantes en estado Contabilizado.');
    }

    const parts = String(voucher.accountingDate).split('T')[0].split('-');
    const formattedDate = parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : voucher.accountingDate;

    const lineRows: TableCell[][] = (voucher.lines || []).map((line) => [
      { text: `${line.account?.code || ''} — ${line.account?.name || ''}`, fontSize: 7.5 },
      { text: line.gloss || '', fontSize: 7.5 },
      { text: Number(line.debitBob).toFixed(2), alignment: 'right', fontSize: 7.5 },
      { text: Number(line.creditBob).toFixed(2), alignment: 'right', fontSize: 7.5 },
      { text: Number(line.debitUsd).toFixed(2), alignment: 'right', fontSize: 7.5 },
      { text: Number(line.creditUsd).toFixed(2), alignment: 'right', fontSize: 7.5 },
    ]);

    const content: Content = [
      {
        table: {
          widths: ['*', '*'],
          body: [
            [
              { text: `Tipo: ${voucher.voucherType?.code || ''} — ${voucher.voucherType?.name || ''}`, fontSize: 8 },
              { text: `Fecha: ${formattedDate}`, fontSize: 8 },
            ],
            [
              { text: `Agencia: ${voucher.branch?.name || 'Central'}`, fontSize: 8 },
              { text: `Tipo de Cambio: ${Number(voucher.exchangeRate).toFixed(2)}`, fontSize: 8 },
            ],
            [
              { text: `Beneficiario: ${voucher.beneficiary || 'N/A'}`, fontSize: 8 },
              { text: `Doc. Referencia: ${voucher.referenceDocument || 'N/A'}`, fontSize: 8 },
            ],
            [
              { text: `Glosa: ${voucher.gloss}`, colSpan: 2, fontSize: 8 },
              {},
            ],
          ],
        },
        layout: 'noBorders',
        margin: [0, 0, 0, 8],
      },
      {
        table: {
          headerRows: 1,
          widths: ['26%', '*', 56, 56, 52, 52],
          body: [
            [
              { text: 'Cuenta', style: 'tableHeader', fontSize: 8 },
              { text: 'Glosa', style: 'tableHeader', fontSize: 8 },
              { text: 'Debe Bs.', style: 'tableHeader', alignment: 'right', fontSize: 8 },
              { text: 'Haber Bs.', style: 'tableHeader', alignment: 'right', fontSize: 8 },
              { text: 'Debe $us', style: 'tableHeader', alignment: 'right', fontSize: 8 },
              { text: 'Haber $us', style: 'tableHeader', alignment: 'right', fontSize: 8 },
            ],
            ...lineRows,
            [
              { text: 'TOTALES', colSpan: 2, alignment: 'right', bold: true, fontSize: 8, fillColor: '#f5f5f5' },
              {},
              { text: Number(voucher.totalDebitBob).toFixed(2), alignment: 'right', bold: true, fontSize: 8, fillColor: '#f5f5f5' },
              { text: Number(voucher.totalCreditBob).toFixed(2), alignment: 'right', bold: true, fontSize: 8, fillColor: '#f5f5f5' },
              { text: Number(voucher.totalDebitUsd).toFixed(2), alignment: 'right', bold: true, fontSize: 8, fillColor: '#f5f5f5' },
              { text: Number(voucher.totalCreditUsd).toFixed(2), alignment: 'right', bold: true, fontSize: 8, fillColor: '#f5f5f5' },
            ],
          ],
        },
        layout: 'lightHorizontalLines',
      },
      {
        columns: [
          { text: '_________________________\nElaborado por', alignment: 'center', fontSize: 7.5, margin: [0, 40, 0, 0] },
          { text: '_________________________\nRevisado por', alignment: 'center', fontSize: 7.5, margin: [0, 40, 0, 0] },
          { text: '_________________________\nAprobado por', alignment: 'center', fontSize: 7.5, margin: [0, 40, 0, 0] },
        ],
      },
    ];

    const docDefinition: TDocumentDefinitions = {
      pageSize: 'A4',
      pageMargins: [40, 52, 40, 45],
      header: {
        margin: [40, 25, 40, 0],
        stack: [
          {
            columns: [
              { text: 'SISTEMA FINANCIERO CONTABLE', fontSize: 8.5, bold: true },
              { text: `COMPROBANTE ${voucher.voucherNumber}`, fontSize: 10.5, bold: true, alignment: 'right' },
            ],
          },
          {
            canvas: [{ type: 'line', x1: 0, y1: 6, x2: 515, y2: 6, lineWidth: 0.8, lineColor: '#000000' }],
          },
        ],
      },
      footer: (currentPage: number, pageCount: number) => ({
        margin: [40, 0, 40, 0],
        columns: [
          { text: `Generado por: ${userName}`, fontSize: 7, italics: true },
          { text: `Página ${currentPage} de ${pageCount}`, alignment: 'right', fontSize: 7 },
        ],
      }),
      content,
      styles: {
        tableHeader: { bold: true, fontSize: 8, color: 'black', fillColor: '#f3f3f3' },
      },
      defaultStyle: { font: 'Roboto', color: 'black' },
    };

    const fonts = {
      Roboto: {
        normal: path.join(process.cwd(), 'node_modules/pdfmake/fonts/Roboto/Roboto-Regular.ttf'),
        bold: path.join(process.cwd(), 'node_modules/pdfmake/fonts/Roboto/Roboto-Medium.ttf'),
        italics: path.join(process.cwd(), 'node_modules/pdfmake/fonts/Roboto/Roboto-Italic.ttf'),
        bolditalics: path.join(process.cwd(), 'node_modules/pdfmake/fonts/Roboto/Roboto-MediumItalic.ttf'),
      },
    };
    const printer = new PdfPrinter(fonts, VirtualFs, new URLResolver(VirtualFs));
    return printer.createPdfKitDocument(docDefinition);
  }

  async create(
    dto: CreateVoucherDto,
    currentUserId: string,
    currentUserEmail?: string,
    sourceModule = 'CONTABILIDAD',
    sourceReferenceId?: string | null,
  ): Promise<AccountingVoucher> {
    const voucherType = await this.voucherTypeRepository.findOne({
      where: { id: dto.voucherTypeId, isActive: true },
    });
    if (!voucherType) {
      throw new BadRequestException('Tipo de comprobante inválido o inactivo');
    }

    const period = await this.resolveOpenPeriod(dto.accountingDate);
    const prepared = await this.validateAndPrepareLines(dto.lines, dto.exchangeRate, Boolean(dto.postImmediately));

    const user = await this.userRepository.findOne({ where: { id: currentUserId } });
    const branchId = dto.branchId || user?.branchId || null;

    const { sequenceNumber, voucherNumber } = await this.generateNextVoucherNumber(
      voucherType,
      period,
    );

    const savedVoucher = await this.dataSource.transaction(async (manager) => {
      const voucher = manager.create(AccountingVoucher, {
        voucherNumber,
        sequenceNumber,
        voucherTypeId: voucherType.id,
        fiscalYearId: period.fiscalYearId,
        accountingPeriodId: period.id,
        branchId,
        accountingDate: dto.accountingDate,
        currencyCode: (dto.currencyCode || 'BOB').toUpperCase(),
        exchangeRate: dto.exchangeRate,
        beneficiary: dto.beneficiary?.trim() || null,
        referenceDocument: dto.referenceDocument?.trim() || null,
        gloss: dto.gloss.trim(),
        totalDebitBob: prepared.totalDebitBob,
        totalCreditBob: prepared.totalCreditBob,
        totalDebitUsd: prepared.totalDebitUsd,
        totalCreditUsd: prepared.totalCreditUsd,
        status: 'DRAFT',
        sourceModule,
        sourceReferenceId: sourceReferenceId || null,
        createdBy: currentUserEmail || currentUserId,
      });

      const created = await manager.save(voucher);

      const lineEntities = prepared.lines.map((l, idx) =>
        manager.create(AccountingVoucherLine, {
          voucherId: created.id,
          lineNumber: idx + 1,
          accountId: l.accountId,
          analysisConceptId: l.analysisConceptId ?? null,
          gloss: l.gloss?.trim() || dto.gloss.trim(),
          reference: l.reference?.trim() || null,
          debitBob: l.debitBob,
          creditBob: l.creditBob,
          debitUsd: l.debitUsd,
          creditUsd: l.creditUsd,
          createdBy: currentUserEmail || currentUserId,
        }),
      );
      await manager.save(lineEntities);
      return created;
    });

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'accounting_vouchers',
      metadata: {
        voucherId: savedVoucher.id,
        voucherNumber: savedVoucher.voucherNumber,
        totalDebitBob: savedVoucher.totalDebitBob,
        sourceModule,
      },
    });

    if (dto.postImmediately) {
      return this.postVoucher(savedVoucher.id, currentUserId, currentUserEmail);
    }

    return this.findOne(savedVoucher.id);
  }

  async update(
    id: string,
    dto: UpdateVoucherDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<AccountingVoucher> {
    const voucher = await this.findOne(id);
    if (voucher.status !== 'DRAFT') {
      throw new BadRequestException(
        `Solo se pueden editar comprobantes en estado BORRADOR (estado actual: ${voucher.status}).`,
      );
    }

    const nextDate = dto.accountingDate ?? voucher.accountingDate;
    const period = await this.resolveOpenPeriod(nextDate);
    const exchangeRate = dto.exchangeRate ?? Number(voucher.exchangeRate);

    let prepared: Awaited<ReturnType<typeof this.validateAndPrepareLines>> | null = null;
    if (dto.lines) {
      prepared = await this.validateAndPrepareLines(dto.lines, exchangeRate, false);
    }

    await this.dataSource.transaction(async (manager) => {
      voucher.accountingDate = nextDate;
      voucher.fiscalYearId = period.fiscalYearId;
      voucher.accountingPeriodId = period.id;
      voucher.exchangeRate = exchangeRate;
      if (dto.branchId !== undefined) voucher.branchId = dto.branchId || null;
      if (dto.currencyCode !== undefined) voucher.currencyCode = dto.currencyCode.toUpperCase();
      if (dto.beneficiary !== undefined) voucher.beneficiary = dto.beneficiary?.trim() || null;
      if (dto.referenceDocument !== undefined) voucher.referenceDocument = dto.referenceDocument?.trim() || null;
      if (dto.gloss !== undefined) voucher.gloss = dto.gloss.trim();
      voucher.updatedBy = currentUserEmail || currentUserId;

      if (prepared) {
        voucher.totalDebitBob = prepared.totalDebitBob;
        voucher.totalCreditBob = prepared.totalCreditBob;
        voucher.totalDebitUsd = prepared.totalDebitUsd;
        voucher.totalCreditUsd = prepared.totalCreditUsd;
        await manager.softDelete(AccountingVoucherLine, { voucherId: voucher.id });
        const newLines = prepared.lines.map((l, idx) =>
          manager.create(AccountingVoucherLine, {
            voucherId: voucher.id,
            lineNumber: idx + 1,
            accountId: l.accountId,
            analysisConceptId: l.analysisConceptId ?? null,
            gloss: l.gloss?.trim() || voucher.gloss,
            reference: l.reference?.trim() || null,
            debitBob: l.debitBob,
            creditBob: l.creditBob,
            debitUsd: l.debitUsd,
            creditUsd: l.creditUsd,
            createdBy: currentUserEmail || currentUserId,
          }),
        );
        await manager.save(newLines);
      }

      await manager.save(voucher);
    });

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'accounting_vouchers',
      metadata: { voucherId: voucher.id, voucherNumber: voucher.voucherNumber },
    });

    return this.findOne(id);
  }

  async postVoucher(
    id: string,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<AccountingVoucher> {
    const voucher = await this.findOne(id);
    if (voucher.status === 'POSTED') {
      throw new BadRequestException('El comprobante ya está contabilizado.');
    }
    if (voucher.status === 'VOIDED') {
      throw new BadRequestException('No se puede contabilizar un comprobante anulado.');
    }

    await this.resolveOpenPeriod(voucher.accountingDate);

    // Verificar partida doble estricta
    const diffBob = Math.abs(Number(voucher.totalDebitBob) - Number(voucher.totalCreditBob));
    const diffUsd = Math.abs(Number(voucher.totalDebitUsd) - Number(voucher.totalCreditUsd));
    if (Number(voucher.totalDebitBob) <= 0 || diffBob >= 0.01 || diffUsd >= 0.01) {
      throw new BadRequestException(
        `El comprobante está descuadrado (Debe Bs: ${voucher.totalDebitBob} vs Haber Bs: ${voucher.totalCreditBob}).`,
      );
    }

    // Control Maker-Checker: si el monto supera el límite de autonomía del usuario
    const user = await this.userRepository.findOne({ where: { id: currentUserId } });
    const limit = Number(user?.maxApprovalAmount ?? 0);
    const amountBob = Number(voucher.totalDebitBob);

    if (limit > 0 && amountBob > limit) {
      let authReq: AuthorizationRequest | null = null;
      if (voucher.authorizationRequestId) {
        authReq = await this.authReqRepository.findOne({
          where: { id: voucher.authorizationRequestId },
        });
      }

      if (!authReq || authReq.status !== 'APPROVED') {
        if (!authReq || authReq.status === 'REJECTED') {
          const createdAuth = await this.authorizationsService.create(
            {
              module: 'CONTABILIDAD',
              operationType: 'CONTABILIZAR_COMPROBANTE',
              operationReference: voucher.voucherNumber,
              title: `Aprobación comprobante ${voucher.voucherNumber}`,
              description: voucher.gloss,
              clientReference: voucher.beneficiary || undefined,
              currency: 'BOB',
              amount: amountBob,
              exchangeRate: Number(voucher.exchangeRate),
              branchId: voucher.branchId || undefined,
            },
            currentUserId,
            currentUserEmail,
          );
          voucher.authorizationRequestId = createdAuth.id;
        }
        voucher.status = 'PENDING_APPROVAL';
        voucher.updatedBy = currentUserEmail || currentUserId;
        await this.voucherRepository.save(voucher);
        return this.findOne(voucher.id);
      }
    }

    voucher.status = 'POSTED';
    voucher.postedAt = new Date();
    voucher.postedBy = currentUserEmail || currentUserId;
    voucher.updatedBy = currentUserEmail || currentUserId;
    await this.voucherRepository.save(voucher);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'accounting_vouchers',
      metadata: {
        voucherId: voucher.id,
        voucherNumber: voucher.voucherNumber,
        action: 'post_voucher',
        totalDebitBob: voucher.totalDebitBob,
      },
    });

    return this.findOne(voucher.id);
  }

  async voidVoucher(
    id: string,
    dto: VoidVoucherDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<AccountingVoucher> {
    const voucher = await this.findOne(id);
    if (voucher.status === 'VOIDED') {
      throw new BadRequestException('El comprobante ya se encuentra anulado.');
    }

    const wasPosted = voucher.status === 'POSTED';
    if (wasPosted) {
      await this.resolveOpenPeriod(voucher.accountingDate);
    }

    voucher.status = 'VOIDED';
    voucher.voidedAt = new Date();
    voucher.voidedBy = currentUserEmail || currentUserId;
    voucher.voidReason = dto.reason.trim();
    voucher.updatedBy = currentUserEmail || currentUserId;
    await this.voucherRepository.save(voucher);

    // Si estaba contabilizado, generar contra-asiento de reversión automático (inmutabilidad contable)
    if (wasPosted && voucher.lines && voucher.lines.length > 0) {
      const reversedLines: CreateVoucherLineDto[] = voucher.lines.map((l) => ({
        accountId: l.accountId,
        analysisConceptId: l.analysisConceptId || null,
        gloss: `Reversión de ${voucher.voucherNumber}: ${l.gloss || ''}`.trim(),
        reference: voucher.voucherNumber,
        debitBob: Number(l.creditBob),
        creditBob: Number(l.debitBob),
        debitUsd: Number(l.creditUsd),
        creditUsd: Number(l.debitUsd),
      }));

      const reversal = await this.create(
        {
          voucherTypeId: voucher.voucherTypeId,
          branchId: voucher.branchId,
          accountingDate: voucher.accountingDate,
          currencyCode: voucher.currencyCode,
          exchangeRate: Number(voucher.exchangeRate),
          beneficiary: voucher.beneficiary,
          referenceDocument: voucher.voucherNumber,
          gloss: `CONTRA-ASIENTO REVERSIÓN ${voucher.voucherNumber} — Motivo: ${dto.reason.trim()}`,
          postImmediately: false,
          lines: reversedLines,
        },
        currentUserId,
        currentUserEmail,
        voucher.sourceModule,
        voucher.id,
      );

      await this.voucherRepository.update(
        { id: reversal.id },
        {
          reversedVoucherId: voucher.id,
          status: 'POSTED',
          postedAt: new Date(),
          postedBy: currentUserEmail || currentUserId,
        },
      );
    }

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'accounting_vouchers',
      metadata: {
        voucherId: voucher.id,
        voucherNumber: voucher.voucherNumber,
        action: 'void_voucher',
        wasPosted,
        reason: dto.reason.trim(),
      },
    });

    return this.findOne(voucher.id);
  }

  async getCorrelativityCheck(): Promise<CorrelativityReportItem[]> {
    const vouchers = await this.voucherRepository.find({
      relations: ['voucherType', 'accountingPeriod'],
      order: { sequenceNumber: 'ASC' },
    });

    const groups = new Map<string, AccountingVoucher[]>();
    for (const v of vouchers) {
      const key = `${v.voucherTypeId}::${v.accountingPeriodId}`;
      const list = groups.get(key) || [];
      list.push(v);
      groups.set(key, list);
    }

    const report: CorrelativityReportItem[] = [];
    for (const list of groups.values()) {
      const seqs = list.map((v) => v.sequenceNumber).sort((a, b) => a - b);
      const minSeq = seqs[0];
      const maxSeq = seqs[seqs.length - 1];
      const set = new Set(seqs);
      const missing: number[] = [];
      for (let i = 1; i <= maxSeq; i += 1) {
        if (!set.has(i)) missing.push(i);
      }

      report.push({
        voucherTypeCode: list[0].voucherType?.code || '-',
        voucherTypeName: list[0].voucherType?.name || '-',
        periodName: list[0].accountingPeriod?.name || '-',
        count: list.length,
        minSequence: minSeq,
        maxSequence: maxSeq,
        missingSequences: missing,
        isCorrelative: missing.length === 0,
      });
    }

    return report;
  }

  // --- Plantillas de Asientos Automáticos (Motor Multi-línea para Cajas, Créditos y Ahorros) ---
  async findAllTemplates(): Promise<OperationTemplateWithLines[]> {
    const templates = await this.templateRepository.find({
      relations: ['voucherType', 'debitAccount', 'creditAccount'],
      order: { sourceModule: 'ASC', code: 'ASC' },
    });
    if (templates.length === 0) return [];

    const ids = templates.map((t) => t.id);
    const lineRows = (await this.dataSource.query(
      `
      SELECT l.id, l.template_id, l.line_number, l.side, l.account_id,
             a.code AS account_code, a.name AS account_name, a.currency_code AS account_currency,
             l.amount_concept, l.percentage, l.analysis_concept_id,
             ac.name AS analysis_concept_name, l.line_gloss
      FROM contabilidad.accounting_operation_template_lines l
      JOIN contabilidad.accounts a ON a.id = l.account_id
      LEFT JOIN contabilidad.analysis_concepts ac ON ac.id = l.analysis_concept_id
      WHERE l.deleted_at IS NULL AND l.template_id = ANY($1::uuid[])
      ORDER BY l.template_id, l.line_number ASC
      `,
      [ids],
    )) as Array<Record<string, unknown>>;

    const linesByTemplate = new Map<string, OperationTemplateLineView[]>();
    for (const row of lineRows) {
      const tplId = String(row.template_id);
      const list = linesByTemplate.get(tplId) ?? [];
      list.push({
        id: String(row.id),
        lineNumber: Number(row.line_number),
        side: row.side as 'DEBIT' | 'CREDIT',
        accountId: String(row.account_id),
        accountCode: String(row.account_code),
        accountName: String(row.account_name),
        accountCurrency: String(row.account_currency),
        amountConcept: String(row.amount_concept),
        percentage: Number(row.percentage),
        analysisConceptId: row.analysis_concept_id ? String(row.analysis_concept_id) : null,
        analysisConceptName: row.analysis_concept_name ? String(row.analysis_concept_name) : null,
        lineGloss: row.line_gloss ? String(row.line_gloss) : null,
      });
      linesByTemplate.set(tplId, list);
    }

    return templates.map((t) => {
      const lines = linesByTemplate.get(t.id) ?? [
        {
          id: `${t.id}-d`,
          lineNumber: 1,
          side: 'DEBIT' as const,
          accountId: t.debitAccountId,
          accountCode: t.debitAccount?.code || '',
          accountName: t.debitAccount?.name || '',
          accountCurrency: t.debitAccount?.currencyCode || 'BOB',
          amountConcept: 'TOTAL',
          percentage: 100,
          analysisConceptId: null,
          analysisConceptName: null,
          lineGloss: null,
        },
        {
          id: `${t.id}-c`,
          lineNumber: 2,
          side: 'CREDIT' as const,
          accountId: t.creditAccountId,
          accountCode: t.creditAccount?.code || '',
          accountName: t.creditAccount?.name || '',
          accountCurrency: t.creditAccount?.currencyCode || 'BOB',
          amountConcept: 'TOTAL',
          percentage: 100,
          analysisConceptId: null,
          analysisConceptName: null,
          lineGloss: null,
        },
      ];
      return Object.assign(t, { lines });
    });
  }

  private async normalizeAndValidateTemplateLines(
    dto: Pick<CreateOperationTemplateDto | UpdateOperationTemplateDto, 'lines' | 'debitAccountId' | 'creditAccountId'>,
  ): Promise<{ lines: OperationTemplateLineDto[]; firstDebitId: string; firstCreditId: string }> {
    let lines: OperationTemplateLineDto[] = [];
    if (dto.lines && dto.lines.length > 0) {
      lines = dto.lines;
    } else if (dto.debitAccountId && dto.creditAccountId) {
      lines = [
        { side: 'DEBIT', accountId: dto.debitAccountId, amountConcept: 'TOTAL', percentage: 100 },
        { side: 'CREDIT', accountId: dto.creditAccountId, amountConcept: 'TOTAL', percentage: 100 },
      ];
    }

    if (lines.length < 2) {
      throw new BadRequestException('La plantilla debe tener al menos 2 líneas (Debe y Haber).');
    }

    const hasDebit = lines.some((l) => l.side === 'DEBIT');
    const hasCredit = lines.some((l) => l.side === 'CREDIT');
    if (!hasDebit || !hasCredit) {
      throw new BadRequestException('La plantilla debe incluir al menos una línea DEBIT y una CREDIT.');
    }

    for (const line of lines) {
      await this.assertMovementAccount(line.accountId);
    }

    const firstDebit = lines.find((l) => l.side === 'DEBIT')!;
    const firstCredit = lines.find((l) => l.side === 'CREDIT')!;
    return { lines, firstDebitId: firstDebit.accountId, firstCreditId: firstCredit.accountId };
  }

  async createTemplate(
    dto: CreateOperationTemplateDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<OperationTemplateWithLines> {
    const code = dto.code.trim().toUpperCase();
    const existing = await this.templateRepository.findOne({ where: { code } });
    if (existing) {
      throw new ConflictException(`Ya existe una plantilla con código "${code}"`);
    }

    const { lines, firstDebitId, firstCreditId } = await this.normalizeAndValidateTemplateLines(dto);
    const actor = currentUserEmail || currentUserId || null;

    const savedId = await this.dataSource.transaction(async (manager) => {
      const entity = manager.create(AccountingOperationTemplate, {
        code,
        name: dto.name.trim(),
        sourceModule: dto.sourceModule,
        currencyCode: (dto.currencyCode || 'BOB').toUpperCase(),
        voucherTypeId: dto.voucherTypeId,
        debitAccountId: firstDebitId,
        creditAccountId: firstCreditId,
        defaultGloss: dto.defaultGloss?.trim() || null,
        isActive: dto.isActive ?? true,
        createdBy: actor,
      });
      const saved = await manager.save(entity);

      for (let i = 0; i < lines.length; i++) {
        const l = lines[i];
        await manager.query(
          `
          INSERT INTO contabilidad.accounting_operation_template_lines
            (template_id, line_number, side, account_id, amount_concept, percentage, analysis_concept_id, line_gloss, created_by)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          `,
          [
            saved.id,
            i + 1,
            l.side,
            l.accountId,
            l.amountConcept || 'TOTAL',
            Number(l.percentage ?? 100),
            l.analysisConceptId || null,
            l.lineGloss?.trim() || null,
            actor,
          ],
        );
      }
      return saved.id;
    });

    if (currentUserId) {
      await this.auditService.log({
        userId: currentUserId,
        action: AuditAction.CREATE,
        resource: 'accounting_operation_templates',
        metadata: { templateId: savedId, code, lineCount: lines.length },
      });
    }

    const all = await this.findAllTemplates();
    return all.find((t) => t.id === savedId)!;
  }

  async updateTemplate(
    id: string,
    dto: UpdateOperationTemplateDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<OperationTemplateWithLines> {
    const entity = await this.templateRepository.findOne({ where: { id } });
    if (!entity) throw new NotFoundException(`Plantilla "${id}" no encontrada`);

    const actor = currentUserEmail || currentUserId || null;
    const hasLinesUpdate = Boolean(dto.lines && dto.lines.length > 0) || Boolean(dto.debitAccountId && dto.creditAccountId);
    const validated = hasLinesUpdate ? await this.normalizeAndValidateTemplateLines(dto) : null;

    await this.dataSource.transaction(async (manager) => {
      if (dto.name !== undefined) entity.name = dto.name.trim();
      if (dto.sourceModule !== undefined) entity.sourceModule = dto.sourceModule;
      if (dto.currencyCode !== undefined) entity.currencyCode = dto.currencyCode.toUpperCase();
      if (dto.voucherTypeId !== undefined) entity.voucherTypeId = dto.voucherTypeId;
      if (dto.defaultGloss !== undefined) entity.defaultGloss = dto.defaultGloss?.trim() || null;
      if (dto.isActive !== undefined) entity.isActive = dto.isActive;
      if (validated) {
        entity.debitAccountId = validated.firstDebitId;
        entity.creditAccountId = validated.firstCreditId;
      }
      entity.updatedBy = actor;
      await manager.save(entity);

      if (validated) {
        await manager.query(
          `UPDATE contabilidad.accounting_operation_template_lines SET deleted_at = NOW(), deleted_by = $2 WHERE template_id = $1 AND deleted_at IS NULL`,
          [id, actor],
        );
        for (let i = 0; i < validated.lines.length; i++) {
          const l = validated.lines[i];
          await manager.query(
            `
            INSERT INTO contabilidad.accounting_operation_template_lines
              (template_id, line_number, side, account_id, amount_concept, percentage, analysis_concept_id, line_gloss, created_by)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            `,
            [
              id,
              i + 1,
              l.side,
              l.accountId,
              l.amountConcept || 'TOTAL',
              Number(l.percentage ?? 100),
              l.analysisConceptId || null,
              l.lineGloss?.trim() || null,
              actor,
            ],
          );
        }
      }
    });

    if (currentUserId) {
      await this.auditService.log({
        userId: currentUserId,
        action: AuditAction.UPDATE,
        resource: 'accounting_operation_templates',
        metadata: { templateId: id, code: entity.code },
      });
    }

    const all = await this.findAllTemplates();
    return all.find((t) => t.id === id)!;
  }

  async deleteTemplate(id: string, currentUserId: string, currentUserEmail?: string): Promise<void> {
    const entity = await this.templateRepository.findOne({ where: { id } });
    if (!entity) throw new NotFoundException(`Plantilla "${id}" no encontrada`);

    const actor = currentUserEmail || currentUserId;
    await this.dataSource.transaction(async (manager) => {
      await manager.query(
        `UPDATE contabilidad.accounting_operation_template_lines SET deleted_at = NOW(), deleted_by = $2 WHERE template_id = $1 AND deleted_at IS NULL`,
        [id, actor],
      );
      entity.deletedBy = actor;
      await manager.save(entity);
      await manager.softDelete(AccountingOperationTemplate, id);
    });

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.DELETE,
      resource: 'accounting_operation_templates',
      metadata: { templateId: id, code: entity.code },
    });
  }

  async executeTemplate(
    id: string,
    dto: ExecuteOperationTemplateDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<AccountingVoucher> {
    const template = await this.templateRepository.findOne({ where: { id, isActive: true } });
    if (!template) {
      throw new NotFoundException(`Plantilla "${id}" no encontrada o inactiva`);
    }

    const totalAmount =
      dto.amount ??
      dto.amounts?.TOTAL ??
      Object.values(dto.amounts || {}).reduce((acc, v) => acc + Number(v || 0), 0);

    if (!totalAmount || totalAmount <= 0) {
      throw new BadRequestException('Debe especificar un importe válido mayor a cero.');
    }

    return this.postFromOperationTemplate({
      templateCode: template.code,
      accountingDate: dto.accountingDate,
      amountBob: totalAmount,
      amounts: dto.amounts,
      exchangeRate: dto.exchangeRate,
      branchId: dto.branchId,
      beneficiary: dto.beneficiary,
      referenceDocument: dto.referenceDocument,
      gloss: dto.gloss,
      analysisConceptId: dto.analysisConceptId,
      postImmediately: dto.postImmediately,
      currentUserId,
      currentUserEmail,
    });
  }

  async postFromOperationTemplate(input: AutoPostFromTemplateInput): Promise<AccountingVoucher> {
    const allTemplates = await this.findAllTemplates();
    const template = allTemplates.find(
      (t) => t.code === input.templateCode.trim().toUpperCase() && t.isActive,
    );
    if (!template) {
      throw new NotFoundException(
        `Plantilla contable automática "${input.templateCode}" no encontrada o inactiva`,
      );
    }

    const gloss = input.gloss || template.defaultGloss || template.name;
    const currency = (template.currencyCode || 'BOB').toUpperCase();
    const tc = Number(input.exchangeRate || 6.96);

    const voucherLines: CreateVoucherLineDto[] = template.lines
      .map((tplLine) => {
        const conceptKey = tplLine.amountConcept || 'TOTAL';
        const rawBase = input.amounts?.[conceptKey] ?? input.amounts?.TOTAL ?? input.amountBob;
        const lineAmount = Number(((Number(rawBase || 0) * Number(tplLine.percentage || 100)) / 100).toFixed(2));
        if (lineAmount <= 0) return null;

        const amountBob = currency === 'USD' ? Number((lineAmount * tc).toFixed(2)) : lineAmount;
        const amountUsd = currency === 'USD' ? lineAmount : Number((lineAmount / tc).toFixed(2));
        const isDebit = tplLine.side === 'DEBIT';

        return {
          accountId: tplLine.accountId,
          analysisConceptId: tplLine.analysisConceptId ?? input.analysisConceptId ?? null,
          gloss: tplLine.lineGloss || gloss,
          reference: input.referenceDocument ?? null,
          debitBob: isDebit ? amountBob : 0,
          creditBob: isDebit ? 0 : amountBob,
          debitUsd: isDebit ? amountUsd : 0,
          creditUsd: isDebit ? 0 : amountUsd,
        } as CreateVoucherLineDto;
      })
      .filter((l): l is CreateVoucherLineDto => l !== null);

    if (voucherLines.length < 2) {
      throw new BadRequestException(
        'La ejecución de la plantilla no generó al menos 2 líneas con importe mayor a cero.',
      );
    }

    return this.create(
      {
        voucherTypeId: template.voucherTypeId,
        branchId: input.branchId,
        accountingDate: input.accountingDate,
        currencyCode: currency,
        exchangeRate: tc,
        beneficiary: input.beneficiary,
        referenceDocument: input.referenceDocument,
        gloss,
        postImmediately: input.postImmediately ?? true,
        lines: voucherLines,
      },
      input.currentUserId,
      input.currentUserEmail,
      template.sourceModule,
      input.sourceReferenceId,
    );
  }

  // --- Helpers ---
  private async resolveOpenPeriod(accountingDate: string): Promise<AccountingPeriod> {
    const period = await this.periodRepository
      .createQueryBuilder('p')
      .where(':date >= p.startDate AND :date <= p.endDate', { date: accountingDate })
      .getOne();

    if (!period) {
      throw new BadRequestException(
        `No existe un período contable configurado para la fecha ${accountingDate}.`,
      );
    }
    if (period.status === 'CLOSED') {
      throw new BadRequestException(
        `El período contable "${period.name}" se encuentra CERRADO. No se permiten asientos ni modificaciones.`,
      );
    }
    return period;
  }

  private async assertMovementAccount(accountId: string): Promise<Account> {
    const acc = await this.accountRepository.findOne({ where: { id: accountId } });
    if (!acc || !acc.isActive) {
      throw new BadRequestException(`La cuenta contable "${accountId}" no existe o está inactiva.`);
    }
    if (acc.accountType !== 'MOVEMENT') {
      throw new BadRequestException(
        `La cuenta "${acc.code} - ${acc.name}" es de TÍTULO y no puede recibir movimientos contables.`,
      );
    }
    return acc;
  }

  private async validateAndPrepareLines(
    rawLines: CreateVoucherLineDto[],
    exchangeRate: number,
    requireBalanced: boolean,
  ): Promise<{
    lines: Array<{
      accountId: string;
      analysisConceptId?: string | null;
      gloss?: string | null;
      reference?: string | null;
      debitBob: number;
      creditBob: number;
      debitUsd: number;
      creditUsd: number;
    }>;
    totalDebitBob: number;
    totalCreditBob: number;
    totalDebitUsd: number;
    totalCreditUsd: number;
  }> {
    const accountIds = [...new Set(rawLines.map((l) => l.accountId))];
    const accounts = await this.accountRepository.findBy({ id: In(accountIds) });
    const accountMap = new Map(accounts.map((a) => [a.id, a]));

    let totalDebitBob = 0;
    let totalCreditBob = 0;
    let totalDebitUsd = 0;
    let totalCreditUsd = 0;

    const prepared = rawLines.map((line, index) => {
      const acc = accountMap.get(line.accountId);
      if (!acc || !acc.isActive) {
        throw new BadRequestException(`Línea ${index + 1}: cuenta contable inválida o inactiva.`);
      }
      if (acc.accountType !== 'MOVEMENT') {
        throw new BadRequestException(
          `Línea ${index + 1}: la cuenta "${acc.code} - ${acc.name}" es de TÍTULO, seleccione una cuenta de MOVIMIENTO.`,
        );
      }
      if (acc.requiresAnalysis && !line.analysisConceptId) {
        throw new BadRequestException(
          `Línea ${index + 1}: la cuenta "${acc.code}" exige seleccionar un concepto de Análisis Adicional.`,
        );
      }

      const debitBob = Number((line.debitBob || 0).toFixed(2));
      const creditBob = Number((line.creditBob || 0).toFixed(2));
      if (debitBob > 0 && creditBob > 0) {
        throw new BadRequestException(
          `Línea ${index + 1}: una línea no puede tener importe en Debe y Haber simultáneamente.`,
        );
      }
      if (debitBob === 0 && creditBob === 0) {
        throw new BadRequestException(
          `Línea ${index + 1}: debe ingresar un importe mayor a cero en Debe o Haber.`,
        );
      }

      const debitUsd =
        line.debitUsd !== undefined && line.debitUsd > 0
          ? Number(line.debitUsd.toFixed(2))
          : Number((debitBob / exchangeRate).toFixed(2));
      const creditUsd =
        line.creditUsd !== undefined && line.creditUsd > 0
          ? Number(line.creditUsd.toFixed(2))
          : Number((creditBob / exchangeRate).toFixed(2));

      totalDebitBob += debitBob;
      totalCreditBob += creditBob;
      totalDebitUsd += debitUsd;
      totalCreditUsd += creditUsd;

      return {
        accountId: line.accountId,
        analysisConceptId: line.analysisConceptId ?? null,
        gloss: line.gloss,
        reference: line.reference,
        debitBob,
        creditBob,
        debitUsd,
        creditUsd,
      };
    });

    totalDebitBob = Number(totalDebitBob.toFixed(2));
    totalCreditBob = Number(totalCreditBob.toFixed(2));
    totalDebitUsd = Number(totalDebitUsd.toFixed(2));
    totalCreditUsd = Number(totalCreditUsd.toFixed(2));

    if (requireBalanced && Math.abs(totalDebitBob - totalCreditBob) >= 0.01) {
      throw new BadRequestException(
        `Partida doble incumplida: Debe Bs ${totalDebitBob.toFixed(2)} ≠ Haber Bs ${totalCreditBob.toFixed(2)}.`,
      );
    }

    return {
      lines: prepared,
      totalDebitBob,
      totalCreditBob,
      totalDebitUsd,
      totalCreditUsd,
    };
  }

  private async generateNextVoucherNumber(
    voucherType: VoucherType,
    period: AccountingPeriod,
  ): Promise<{ sequenceNumber: number; voucherNumber: string }> {
    const qb = this.voucherRepository
      .createQueryBuilder('v')
      .select('COALESCE(MAX(v.sequenceNumber), 0)', 'maxSeq')
      .where('v.voucherTypeId = :vtId', { vtId: voucherType.id });

    if (voucherType.numberingMode === 'MONTHLY') {
      qb.andWhere('v.accountingPeriodId = :pId', { pId: period.id });
    } else {
      qb.andWhere('v.fiscalYearId = :fyId', { fyId: period.fiscalYearId });
    }

    const raw = await qb.getRawOne<{ maxSeq: string }>();
    const nextSeq = Number(raw?.maxSeq ?? 0) + 1;
    const yearStr = period.startDate.slice(0, 4);
    const monthStr = String(period.month).padStart(2, '0');
    const prefix =
      voucherType.numberingMode === 'MONTHLY'
        ? `${voucherType.code}-${yearStr}${monthStr}`
        : `${voucherType.code}-${yearStr}`;

    return {
      sequenceNumber: nextSeq,
      voucherNumber: `${prefix}-${String(nextSeq).padStart(4, '0')}`,
    };
  }
}
