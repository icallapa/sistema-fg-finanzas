import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { VoucherType } from '../../domain/entities/voucher-type.entity';
import { AnalysisType } from '../../domain/entities/analysis-type.entity';
import { AnalysisConcept } from '../../domain/entities/analysis-concept.entity';
import { AccountStructureLevel } from '../../domain/entities/account-structure-level.entity';
import { Account } from '../../domain/entities/account.entity';
import {
  CreateAnalysisConceptDto,
  CreateAnalysisTypeDto,
  CreateVoucherTypeDto,
  UpdateAccountStructureDto,
  UpdateAnalysisTypeDto,
  UpdateVoucherTypeDto,
} from '../dtos/parameters.dto';
import { AuditService } from '../../../administration/audit/services/audit.service';
import { AuditAction } from '../../../administration/audit/entities/audit-log.entity';

@Injectable()
export class AccountingParametersService {
  constructor(
    @InjectRepository(VoucherType)
    private readonly voucherTypeRepository: Repository<VoucherType>,
    @InjectRepository(AnalysisType)
    private readonly analysisTypeRepository: Repository<AnalysisType>,
    @InjectRepository(AnalysisConcept)
    private readonly analysisConceptRepository: Repository<AnalysisConcept>,
    @InjectRepository(AccountStructureLevel)
    private readonly structureRepository: Repository<AccountStructureLevel>,
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
    private readonly auditService: AuditService,
    private readonly dataSource: DataSource,
  ) {}

  // --- Tipos de Comprobante ---
  async findAllVoucherTypes(): Promise<VoucherType[]> {
    return this.voucherTypeRepository.find({ order: { code: 'ASC' } });
  }

  async createVoucherType(
    dto: CreateVoucherTypeDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<VoucherType> {
    const code = dto.code.trim().toUpperCase();
    const existing = await this.voucherTypeRepository.findOne({ where: { code } });
    if (existing) {
      throw new ConflictException(`El tipo de comprobante "${code}" ya existe`);
    }

    const saved = await this.voucherTypeRepository.save(
      this.voucherTypeRepository.create({
        code,
        name: dto.name.trim(),
        numberingMode: dto.numberingMode ?? 'MONTHLY',
        isActive: dto.isActive ?? true,
        createdBy: currentUserEmail || currentUserId || null,
      }),
    );

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'voucher_types',
      metadata: { voucherTypeId: saved.id, code: saved.code },
    });

    return saved;
  }

  async updateVoucherType(
    id: string,
    dto: UpdateVoucherTypeDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<VoucherType> {
    const entity = await this.voucherTypeRepository.findOne({ where: { id } });
    if (!entity) throw new NotFoundException(`Tipo de comprobante "${id}" no encontrado`);

    if (dto.name !== undefined) entity.name = dto.name.trim();
    if (dto.numberingMode !== undefined) entity.numberingMode = dto.numberingMode;
    if (dto.isActive !== undefined) entity.isActive = dto.isActive;
    entity.updatedBy = currentUserEmail || currentUserId || null;

    return this.voucherTypeRepository.save(entity);
  }

  async removeVoucherType(
    id: string,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<{ deleted: boolean }> {
    const entity = await this.voucherTypeRepository.findOne({ where: { id } });
    if (!entity) throw new NotFoundException(`Tipo de comprobante "${id}" no encontrado`);

    const usageRows = await this.dataSource.query<Array<{ cnt: number }>>(
      `SELECT COUNT(*)::int AS cnt FROM "contabilidad"."accounting_vouchers" WHERE "voucher_type_id" = $1 AND "deleted_at" IS NULL`,
      [id],
    );
    if ((usageRows[0]?.cnt ?? 0) > 0) {
      throw new BadRequestException(
        `No se puede eliminar el tipo de comprobante "${entity.code}" porque tiene comprobantes asociados.`,
      );
    }

    entity.deletedBy = currentUserEmail || currentUserId || null;
    await this.voucherTypeRepository.save(entity);
    await this.voucherTypeRepository.softDelete(id);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.DELETE,
      resource: 'voucher_types',
      metadata: { voucherTypeId: entity.id, code: entity.code },
    });

    return { deleted: true };
  }

  // --- Análisis Adicional ---
  async findAllAnalysisTypes(): Promise<AnalysisType[]> {
    return this.analysisTypeRepository.find({
      relations: ['concepts'],
      order: { code: 'ASC' },
    });
  }

  async createAnalysisType(
    dto: CreateAnalysisTypeDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<AnalysisType> {
    const code = dto.code.trim().toUpperCase();
    const existing = await this.analysisTypeRepository.findOne({ where: { code } });
    if (existing) {
      throw new ConflictException(`El tipo de análisis "${code}" ya existe`);
    }

    const saved = await this.analysisTypeRepository.save(
      this.analysisTypeRepository.create({
        code,
        name: dto.name.trim(),
        description: dto.description?.trim() || null,
        isActive: dto.isActive ?? true,
        createdBy: currentUserEmail || currentUserId || null,
      }),
    );

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'analysis_types',
      metadata: { analysisTypeId: saved.id, code: saved.code },
    });

    return saved;
  }

  async updateAnalysisType(
    id: string,
    dto: UpdateAnalysisTypeDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<AnalysisType> {
    const entity = await this.analysisTypeRepository.findOne({ where: { id } });
    if (!entity) throw new NotFoundException(`Tipo de análisis "${id}" no encontrado`);

    if (dto.name !== undefined) entity.name = dto.name.trim();
    if (dto.description !== undefined) entity.description = dto.description?.trim() || null;
    if (dto.isActive !== undefined) entity.isActive = dto.isActive;
    entity.updatedBy = currentUserEmail || currentUserId || null;

    return this.analysisTypeRepository.save(entity);
  }

  async removeAnalysisType(
    id: string,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<{ deleted: boolean }> {
    const entity = await this.analysisTypeRepository.findOne({
      where: { id },
      relations: ['concepts'],
    });
    if (!entity) throw new NotFoundException(`Tipo de análisis "${id}" no encontrado`);

    if ((entity.concepts?.length ?? 0) > 0) {
      throw new BadRequestException(
        `No se puede eliminar el tipo de análisis "${entity.code}" porque tiene conceptos registrados.`,
      );
    }

    entity.deletedBy = currentUserEmail || currentUserId || null;
    await this.analysisTypeRepository.save(entity);
    await this.analysisTypeRepository.softDelete(id);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.DELETE,
      resource: 'analysis_types',
      metadata: { analysisTypeId: entity.id, code: entity.code },
    });

    return { deleted: true };
  }

  async updateAnalysisConcept(
    id: string,
    dto: { name?: string; isActive?: boolean },
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<AnalysisConcept> {
    const entity = await this.analysisConceptRepository.findOne({ where: { id } });
    if (!entity) throw new NotFoundException(`Concepto "${id}" no encontrado`);

    if (dto.name !== undefined) entity.name = dto.name.trim();
    if (dto.isActive !== undefined) entity.isActive = dto.isActive;
    entity.updatedBy = currentUserEmail || currentUserId || null;

    const saved = await this.analysisConceptRepository.save(entity);
    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'analysis_concepts',
      metadata: { conceptId: saved.id, code: saved.code },
    });
    return saved;
  }

  async createAnalysisConcept(
    dto: CreateAnalysisConceptDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<AnalysisConcept> {
    const code = dto.code.trim().toUpperCase();
    const existing = await this.analysisConceptRepository.findOne({
      where: { analysisTypeId: dto.analysisTypeId, code },
    });
    if (existing) {
      throw new ConflictException(`El concepto "${code}" ya existe para este tipo de análisis`);
    }

    const saved = await this.analysisConceptRepository.save(
      this.analysisConceptRepository.create({
        analysisTypeId: dto.analysisTypeId,
        code,
        name: dto.name.trim(),
        isActive: dto.isActive ?? true,
        createdBy: currentUserEmail || currentUserId || null,
      }),
    );

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'analysis_concepts',
      metadata: { conceptId: saved.id, code: saved.code },
    });

    return saved;
  }

  async removeAnalysisConcept(
    id: string,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<void> {
    const entity = await this.analysisConceptRepository.findOne({ where: { id } });
    if (!entity) throw new NotFoundException(`Concepto "${id}" no encontrado`);

    entity.deletedBy = currentUserEmail || currentUserId || null;
    await this.analysisConceptRepository.save(entity);
    await this.analysisConceptRepository.softDelete(id);
  }

  // --- Estructura Oficial del Plan de Cuentas ---
  async getAccountStructure(): Promise<AccountStructureLevel[]> {
    return this.structureRepository.find({ order: { level: 'ASC' } });
  }

  async updateAccountStructure(
    dto: UpdateAccountStructureDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<AccountStructureLevel[]> {
    const sorted = [...dto.levels].sort((a, b) => a.level - b.level);
    if (sorted.length < 2 || sorted.length > 7) {
      throw new BadRequestException('La estructura debe tener entre 2 y 7 niveles.');
    }

    let cumulative = 0;
    const prepared = sorted.map((item, idx) => {
      const expectedLevel = idx + 1;
      if (item.level !== expectedLevel) {
        throw new BadRequestException(
          `Los niveles deben ser secuenciales (1, 2, ...). Se esperaba el nivel ${expectedLevel}.`,
        );
      }
      if (expectedLevel === 1 && item.segmentDigits !== 1) {
        throw new BadRequestException(
          'El Nivel 1 (Grupo) debe tener exactamente 1 dígito para identificar Activo, Pasivo, Patrimonio, Gastos e Ingresos.',
        );
      }
      cumulative += item.segmentDigits;
      return {
        level: expectedLevel,
        name: item.name.trim(),
        segmentDigits: item.segmentDigits,
        cumulativeLength: cumulative,
        defaultType: item.defaultType,
        exampleCode: item.exampleCode?.trim() || null,
        exampleName: item.exampleName?.trim() || null,
      };
    });

    const newLengths = prepared.map((p) => p.cumulativeLength);
    const existingAccounts = await this.accountRepository.find({
      select: ['id', 'code', 'name'],
    });
    const conflicting = existingAccounts.filter((acc) => !newLengths.includes(acc.code.length));
    if (conflicting.length > 0) {
      const sample = conflicting
        .slice(0, 3)
        .map((a) => `${a.code} (${a.code.length} dígitos)`)
        .join(', ');
      throw new BadRequestException(
        `No se puede aplicar la nueva estructura (${prepared.map((p) => p.segmentDigits).join('-')}) porque existen ${conflicting.length} cuentas registradas con longitudes incompatibles: ${sample}.`,
      );
    }

    const actor = currentUserEmail || currentUserId || null;

    await this.dataSource.transaction(async (manager) => {
      const currentRows = await manager.find(AccountStructureLevel);
      for (const row of currentRows) {
        row.deletedBy = actor;
        await manager.save(row);
        await manager.softDelete(AccountStructureLevel, row.id);
      }

      const newEntities = prepared.map((p) =>
        manager.create(AccountStructureLevel, {
          ...p,
          createdBy: actor,
        }),
      );
      await manager.save(newEntities);
    });

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'account_structure_levels',
      metadata: {
        pattern: prepared.map((p) => p.segmentDigits).join('-'),
        cumulativeLengths: newLengths,
      },
    });

    return this.getAccountStructure();
  }
}
