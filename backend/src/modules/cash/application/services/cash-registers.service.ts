import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CashRegister } from '../../domain/entities/cash-register.entity';
import { CashRegisterBalance } from '../../domain/entities/cash-register-balance.entity';
import { UserCurrencyLimit } from '../../domain/entities/user-currency-limit.entity';
import { Branch } from '../../../administration/branches/domain/entities/branch.entity';
import { User } from '../../../administration/users/entities/user.entity';
import {
  CreateCashRegisterDto,
  CreateUserCurrencyLimitDto,
  UpdateCashRegisterDto,
  UpdateCashRegisterStatusDto,
  UpdateUserCurrencyLimitDto,
} from '../dtos/cash-registers.dto';
import { AuditService } from '../../../administration/audit/services/audit.service';
import { AuditAction } from '../../../administration/audit/entities/audit-log.entity';

@Injectable()
export class CashRegistersService {
  constructor(
    @InjectRepository(CashRegister)
    private readonly registerRepo: Repository<CashRegister>,
    @InjectRepository(CashRegisterBalance)
    private readonly balanceRepo: Repository<CashRegisterBalance>,
    @InjectRepository(UserCurrencyLimit)
    private readonly userLimitRepo: Repository<UserCurrencyLimit>,
    @InjectRepository(Branch)
    private readonly branchRepo: Repository<Branch>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly auditService: AuditService,
    private readonly dataSource: DataSource,
  ) {}

  // --- Mantenimiento de Cajas y Bóvedas ---
  async findAllRegisters(branchId?: string): Promise<CashRegister[]> {
    const qb = this.registerRepo
      .createQueryBuilder('r')
      .leftJoinAndSelect('r.branch', 'branch')
      .leftJoinAndSelect('r.assignedUser', 'assignedUser')
      .leftJoinAndSelect('r.balances', 'balances')
      .orderBy('r.registerType', 'DESC')
      .addOrderBy('r.code', 'ASC');

    if (branchId) {
      qb.andWhere('r.branchId = :branchId', { branchId });
    }
    return qb.getMany();
  }

  async findOneRegister(id: string): Promise<CashRegister> {
    const register = await this.registerRepo.findOne({
      where: { id },
      relations: ['branch', 'assignedUser', 'balances'],
    });
    if (!register) {
      throw new NotFoundException(`Caja "${id}" no encontrada.`);
    }
    return register;
  }

  async createRegister(
    dto: CreateCashRegisterDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashRegister> {
    const code = dto.code.trim().toUpperCase();
    const existing = await this.registerRepo.findOne({ where: { code } });
    if (existing) {
      throw new ConflictException(`Ya existe una caja con el código "${code}".`);
    }

    const branch = await this.branchRepo.findOne({ where: { id: dto.branchId } });
    if (!branch) {
      throw new BadRequestException('La agencia seleccionada no existe.');
    }

    if (dto.assignedUserId) {
      const user = await this.userRepo.findOne({ where: { id: dto.assignedUserId } });
      if (!user) {
        throw new BadRequestException('El cajero seleccionado no existe.');
      }
    }

    if ((dto.minLimitBob ?? 0) > (dto.maxLimitBob ?? 0) && (dto.maxLimitBob ?? 0) > 0) {
      throw new BadRequestException('El límite inferior en BOB no puede ser mayor al superior.');
    }
    if ((dto.minLimitUsd ?? 0) > (dto.maxLimitUsd ?? 0) && (dto.maxLimitUsd ?? 0) > 0) {
      throw new BadRequestException('El límite inferior en USD no puede ser mayor al superior.');
    }

    const actor = currentUserEmail || currentUserId;

    const savedId = await this.dataSource.transaction(async (manager) => {
      const entity = manager.create(CashRegister, {
        code,
        name: dto.name.trim(),
        registerType: dto.registerType,
        branchId: dto.branchId,
        assignedUserId: dto.assignedUserId ?? null,
        minLimitBob: dto.minLimitBob ?? 0,
        maxLimitBob: dto.maxLimitBob ?? 0,
        minLimitUsd: dto.minLimitUsd ?? 0,
        maxLimitUsd: dto.maxLimitUsd ?? 0,
        status: 'CLOSED',
        isActive: dto.isActive ?? true,
        createdBy: actor,
      });
      const created = await manager.save(entity);

      // Inicializar saldos en BOB y USD en 0.00
      const balances = ['BOB', 'USD'].map((currencyCode) =>
        manager.create(CashRegisterBalance, {
          cashRegisterId: created.id,
          currencyCode,
          openingBalance: 0,
          currentBalance: 0,
          createdBy: actor,
        }),
      );
      await manager.save(balances);
      return created.id;
    });

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'cash_registers',
      metadata: { id: savedId, code, registerType: dto.registerType, branchId: dto.branchId },
    });

    return this.findOneRegister(savedId);
  }

  async updateRegister(
    id: string,
    dto: UpdateCashRegisterDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashRegister> {
    const entity = await this.registerRepo.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Caja "${id}" no encontrada.`);
    }

    if (dto.code && dto.code.trim().toUpperCase() !== entity.code) {
      const nextCode = dto.code.trim().toUpperCase();
      const dup = await this.registerRepo.findOne({ where: { code: nextCode } });
      if (dup && dup.id !== id) {
        throw new ConflictException(`Ya existe una caja con el código "${nextCode}".`);
      }
      entity.code = nextCode;
    }

    if (dto.branchId) {
      const branch = await this.branchRepo.findOne({ where: { id: dto.branchId } });
      if (!branch) throw new BadRequestException('La agencia seleccionada no existe.');
      entity.branchId = dto.branchId;
    }

    if (dto.assignedUserId !== undefined) {
      if (dto.assignedUserId) {
        const user = await this.userRepo.findOne({ where: { id: dto.assignedUserId } });
        if (!user) throw new BadRequestException('El cajero seleccionado no existe.');
      }
      entity.assignedUserId = dto.assignedUserId;
    }

    if (dto.name !== undefined) entity.name = dto.name.trim();
    if (dto.registerType !== undefined) entity.registerType = dto.registerType;
    if (dto.minLimitBob !== undefined) entity.minLimitBob = dto.minLimitBob;
    if (dto.maxLimitBob !== undefined) entity.maxLimitBob = dto.maxLimitBob;
    if (dto.minLimitUsd !== undefined) entity.minLimitUsd = dto.minLimitUsd;
    if (dto.maxLimitUsd !== undefined) entity.maxLimitUsd = dto.maxLimitUsd;
    if (dto.isActive !== undefined) entity.isActive = dto.isActive;
    entity.updatedBy = currentUserEmail || currentUserId;

    await this.registerRepo.save(entity);
    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'cash_registers',
      metadata: { id: entity.id, code: entity.code },
    });

    return this.findOneRegister(id);
  }

  async updateRegisterStatus(
    id: string,
    dto: UpdateCashRegisterStatusDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<CashRegister> {
    const entity = await this.registerRepo.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Caja "${id}" no encontrada.`);
    }
    if (!entity.isActive && dto.status === 'OPEN') {
      throw new BadRequestException('No se puede aperturar una caja inactiva.');
    }

    const actor = currentUserEmail || currentUserId;
    entity.status = dto.status;
    if (dto.status === 'OPEN') {
      entity.openedAt = new Date();
      entity.openedBy = actor;
    }
    entity.updatedBy = actor;

    await this.registerRepo.save(entity);
    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'cash_registers_status',
      metadata: { id: entity.id, code: entity.code, status: dto.status },
    });

    return this.findOneRegister(id);
  }

  async removeRegister(
    id: string,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<{ deleted: boolean }> {
    const entity = await this.findOneRegister(id);
    if (entity.status === 'OPEN') {
      throw new BadRequestException('Debe cerrar la caja antes de eliminarla.');
    }
    const hasNonZeroBalance = (entity.balances || []).some(
      (b) => Math.abs(Number(b.currentBalance)) >= 0.01,
    );
    if (hasNonZeroBalance) {
      throw new BadRequestException(
        'No se puede eliminar una caja que mantiene saldo en efectivo distinto de cero.',
      );
    }

    entity.deletedBy = currentUserEmail || currentUserId;
    await this.registerRepo.save(entity);
    await this.registerRepo.softDelete(id);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.DELETE,
      resource: 'cash_registers',
      metadata: { id: entity.id, code: entity.code },
    });

    return { deleted: true };
  }

  // --- Límites por Usuario y Moneda (NetBank 2.3) ---
  async findAllUserLimits(userId?: string): Promise<UserCurrencyLimit[]> {
    const qb = this.userLimitRepo
      .createQueryBuilder('l')
      .leftJoinAndSelect('l.user', 'user')
      .orderBy('user.email', 'ASC')
      .addOrderBy('l.currencyCode', 'ASC');

    if (userId) {
      qb.andWhere('l.userId = :userId', { userId });
    }
    return qb.getMany();
  }

  async createUserLimit(
    dto: CreateUserCurrencyLimitDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<UserCurrencyLimit> {
    const currencyCode = dto.currencyCode.trim().toUpperCase();
    if (dto.minAmount > dto.maxAmount) {
      throw new BadRequestException('El monto mínimo no puede ser mayor al monto máximo.');
    }

    const user = await this.userRepo.findOne({ where: { id: dto.userId } });
    if (!user) {
      throw new BadRequestException('El usuario seleccionado no existe.');
    }

    const existing = await this.userLimitRepo.findOne({
      where: { userId: dto.userId, currencyCode },
    });
    if (existing) {
      throw new ConflictException(
        `Ya existe un límite configurado para este usuario en la moneda "${currencyCode}".`,
      );
    }

    const entity = this.userLimitRepo.create({
      userId: dto.userId,
      currencyCode,
      minAmount: dto.minAmount,
      maxAmount: dto.maxAmount,
      isActive: dto.isActive ?? true,
      createdBy: currentUserEmail || currentUserId,
    });

    const saved = await this.userLimitRepo.save(entity);
    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'user_currency_limits',
      metadata: {
        id: saved.id,
        targetUserId: saved.userId,
        currencyCode: saved.currencyCode,
        minAmount: saved.minAmount,
        maxAmount: saved.maxAmount,
      },
    });

    return this.userLimitRepo.findOneOrFail({
      where: { id: saved.id },
      relations: ['user'],
    });
  }

  async updateUserLimit(
    id: string,
    dto: UpdateUserCurrencyLimitDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<UserCurrencyLimit> {
    const entity = await this.userLimitRepo.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Límite de usuario "${id}" no encontrado.`);
    }

    const nextMin = dto.minAmount ?? Number(entity.minAmount);
    const nextMax = dto.maxAmount ?? Number(entity.maxAmount);
    if (nextMin > nextMax) {
      throw new BadRequestException('El monto mínimo no puede ser mayor al monto máximo.');
    }

    entity.minAmount = nextMin;
    entity.maxAmount = nextMax;
    if (dto.isActive !== undefined) entity.isActive = dto.isActive;
    entity.updatedBy = currentUserEmail || currentUserId;

    await this.userLimitRepo.save(entity);
    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'user_currency_limits',
      metadata: { id: entity.id, minAmount: entity.minAmount, maxAmount: entity.maxAmount },
    });

    return this.userLimitRepo.findOneOrFail({
      where: { id },
      relations: ['user'],
    });
  }

  async removeUserLimit(
    id: string,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<{ deleted: boolean }> {
    const entity = await this.userLimitRepo.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Límite de usuario "${id}" no encontrado.`);
    }
    entity.deletedBy = currentUserEmail || currentUserId;
    await this.userLimitRepo.save(entity);
    await this.userLimitRepo.softDelete(id);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.DELETE,
      resource: 'user_currency_limits',
      metadata: { id: entity.id, targetUserId: entity.userId, currencyCode: entity.currencyCode },
    });

    return { deleted: true };
  }
}
