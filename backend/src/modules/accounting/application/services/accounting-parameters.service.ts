import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VoucherType } from '../../domain/entities/voucher-type.entity';
import { AnalysisType } from '../../domain/entities/analysis-type.entity';
import { AnalysisConcept } from '../../domain/entities/analysis-concept.entity';
import {
  CreateAnalysisConceptDto,
  CreateAnalysisTypeDto,
  CreateVoucherTypeDto,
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
    private readonly auditService: AuditService,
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
}
