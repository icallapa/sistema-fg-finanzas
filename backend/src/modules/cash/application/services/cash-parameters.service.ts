import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CashMovementType } from '../../domain/entities/cash-movement-type.entity';
import { CashCurrencyParam } from '../../domain/entities/cash-currency-param.entity';
import { CurrencyDenomination } from '../../domain/entities/currency-denomination.entity';
import { Account } from '../../../accounting/domain/entities/account.entity';
import {
  CreateCashCurrencyParamDto,
  CreateCashMovementTypeDto,
  CreateCurrencyDenominationDto,
  UpdateCashCurrencyParamDto,
  UpdateCashMovementTypeDto,
  UpdateCurrencyDenominationDto,
} from '../dtos/cash-parameters.dto';
import { AuditService } from '../../../administration/audit/services/audit.service';
import { AuditAction } from '../../../administration/audit/entities/audit-log.entity';

@Injectable()
export class CashParametersService {
  constructor(
    @InjectRepository(CashMovementType)
    private readonly movementTypeRepo: Repository<CashMovementType>,
    @InjectRepository(CashCurrencyParam)
    private readonly currencyParamRepo: Repository<CashCurrencyParam>,
    @InjectRepository(CurrencyDenomination)
    private readonly denominationRepo: Repository<CurrencyDenomination>,
    @InjectRepository(Account)
    private readonly accountRepo: Repository<Account>,
    private readonly auditService: AuditService,
  ) {}

  // --- Tipos de Movimiento / Conceptos ---
  async findAllMovementTypes(category?: string): Promise<CashMovementType[]> {
    const qb = this.movementTypeRepo
      .createQueryBuilder('m')
      .leftJoinAndSelect('m.account', 'account')
      .leftJoinAndSelect('m.analysisConcept', 'analysisConcept')
      .orderBy('m.category', 'ASC')
      .addOrderBy('m.code', 'ASC');

    if (category) {
      qb.andWhere('m.category = :category', { category });
    }
    return qb.getMany();
  }

  async createMovementType(
    dto: CreateCashMovementTypeDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashMovementType> {
    const code = dto.code.trim().toUpperCase();
    const existing = await this.movementTypeRepo.findOne({
      where: { category: dto.category, code },
    });
    if (existing) {
      throw new ConflictException(
        `Ya existe un tipo de movimiento "${code}" en la categoría ${dto.category}.`,
      );
    }

    await this.assertMovementAccount(dto.accountId, 'cuenta contable');

    const entity = this.movementTypeRepo.create({
      category: dto.category,
      code,
      name: dto.name.trim(),
      accountId: dto.accountId,
      analysisConceptId: dto.analysisConceptId ?? null,
      requiresInvoice: dto.requiresInvoice ?? false,
      appliesItf: dto.appliesItf ?? false,
      isActive: dto.isActive ?? true,
      createdBy: currentUserEmail || currentUserId,
    });

    const saved = await this.movementTypeRepo.save(entity);
    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'cash_movement_types',
      metadata: { id: saved.id, category: saved.category, code: saved.code },
    });

    return this.movementTypeRepo.findOneOrFail({
      where: { id: saved.id },
      relations: ['account', 'analysisConcept'],
    });
  }

  async updateMovementType(
    id: string,
    dto: UpdateCashMovementTypeDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashMovementType> {
    const entity = await this.movementTypeRepo.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Tipo de movimiento "${id}" no encontrado.`);
    }

    const nextCategory = dto.category ?? entity.category;
    const nextCode = dto.code ? dto.code.trim().toUpperCase() : entity.code;
    if (nextCategory !== entity.category || nextCode !== entity.code) {
      const dup = await this.movementTypeRepo.findOne({
        where: { category: nextCategory, code: nextCode },
      });
      if (dup && dup.id !== id) {
        throw new ConflictException(
          `Ya existe un tipo de movimiento "${nextCode}" en la categoría ${nextCategory}.`,
        );
      }
      entity.category = nextCategory;
      entity.code = nextCode;
    }

    if (dto.accountId) {
      await this.assertMovementAccount(dto.accountId, 'cuenta contable');
      entity.accountId = dto.accountId;
    }

    if (dto.name !== undefined) entity.name = dto.name.trim();
    if (dto.analysisConceptId !== undefined) entity.analysisConceptId = dto.analysisConceptId;
    if (dto.requiresInvoice !== undefined) entity.requiresInvoice = dto.requiresInvoice;
    if (dto.appliesItf !== undefined) entity.appliesItf = dto.appliesItf;
    if (dto.isActive !== undefined) entity.isActive = dto.isActive;
    entity.updatedBy = currentUserEmail || currentUserId;

    await this.movementTypeRepo.save(entity);
    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'cash_movement_types',
      metadata: { id: entity.id, code: entity.code },
    });

    return this.movementTypeRepo.findOneOrFail({
      where: { id },
      relations: ['account', 'analysisConcept'],
    });
  }

  async removeMovementType(
    id: string,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<{ deleted: boolean }> {
    const entity = await this.movementTypeRepo.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Tipo de movimiento "${id}" no encontrado.`);
    }
    entity.deletedBy = currentUserEmail || currentUserId;
    await this.movementTypeRepo.save(entity);
    await this.movementTypeRepo.softDelete(id);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.DELETE,
      resource: 'cash_movement_types',
      metadata: { id: entity.id, code: entity.code },
    });

    return { deleted: true };
  }

  // --- Parámetros Contables por Moneda ---
  async findAllCurrencyParams(): Promise<CashCurrencyParam[]> {
    return this.currencyParamRepo.find({
      relations: [
        'cashAccount',
        'fxDiffAccount',
        'itfAccount',
        'shortageAccount',
        'overageAccount',
      ],
      order: { currencyCode: 'ASC' },
    });
  }

  async createCurrencyParam(
    dto: CreateCashCurrencyParamDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashCurrencyParam> {
    const currencyCode = dto.currencyCode.trim().toUpperCase();
    const existing = await this.currencyParamRepo.findOne({ where: { currencyCode } });
    if (existing) {
      throw new ConflictException(
        `Ya existen parámetros contables configurados para la moneda "${currencyCode}".`,
      );
    }

    await this.assertMovementAccount(dto.cashAccountId, 'cuenta de Caja');
    await this.assertMovementAccount(dto.fxDiffAccountId, 'cuenta de Diferencia de Cambio');
    if (dto.itfAccountId) await this.assertMovementAccount(dto.itfAccountId, 'cuenta de ITF');
    if (dto.shortageAccountId) {
      await this.assertMovementAccount(dto.shortageAccountId, 'cuenta de Faltantes');
    }
    if (dto.overageAccountId) {
      await this.assertMovementAccount(dto.overageAccountId, 'cuenta de Sobrantes');
    }

    const entity = this.currencyParamRepo.create({
      currencyCode,
      cashAccountId: dto.cashAccountId,
      fxDiffAccountId: dto.fxDiffAccountId,
      itfAccountId: dto.itfAccountId ?? null,
      shortageAccountId: dto.shortageAccountId ?? null,
      overageAccountId: dto.overageAccountId ?? null,
      isActive: dto.isActive ?? true,
      createdBy: currentUserEmail || currentUserId,
    });

    const saved = await this.currencyParamRepo.save(entity);
    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'cash_currency_params',
      metadata: { id: saved.id, currencyCode: saved.currencyCode },
    });

    return this.currencyParamRepo.findOneOrFail({
      where: { id: saved.id },
      relations: [
        'cashAccount',
        'fxDiffAccount',
        'itfAccount',
        'shortageAccount',
        'overageAccount',
      ],
    });
  }

  async updateCurrencyParam(
    id: string,
    dto: UpdateCashCurrencyParamDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashCurrencyParam> {
    const entity = await this.currencyParamRepo.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Parámetro contable de moneda "${id}" no encontrado.`);
    }

    if (dto.cashAccountId) {
      await this.assertMovementAccount(dto.cashAccountId, 'cuenta de Caja');
      entity.cashAccountId = dto.cashAccountId;
    }
    if (dto.fxDiffAccountId) {
      await this.assertMovementAccount(dto.fxDiffAccountId, 'cuenta de Diferencia de Cambio');
      entity.fxDiffAccountId = dto.fxDiffAccountId;
    }
    if (dto.itfAccountId !== undefined) {
      if (dto.itfAccountId) await this.assertMovementAccount(dto.itfAccountId, 'cuenta de ITF');
      entity.itfAccountId = dto.itfAccountId;
    }
    if (dto.shortageAccountId !== undefined) {
      if (dto.shortageAccountId) {
        await this.assertMovementAccount(dto.shortageAccountId, 'cuenta de Faltantes');
      }
      entity.shortageAccountId = dto.shortageAccountId;
    }
    if (dto.overageAccountId !== undefined) {
      if (dto.overageAccountId) {
        await this.assertMovementAccount(dto.overageAccountId, 'cuenta de Sobrantes');
      }
      entity.overageAccountId = dto.overageAccountId;
    }
    if (dto.isActive !== undefined) entity.isActive = dto.isActive;
    entity.updatedBy = currentUserEmail || currentUserId;

    await this.currencyParamRepo.save(entity);
    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'cash_currency_params',
      metadata: { id: entity.id, currencyCode: entity.currencyCode },
    });

    return this.currencyParamRepo.findOneOrFail({
      where: { id },
      relations: [
        'cashAccount',
        'fxDiffAccount',
        'itfAccount',
        'shortageAccount',
        'overageAccount',
      ],
    });
  }

  async removeCurrencyParam(
    id: string,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<{ deleted: boolean }> {
    const entity = await this.currencyParamRepo.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Parámetro contable de moneda "${id}" no encontrado.`);
    }
    entity.deletedBy = currentUserEmail || currentUserId;
    await this.currencyParamRepo.save(entity);
    await this.currencyParamRepo.softDelete(id);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.DELETE,
      resource: 'cash_currency_params',
      metadata: { id: entity.id, currencyCode: entity.currencyCode },
    });

    return { deleted: true };
  }

  // --- Cortes de Billetes y Monedas ---
  async findAllDenominations(currencyCode?: string): Promise<CurrencyDenomination[]> {
    const qb = this.denominationRepo
      .createQueryBuilder('d')
      .orderBy('d.currencyCode', 'ASC')
      .addOrderBy('d.sortOrder', 'ASC')
      .addOrderBy('d.value', 'DESC');

    if (currencyCode) {
      qb.andWhere('d.currencyCode = :currencyCode', {
        currencyCode: currencyCode.trim().toUpperCase(),
      });
    }
    return qb.getMany();
  }

  async createDenomination(
    dto: CreateCurrencyDenominationDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CurrencyDenomination> {
    const currencyCode = dto.currencyCode.trim().toUpperCase();
    const existing = await this.denominationRepo.findOne({
      where: { currencyCode, value: dto.value },
    });
    if (existing) {
      throw new ConflictException(
        `Ya existe el corte ${dto.value} para la moneda "${currencyCode}".`,
      );
    }

    const entity = this.denominationRepo.create({
      currencyCode,
      denominationType: dto.denominationType,
      value: dto.value,
      label: dto.label.trim(),
      sortOrder: dto.sortOrder ?? 0,
      isActive: dto.isActive ?? true,
      createdBy: currentUserEmail || currentUserId,
    });

    const saved = await this.denominationRepo.save(entity);
    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'currency_denominations',
      metadata: { id: saved.id, currencyCode: saved.currencyCode, value: saved.value },
    });

    return saved;
  }

  async updateDenomination(
    id: string,
    dto: UpdateCurrencyDenominationDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CurrencyDenomination> {
    const entity = await this.denominationRepo.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Corte de moneda "${id}" no encontrado.`);
    }

    if (dto.label !== undefined) entity.label = dto.label.trim();
    if (dto.denominationType !== undefined) entity.denominationType = dto.denominationType;
    if (dto.sortOrder !== undefined) entity.sortOrder = dto.sortOrder;
    if (dto.isActive !== undefined) entity.isActive = dto.isActive;
    entity.updatedBy = currentUserEmail || currentUserId;

    const saved = await this.denominationRepo.save(entity);
    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'currency_denominations',
      metadata: { id: saved.id, label: saved.label },
    });

    return saved;
  }

  async removeDenomination(
    id: string,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<{ deleted: boolean }> {
    const entity = await this.denominationRepo.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Corte de moneda "${id}" no encontrado.`);
    }
    entity.deletedBy = currentUserEmail || currentUserId;
    await this.denominationRepo.save(entity);
    await this.denominationRepo.softDelete(id);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.DELETE,
      resource: 'currency_denominations',
      metadata: { id: entity.id, label: entity.label },
    });

    return { deleted: true };
  }

  private async assertMovementAccount(accountId: string, label: string): Promise<Account> {
    const account = await this.accountRepo.findOne({
      where: { id: accountId, isActive: true },
    });
    if (!account) {
      throw new BadRequestException(`La ${label} seleccionada no existe o está inactiva.`);
    }
    if (account.accountType !== 'MOVEMENT') {
      throw new BadRequestException(
        `La ${label} "${account.code} - ${account.name}" debe ser una cuenta de MOVIMIENTO.`,
      );
    }
    return account;
  }
}
