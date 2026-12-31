import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Currency } from '../../domain/entities/currency.entity';
import { ExchangeRate } from '../../domain/entities/exchange-rate.entity';
import {
  CreateCurrencyDto,
  CreateExchangeRateDto,
  UpdateCurrencyDto,
} from '../dtos/currency.dto';
import { AuditService } from '../../../administration/audit/services/audit.service';
import { AuditAction } from '../../../administration/audit/entities/audit-log.entity';

@Injectable()
export class CurrenciesService {
  constructor(
    @InjectRepository(Currency)
    private readonly currencyRepository: Repository<Currency>,
    @InjectRepository(ExchangeRate)
    private readonly exchangeRateRepository: Repository<ExchangeRate>,
    private readonly auditService: AuditService,
  ) {}

  async findAllCurrencies(): Promise<Currency[]> {
    return this.currencyRepository.find({ order: { isBase: 'DESC', code: 'ASC' } });
  }

  async createCurrency(
    dto: CreateCurrencyDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<Currency> {
    const code = dto.code.trim().toUpperCase();
    const existing = await this.currencyRepository.findOne({ where: { code } });
    if (existing) {
      throw new ConflictException(`La moneda "${code}" ya existe`);
    }

    const saved = await this.currencyRepository.save(
      this.currencyRepository.create({
        code,
        name: dto.name.trim(),
        symbol: dto.symbol.trim(),
        isBase: dto.isBase ?? false,
        isActive: dto.isActive ?? true,
        createdBy: currentUserEmail || currentUserId || null,
      }),
    );

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'currencies',
      metadata: { currencyId: saved.id, code: saved.code },
    });

    return saved;
  }

  async updateCurrency(
    id: string,
    dto: UpdateCurrencyDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<Currency> {
    const currency = await this.currencyRepository.findOne({ where: { id } });
    if (!currency) {
      throw new NotFoundException(`Moneda "${id}" no encontrada`);
    }

    if (dto.name !== undefined) currency.name = dto.name.trim();
    if (dto.symbol !== undefined) currency.symbol = dto.symbol.trim();
    if (dto.isActive !== undefined) currency.isActive = dto.isActive;
    currency.updatedBy = currentUserEmail || currentUserId || null;

    const saved = await this.currencyRepository.save(currency);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'currencies',
      metadata: { currencyId: saved.id, data: dto },
    });

    return saved;
  }

  async removeCurrency(
    id: string,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<{ deleted: boolean }> {
    const currency = await this.currencyRepository.findOne({ where: { id } });
    if (!currency) {
      throw new NotFoundException(`Moneda "${id}" no encontrada`);
    }
    if (currency.isBase) {
      throw new BadRequestException('No se puede eliminar la moneda base del sistema.');
    }
    const ratesCount = await this.exchangeRateRepository.count({ where: { currencyId: id } });
    if (ratesCount > 0) {
      throw new BadRequestException(
        `No se puede eliminar la moneda "${currency.code}" porque tiene ${ratesCount} cotizaciones registradas.`,
      );
    }

    currency.deletedBy = currentUserEmail || currentUserId || null;
    await this.currencyRepository.save(currency);
    await this.currencyRepository.softDelete(id);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.DELETE,
      resource: 'currencies',
      metadata: { currencyId: currency.id, code: currency.code },
    });

    return { deleted: true };
  }

  async findExchangeRates(currencyId?: string): Promise<ExchangeRate[]> {
    return this.exchangeRateRepository.find({
      where: currencyId ? { currencyId } : undefined,
      relations: ['currency'],
      order: { rateDate: 'DESC', createdAt: 'DESC' },
      take: 100,
    });
  }

  async upsertExchangeRate(
    dto: CreateExchangeRateDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<ExchangeRate> {
    const currency = await this.currencyRepository.findOne({ where: { id: dto.currencyId } });
    if (!currency) {
      throw new NotFoundException('Moneda no encontrada');
    }

    let rate = await this.exchangeRateRepository.findOne({
      where: { currencyId: dto.currencyId, rateDate: dto.rateDate },
    });

    if (rate) {
      rate.officialRate = dto.officialRate;
      rate.buyRate = dto.buyRate ?? null;
      rate.sellRate = dto.sellRate ?? null;
      rate.updatedBy = currentUserEmail || currentUserId || null;
    } else {
      rate = this.exchangeRateRepository.create({
        currencyId: dto.currencyId,
        rateDate: dto.rateDate,
        officialRate: dto.officialRate,
        buyRate: dto.buyRate ?? null,
        sellRate: dto.sellRate ?? null,
        createdBy: currentUserEmail || currentUserId || null,
      });
    }

    const saved = await this.exchangeRateRepository.save(rate);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'exchange_rates',
      metadata: {
        currencyCode: currency.code,
        rateDate: saved.rateDate,
        officialRate: saved.officialRate,
        buyRate: saved.buyRate,
        sellRate: saved.sellRate,
      },
    });

    return this.exchangeRateRepository.findOneOrFail({
      where: { id: saved.id },
      relations: ['currency'],
    });
  }

  async removeExchangeRate(
    id: string,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<{ deleted: boolean }> {
    const rate = await this.exchangeRateRepository.findOne({
      where: { id },
      relations: ['currency'],
    });
    if (!rate) {
      throw new NotFoundException(`Cotización "${id}" no encontrada`);
    }

    rate.deletedBy = currentUserEmail || currentUserId || null;
    await this.exchangeRateRepository.save(rate);
    await this.exchangeRateRepository.softDelete(id);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.DELETE,
      resource: 'exchange_rates',
      metadata: {
        id: rate.id,
        currencyCode: rate.currency?.code,
        rateDate: rate.rateDate,
      },
    });

    return { deleted: true };
  }
}
