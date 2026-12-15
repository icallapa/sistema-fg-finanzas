import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FiscalYear } from '../../domain/entities/fiscal-year.entity';
import { AccountingPeriod } from '../../domain/entities/accounting-period.entity';
import { CreateFiscalYearDto, UpdatePeriodStatusDto } from '../dtos/fiscal-year.dto';
import { AuditService } from '../../../administration/audit/services/audit.service';
import { AuditAction } from '../../../administration/audit/entities/audit-log.entity';

const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

@Injectable()
export class FiscalYearsService {
  constructor(
    @InjectRepository(FiscalYear)
    private readonly fiscalYearRepository: Repository<FiscalYear>,
    @InjectRepository(AccountingPeriod)
    private readonly periodRepository: Repository<AccountingPeriod>,
    private readonly auditService: AuditService,
  ) {}

  async findAll(): Promise<FiscalYear[]> {
    const years = await this.fiscalYearRepository.find({
      relations: ['periods'],
      order: { year: 'DESC' },
    });
    for (const fy of years) {
      if (fy.periods) {
        fy.periods.sort((a, b) => a.month - b.month);
      }
    }
    return years;
  }

  async create(
    dto: CreateFiscalYearDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<FiscalYear> {
    const existing = await this.fiscalYearRepository.findOne({ where: { year: dto.year } });
    if (existing) {
      throw new ConflictException(`La gestión ${dto.year} ya existe`);
    }

    if (dto.isCurrent) {
      await this.fiscalYearRepository.update({ isCurrent: true }, { isCurrent: false });
    }

    const fy = await this.fiscalYearRepository.save(
      this.fiscalYearRepository.create({
        year: dto.year,
        name: dto.name?.trim() || `Gestión ${dto.year}`,
        startDate: `${dto.year}-01-01`,
        endDate: `${dto.year}-12-31`,
        status: 'OPEN',
        isCurrent: dto.isCurrent ?? false,
        createdBy: currentUserEmail || currentUserId || null,
      }),
    );

    const periodsToCreate: AccountingPeriod[] = [];
    for (let m = 1; m <= 12; m += 1) {
      const mm = String(m).padStart(2, '0');
      const lastDay = new Date(dto.year, m, 0).getDate();
      periodsToCreate.push(
        this.periodRepository.create({
          fiscalYearId: fy.id,
          month: m,
          name: `${MONTH_NAMES[m - 1]} ${dto.year}`,
          startDate: `${dto.year}-${mm}-01`,
          endDate: `${dto.year}-${mm}-${String(lastDay).padStart(2, '0')}`,
          status: 'OPEN',
          createdBy: currentUserEmail || currentUserId || null,
        }),
      );
    }
    await this.periodRepository.save(periodsToCreate);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'fiscal_years',
      metadata: { fiscalYearId: fy.id, year: fy.year },
    });

    return this.fiscalYearRepository.findOneOrFail({
      where: { id: fy.id },
      relations: ['periods'],
    });
  }

  async setCurrent(
    id: string,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<FiscalYear> {
    const fy = await this.fiscalYearRepository.findOne({ where: { id } });
    if (!fy) {
      throw new NotFoundException(`Gestión "${id}" no encontrada`);
    }

    await this.fiscalYearRepository.update({ isCurrent: true }, { isCurrent: false });
    fy.isCurrent = true;
    fy.updatedBy = currentUserEmail || currentUserId || null;
    await this.fiscalYearRepository.save(fy);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'fiscal_years',
      metadata: { fiscalYearId: fy.id, action: 'set_current', year: fy.year },
    });

    return this.fiscalYearRepository.findOneOrFail({
      where: { id: fy.id },
      relations: ['periods'],
    });
  }

  async updatePeriodStatus(
    periodId: string,
    dto: UpdatePeriodStatusDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<AccountingPeriod> {
    const period = await this.periodRepository.findOne({ where: { id: periodId } });
    if (!period) {
      throw new NotFoundException(`Período contable "${periodId}" no encontrado`);
    }

    const previousStatus = period.status;
    period.status = dto.status;
    period.updatedBy = currentUserEmail || currentUserId || null;

    if (dto.status === 'CLOSED') {
      period.closedAt = new Date();
      period.closedBy = currentUserEmail || currentUserId || null;
    }

    const saved = await this.periodRepository.save(period);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'accounting_periods',
      metadata: {
        periodId: saved.id,
        name: saved.name,
        previousStatus,
        newStatus: saved.status,
      },
    });

    return saved;
  }
}
