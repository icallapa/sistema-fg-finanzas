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
  UpdateOperationTemplateDto,
  UpdateVoucherDto,
  VoidVoucherDto,
  VoucherQueryDto,
} from '../dtos/voucher.dto';
import { PaginatedResponseDto } from '../../../../common/dtos/paginated-response.dto';
import { AuditService } from '../../../administration/audit/services/audit.service';
import { AuditAction } from '../../../administration/audit/entities/audit-log.entity';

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
  exchangeRate: number;
  branchId?: string | null;
  beneficiary?: string | null;
  referenceDocument?: string | null;
  gloss?: string;
  sourceReferenceId?: string;
  currentUserId: string;
  currentUserEmail?: string;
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

  // --- Plantillas de Asientos Automáticos (Puente para Cajas y Créditos) ---
  async findAllTemplates(): Promise<AccountingOperationTemplate[]> {
    return this.templateRepository.find({
      relations: ['voucherType', 'debitAccount', 'creditAccount'],
      order: { sourceModule: 'ASC', code: 'ASC' },
    });
  }

  async createTemplate(
    dto: CreateOperationTemplateDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<AccountingOperationTemplate> {
    const code = dto.code.trim().toUpperCase();
    const existing = await this.templateRepository.findOne({ where: { code } });
    if (existing) {
      throw new ConflictException(`Ya existe una plantilla con código "${code}"`);
    }

    await this.assertMovementAccount(dto.debitAccountId);
    await this.assertMovementAccount(dto.creditAccountId);

    const saved = await this.templateRepository.save(
      this.templateRepository.create({
        code,
        name: dto.name.trim(),
        sourceModule: dto.sourceModule,
        voucherTypeId: dto.voucherTypeId,
        debitAccountId: dto.debitAccountId,
        creditAccountId: dto.creditAccountId,
        defaultGloss: dto.defaultGloss?.trim() || null,
        isActive: dto.isActive ?? true,
        createdBy: currentUserEmail || currentUserId || null,
      }),
    );

    return this.templateRepository.findOneOrFail({
      where: { id: saved.id },
      relations: ['voucherType', 'debitAccount', 'creditAccount'],
    });
  }

  async updateTemplate(
    id: string,
    dto: UpdateOperationTemplateDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<AccountingOperationTemplate> {
    const entity = await this.templateRepository.findOne({ where: { id } });
    if (!entity) throw new NotFoundException(`Plantilla "${id}" no encontrada`);

    if (dto.debitAccountId) await this.assertMovementAccount(dto.debitAccountId);
    if (dto.creditAccountId) await this.assertMovementAccount(dto.creditAccountId);

    if (dto.name !== undefined) entity.name = dto.name.trim();
    if (dto.sourceModule !== undefined) entity.sourceModule = dto.sourceModule;
    if (dto.voucherTypeId !== undefined) entity.voucherTypeId = dto.voucherTypeId;
    if (dto.debitAccountId !== undefined) entity.debitAccountId = dto.debitAccountId;
    if (dto.creditAccountId !== undefined) entity.creditAccountId = dto.creditAccountId;
    if (dto.defaultGloss !== undefined) entity.defaultGloss = dto.defaultGloss?.trim() || null;
    if (dto.isActive !== undefined) entity.isActive = dto.isActive;
    entity.updatedBy = currentUserEmail || currentUserId || null;

    await this.templateRepository.save(entity);
    return this.templateRepository.findOneOrFail({
      where: { id },
      relations: ['voucherType', 'debitAccount', 'creditAccount'],
    });
  }

  async postFromOperationTemplate(input: AutoPostFromTemplateInput): Promise<AccountingVoucher> {
    const template = await this.templateRepository.findOne({
      where: { code: input.templateCode.trim().toUpperCase(), isActive: true },
    });
    if (!template) {
      throw new NotFoundException(
        `Plantilla contable automática "${input.templateCode}" no encontrada o inactiva`,
      );
    }

    const amountBob = Number(input.amountBob.toFixed(2));
    const amountUsd = Number((amountBob / input.exchangeRate).toFixed(2));
    const gloss = input.gloss || template.defaultGloss || template.name;

    return this.create(
      {
        voucherTypeId: template.voucherTypeId,
        branchId: input.branchId,
        accountingDate: input.accountingDate,
        currencyCode: 'BOB',
        exchangeRate: input.exchangeRate,
        beneficiary: input.beneficiary,
        referenceDocument: input.referenceDocument,
        gloss,
        postImmediately: true,
        lines: [
          {
            accountId: template.debitAccountId,
            gloss,
            reference: input.referenceDocument,
            debitBob: amountBob,
            creditBob: 0,
            debitUsd: amountUsd,
            creditUsd: 0,
          },
          {
            accountId: template.creditAccountId,
            gloss,
            reference: input.referenceDocument,
            debitBob: 0,
            creditBob: amountBob,
            debitUsd: 0,
            creditUsd: amountUsd,
          },
        ],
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
