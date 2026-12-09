import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog, AuditAction } from '../entities/audit-log.entity';
import { PaginatedResponseDto } from '../../../../common/dtos/paginated-response.dto';
import { PaginationDto } from '../../../../common/dtos/pagination.dto';

export interface CreateAuditLogParams {
  userId?: string;
  userEmail?: string;
  action: AuditAction;
  resource?: string;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  async log(params: CreateAuditLogParams): Promise<AuditLog> {
    const auditLog = this.auditLogRepository.create({
      userId: params.userId || null,
      action: params.action,
      resource: params.resource || null,
      ipAddress: params.ipAddress || null,
      userAgent: params.userAgent || null,
      metadata: params.metadata || null,
      createdBy: params.userEmail || params.userId || null,
    });

    return this.auditLogRepository.save(auditLog);
  }

  async findAll(
    paginationDto: PaginationDto,
    filters?: {
      userId?: string;
      action?: AuditAction;
      startDate?: Date | string;
      endDate?: Date | string;
    },
  ): Promise<PaginatedResponseDto<AuditLog>> {
    const { page, limit, search, sortBy, sortOrder } = paginationDto;
    const skip = (page - 1) * limit;

    const effectiveFilters = filters || (paginationDto as any);

    const queryBuilder = this.auditLogRepository
      .createQueryBuilder('audit')
      .leftJoinAndSelect('audit.user', 'user')
      .skip(skip)
      .take(limit);

    const orderColumn = sortBy ? `audit.${sortBy}` : 'audit.createdAt';
    queryBuilder.orderBy(orderColumn, sortOrder || 'DESC');

    if (search) {
      queryBuilder.andWhere(
        '(audit.resource ILIKE :search OR audit.action::text ILIKE :search OR audit.ipAddress ILIKE :search OR user.firstName ILIKE :search OR user.lastName ILIKE :search OR user.email ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (effectiveFilters?.userId) {
      queryBuilder.andWhere('audit.userId = :userId', {
        userId: effectiveFilters.userId,
      });
    }

    if (effectiveFilters?.action) {
      queryBuilder.andWhere('audit.action = :action', {
        action: effectiveFilters.action,
      });
    }

    if (effectiveFilters?.startDate && effectiveFilters?.endDate) {
      const start = new Date(effectiveFilters.startDate);
      const end = new Date(effectiveFilters.endDate);
      if (typeof effectiveFilters.endDate === 'string' && !effectiveFilters.endDate.includes('T')) {
        end.setHours(23, 59, 59, 999);
      }
      queryBuilder.andWhere('audit.createdAt BETWEEN :startDate AND :endDate', {
        startDate: start,
        endDate: end,
      });
    }

    const [logs, total] = await queryBuilder.getManyAndCount();
    return new PaginatedResponseDto(logs, total, page, limit);
  }

  async findByUser(
    userId: string,
    paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<AuditLog>> {
    return this.findAll(paginationDto, { userId });
  }
}
