import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { Branch } from '../../domain/entities/branch.entity';
import { CreateBranchDto } from '../dtos/create-branch.dto';
import { UpdateBranchDto } from '../dtos/update-branch.dto';
import { BranchResponseDto } from '../dtos/branch-response.dto';
import { PaginationDto } from '../../../../../common/dtos/pagination.dto';
import { PaginatedResponseDto } from '../../../../../common/dtos/paginated-response.dto';
import { AuditService } from '../../../audit/services/audit.service';
import { AuditAction } from '../../../audit/entities/audit-log.entity';

@Injectable()
export class BranchesService {
  constructor(
    @InjectRepository(Branch)
    private readonly branchRepository: Repository<Branch>,
    private readonly auditService: AuditService,
  ) {}

  async create(
    dto: CreateBranchDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<BranchResponseDto> {
    const normalizedCode = dto.code.trim().toUpperCase();
    const existing = await this.branchRepository.findOne({
      where: { code: ILike(normalizedCode) },
    });

    if (existing) {
      throw new ConflictException(`Ya existe una agencia con el código "${normalizedCode}"`);
    }

    const entity = this.branchRepository.create({
      code: normalizedCode,
      name: dto.name.trim(),
      city: dto.city?.trim() || null,
      address: dto.address?.trim() || null,
      phone: dto.phone?.trim() || null,
      isHeadquarters: dto.isHeadquarters ?? false,
      isActive: dto.isActive ?? true,
      createdBy: currentUserEmail || currentUserId || null,
    });

    const saved = await this.branchRepository.save(entity);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'branches',
      metadata: { branchId: saved.id, code: saved.code, name: saved.name },
    });

    return plainToInstance(BranchResponseDto, saved, { excludeExtraneousValues: true });
  }

  async findAll(
    paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<BranchResponseDto>> {
    const { page, limit, search, sortBy, sortOrder } = paginationDto;
    const skip = (page - 1) * limit;

    const where = search
      ? [
          { code: ILike(`%${search}%`) },
          { name: ILike(`%${search}%`) },
          { city: ILike(`%${search}%`) },
        ]
      : undefined;

    const [rows, total] = await this.branchRepository.findAndCount({
      where,
      skip,
      take: limit,
      order: { [sortBy || 'code']: sortOrder || 'ASC' },
    });

    const data = rows.map((row) =>
      plainToInstance(BranchResponseDto, row, { excludeExtraneousValues: true }),
    );
    return new PaginatedResponseDto(data, total, page, limit);
  }

  async findActive(): Promise<BranchResponseDto[]> {
    const rows = await this.branchRepository.find({
      where: { isActive: true },
      order: { code: 'ASC' },
    });

    return rows.map((row) =>
      plainToInstance(BranchResponseDto, row, { excludeExtraneousValues: true }),
    );
  }

  async findOne(id: string): Promise<BranchResponseDto> {
    const branch = await this.branchRepository.findOne({ where: { id } });
    if (!branch) {
      throw new NotFoundException(`Agencia con ID "${id}" no encontrada`);
    }
    return plainToInstance(BranchResponseDto, branch, { excludeExtraneousValues: true });
  }

  async update(
    id: string,
    dto: UpdateBranchDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<BranchResponseDto> {
    const branch = await this.branchRepository.findOne({ where: { id } });
    if (!branch) {
      throw new NotFoundException(`Agencia con ID "${id}" no encontrada`);
    }

    if (dto.code && dto.code.trim().toUpperCase() !== branch.code.toUpperCase()) {
      const normalizedCode = dto.code.trim().toUpperCase();
      const existing = await this.branchRepository.findOne({
        where: { code: ILike(normalizedCode) },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException(`Ya existe una agencia con el código "${normalizedCode}"`);
      }
      branch.code = normalizedCode;
    }

    if (dto.name !== undefined) branch.name = dto.name.trim();
    if (dto.city !== undefined) branch.city = dto.city?.trim() || null;
    if (dto.address !== undefined) branch.address = dto.address?.trim() || null;
    if (dto.phone !== undefined) branch.phone = dto.phone?.trim() || null;
    if (dto.isHeadquarters !== undefined) branch.isHeadquarters = dto.isHeadquarters;
    if (dto.isActive !== undefined) branch.isActive = dto.isActive;
    branch.updatedBy = currentUserEmail || currentUserId || null;

    const saved = await this.branchRepository.save(branch);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'branches',
      metadata: { branchId: saved.id, code: saved.code, data: dto },
    });

    return plainToInstance(BranchResponseDto, saved, { excludeExtraneousValues: true });
  }

  async remove(
    id: string,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<void> {
    const branch = await this.branchRepository.findOne({ where: { id } });
    if (!branch) {
      throw new NotFoundException(`Agencia con ID "${id}" no encontrada`);
    }

    branch.deletedBy = currentUserEmail || currentUserId || null;
    await this.branchRepository.save(branch);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.DELETE,
      resource: 'branches',
      metadata: { branchId: branch.id, code: branch.code, name: branch.name },
    });

    await this.branchRepository.softDelete(id);
  }
}
