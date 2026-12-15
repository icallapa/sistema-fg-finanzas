import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { Holiday } from '../../domain/entities/holiday.entity';
import { CreateHolidayDto } from '../dtos/create-holiday.dto';
import { UpdateHolidayDto } from '../dtos/update-holiday.dto';
import { HolidayResponseDto } from '../dtos/holiday-response.dto';
import { PaginationDto } from '../../../../../common/dtos/pagination.dto';
import { PaginatedResponseDto } from '../../../../../common/dtos/paginated-response.dto';
import { AuditService } from '../../../audit/services/audit.service';
import { AuditAction } from '../../../audit/entities/audit-log.entity';

export interface BusinessDayCheckResult {
  date: string;
  isBusinessDay: boolean;
  reason?: string;
  nextBusinessDay: string;
}

@Injectable()
export class HolidaysService {
  constructor(
    @InjectRepository(Holiday)
    private readonly holidayRepository: Repository<Holiday>,
    private readonly auditService: AuditService,
  ) {}

  async create(
    dto: CreateHolidayDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<HolidayResponseDto> {
    const scope = dto.scope || 'NATIONAL';
    if (scope === 'BRANCH' && !dto.branchId) {
      throw new BadRequestException('Debe seleccionar una agencia cuando el alcance es por agencia.');
    }

    const entity = this.holidayRepository.create({
      holidayDate: dto.holidayDate,
      name: dto.name.trim(),
      description: dto.description?.trim() || null,
      scope,
      branchId: scope === 'BRANCH' ? dto.branchId || null : null,
      isRecurring: dto.isRecurring ?? false,
      isActive: dto.isActive ?? true,
      createdBy: currentUserEmail || currentUserId || null,
    });

    const saved = await this.holidayRepository.save(entity);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'holidays',
      metadata: { holidayId: saved.id, holidayDate: saved.holidayDate, name: saved.name },
    });

    return this.findOne(saved.id);
  }

  async findAll(
    paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<HolidayResponseDto>> {
    const { page, limit, search, sortBy, sortOrder } = paginationDto;
    const skip = (page - 1) * limit;

    const where = search
      ? [{ name: ILike(`%${search}%`) }, { description: ILike(`%${search}%`) }]
      : undefined;

    const [rows, total] = await this.holidayRepository.findAndCount({
      where,
      relations: ['branch'],
      skip,
      take: limit,
      order: { [sortBy || 'holidayDate']: sortOrder || 'ASC' },
    });

    const data = rows.map((row) =>
      plainToInstance(HolidayResponseDto, row, { excludeExtraneousValues: true }),
    );
    return new PaginatedResponseDto(data, total, page, limit);
  }

  async findOne(id: string): Promise<HolidayResponseDto> {
    const row = await this.holidayRepository.findOne({
      where: { id },
      relations: ['branch'],
    });
    if (!row) {
      throw new NotFoundException(`Feriado con ID "${id}" no encontrado`);
    }
    return plainToInstance(HolidayResponseDto, row, { excludeExtraneousValues: true });
  }

  async update(
    id: string,
    dto: UpdateHolidayDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<HolidayResponseDto> {
    const holiday = await this.holidayRepository.findOne({ where: { id } });
    if (!holiday) {
      throw new NotFoundException(`Feriado con ID "${id}" no encontrado`);
    }

    const nextScope = dto.scope ?? holiday.scope;
    const nextBranchId = dto.branchId !== undefined ? dto.branchId : holiday.branchId;
    if (nextScope === 'BRANCH' && !nextBranchId) {
      throw new BadRequestException('Debe seleccionar una agencia cuando el alcance es por agencia.');
    }

    if (dto.holidayDate !== undefined) holiday.holidayDate = dto.holidayDate;
    if (dto.name !== undefined) holiday.name = dto.name.trim();
    if (dto.description !== undefined) holiday.description = dto.description?.trim() || null;
    holiday.scope = nextScope;
    holiday.branchId = nextScope === 'BRANCH' ? nextBranchId || null : null;
    if (dto.isRecurring !== undefined) holiday.isRecurring = dto.isRecurring;
    if (dto.isActive !== undefined) holiday.isActive = dto.isActive;
    holiday.updatedBy = currentUserEmail || currentUserId || null;

    await this.holidayRepository.save(holiday);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'holidays',
      metadata: { holidayId: holiday.id, data: dto },
    });

    return this.findOne(holiday.id);
  }

  async remove(
    id: string,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<void> {
    const holiday = await this.holidayRepository.findOne({ where: { id } });
    if (!holiday) {
      throw new NotFoundException(`Feriado con ID "${id}" no encontrado`);
    }

    holiday.deletedBy = currentUserEmail || currentUserId || null;
    await this.holidayRepository.save(holiday);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.DELETE,
      resource: 'holidays',
      metadata: { holidayId: holiday.id, name: holiday.name, holidayDate: holiday.holidayDate },
    });

    await this.holidayRepository.softDelete(id);
  }

  async checkBusinessDay(dateStr: string, branchId?: string): Promise<BusinessDayCheckResult> {
    const activeHolidays = await this.holidayRepository.find({
      where: { isActive: true },
    });

    const checkDate = (dStr: string): { isBusiness: boolean; reason?: string } => {
      const [y, m, d] = dStr.split('-').map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      const dayOfWeek = dt.getUTCDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        return { isBusiness: false, reason: dayOfWeek === 0 ? 'Domingo' : 'Sábado' };
      }

      const mmdd = dStr.slice(5);
      const match = activeHolidays.find((h) => {
        const appliesScope =
          h.scope === 'NATIONAL' || (h.scope === 'BRANCH' && branchId && h.branchId === branchId);
        if (!appliesScope) return false;
        return h.isRecurring ? h.holidayDate.slice(5) === mmdd : h.holidayDate === dStr;
      });

      if (match) {
        return { isBusiness: false, reason: `Feriado: ${match.name}` };
      }
      return { isBusiness: true };
    };

    const initial = checkDate(dateStr);
    let cursorStr = dateStr;
    if (!initial.isBusiness) {
      const [y, m, d] = dateStr.split('-').map(Number);
      const cursor = new Date(Date.UTC(y, m - 1, d));
      for (let i = 0; i < 30; i += 1) {
        cursor.setUTCDate(cursor.getUTCDate() + 1);
        const candidate = cursor.toISOString().slice(0, 10);
        if (checkDate(candidate).isBusiness) {
          cursorStr = candidate;
          break;
        }
      }
    }

    return {
      date: dateStr,
      isBusinessDay: initial.isBusiness,
      reason: initial.reason,
      nextBusinessDay: cursorStr,
    };
  }
}
