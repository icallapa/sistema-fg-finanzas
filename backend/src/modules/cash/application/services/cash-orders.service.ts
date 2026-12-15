import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { TellerOrder } from '../../domain/entities/teller-order.entity';
import { CashRegister } from '../../domain/entities/cash-register.entity';
import { CashRegisterBalance } from '../../domain/entities/cash-register-balance.entity';
import { CashTransaction } from '../../domain/entities/cash-transaction.entity';
import { UserCurrencyLimit } from '../../domain/entities/user-currency-limit.entity';
import {
  CancelTellerOrderDto,
  CreateTellerOrderDto,
  SettleTellerOrderDto,
} from '../dtos/cash-orders-reports.dto';
import { AuditService } from '../../../administration/audit/services/audit.service';
import { AuditAction } from '../../../administration/audit/entities/audit-log.entity';

const round2 = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

@Injectable()
export class CashOrdersService {
  constructor(
    @InjectRepository(TellerOrder)
    private readonly orderRepo: Repository<TellerOrder>,
    @InjectRepository(CashRegister)
    private readonly registerRepo: Repository<CashRegister>,
    @InjectRepository(UserCurrencyLimit)
    private readonly userLimitRepo: Repository<UserCurrencyLimit>,
    private readonly auditService: AuditService,
    private readonly dataSource: DataSource,
  ) {}

  async findOrders(filters?: {
    status?: string;
    sourceModule?: string;
    branchId?: string;
  }): Promise<TellerOrder[]> {
    const qb = this.orderRepo
      .createQueryBuilder('o')
      .leftJoinAndSelect('o.branch', 'branch')
      .leftJoinAndSelect('o.movementType', 'movementType')
      .leftJoinAndSelect('o.settledByUser', 'settledByUser')
      .leftJoinAndSelect('o.cashTransaction', 'cashTransaction')
      .orderBy('o.createdAt', 'DESC')
      .take(200);

    if (filters?.status) qb.andWhere('o.status = :status', { status: filters.status });
    if (filters?.sourceModule) {
      qb.andWhere('o.sourceModule = :sourceModule', { sourceModule: filters.sourceModule });
    }
    if (filters?.branchId) qb.andWhere('o.branchId = :branchId', { branchId: filters.branchId });

    return qb.getMany();
  }

  async createOrder(
    dto: CreateTellerOrderDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<TellerOrder> {
    const today = new Date().toISOString().slice(0, 10);
    const orderNumber = await this.generateNextNumber(
      this.dataSource.manager,
      'ORD',
      today,
      'teller_orders',
      'order_number',
    );

    const entity = this.orderRepo.create({
      orderNumber,
      orderDate: today,
      sourceModule: dto.sourceModule,
      orderType: dto.orderType,
      branchId: dto.branchId,
      referenceCode: dto.referenceCode.trim(),
      clientName: dto.clientName.trim(),
      clientDoc: dto.clientDoc?.trim() || null,
      currencyCode: dto.currencyCode.trim().toUpperCase(),
      amount: round2(dto.amount),
      movementTypeId: dto.movementTypeId ?? null,
      breakdownJson: dto.breakdownJson ?? null,
      gloss: dto.gloss.trim(),
      status: 'PENDING',
      createdBy: currentUserEmail || currentUserId,
    });

    const saved = await this.orderRepo.save(entity);
    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'teller_orders',
      metadata: {
        id: saved.id,
        orderNumber: saved.orderNumber,
        sourceModule: saved.sourceModule,
        orderType: saved.orderType,
        amount: saved.amount,
      },
    });

    return this.orderRepo.findOneOrFail({
      where: { id: saved.id },
      relations: ['branch', 'movementType'],
    });
  }

  async settleOrder(
    id: string,
    dto: SettleTellerOrderDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<TellerOrder> {
    const order = await this.orderRepo.findOne({ where: { id } });
    if (!order) throw new NotFoundException(`Orden de ventanilla "${id}" no encontrada.`);
    if (order.status !== 'PENDING') {
      throw new BadRequestException(`La orden ya fue procesada (estado: ${order.status}).`);
    }

    const register = await this.registerRepo.findOne({ where: { id: dto.cashRegisterId } });
    if (!register || !register.isActive || register.status !== 'OPEN') {
      throw new BadRequestException('La caja seleccionada debe estar activa y en estado OPEN.');
    }

    const amount = round2(Number(order.amount));
    await this.assertUserLimit(currentUserId, order.currencyCode, amount);

    const today = new Date().toISOString().slice(0, 10);
    const actor = currentUserEmail || currentUserId;
    const delta = order.orderType === 'CASH_IN' ? amount : -amount;

    await this.dataSource.transaction(async (manager) => {
      await this.adjustRegisterBalance(manager, register.id, order.currencyCode, delta, actor);

      const txNumber = await this.generateNextNumber(
        manager,
        'CAJ',
        today,
        'cash_transactions',
        'transaction_number',
      );

      const tx = await manager.save(
        manager.create(CashTransaction, {
          transactionNumber: txNumber,
          transactionDate: today,
          cashRegisterId: register.id,
          branchId: register.branchId,
          userId: currentUserId,
          operationType: 'ORDER_SETTLEMENT',
          movementTypeId: order.movementTypeId ?? null,
          currencyCode: order.currencyCode,
          amount,
          itfAmount: 0,
          totalAmount: amount,
          exchangeRate: dto.exchangeRate ?? 1,
          counterpartyName: order.clientName,
          counterpartyDoc: order.clientDoc ?? null,
          referenceDoc: `${order.sourceModule}:${order.referenceCode}`,
          gloss: dto.gloss?.trim() || `[${order.sourceModule}] ${order.gloss}`,
          status: 'POSTED',
          createdBy: actor,
        }),
      );

      order.status = 'COMPLETED';
      order.settledAt = new Date();
      order.settledByUserId = currentUserId;
      order.cashTransactionId = tx.id;
      order.updatedBy = actor;
      await manager.save(order);
    });

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'teller_orders_settle',
      metadata: {
        id: order.id,
        orderNumber: order.orderNumber,
        cashRegisterId: register.id,
        amount,
      },
    });

    return this.orderRepo.findOneOrFail({
      where: { id },
      relations: ['branch', 'movementType', 'settledByUser', 'cashTransaction'],
    });
  }

  async cancelOrder(
    id: string,
    dto: CancelTellerOrderDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<TellerOrder> {
    const order = await this.orderRepo.findOne({ where: { id } });
    if (!order) throw new NotFoundException(`Orden de ventanilla "${id}" no encontrada.`);
    if (order.status !== 'PENDING') {
      throw new BadRequestException(`Solo se pueden cancelar órdenes en estado PENDING.`);
    }

    order.status = 'CANCELLED';
    order.cancellationReason = dto.reason.trim();
    order.updatedBy = currentUserEmail || currentUserId;
    await this.orderRepo.save(order);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'teller_orders_cancel',
      metadata: { id: order.id, orderNumber: order.orderNumber, reason: dto.reason },
    });

    return this.orderRepo.findOneOrFail({
      where: { id },
      relations: ['branch', 'movementType'],
    });
  }

  private async assertUserLimit(
    userId: string,
    currencyCode: string,
    amount: number,
  ): Promise<void> {
    const limit = await this.userLimitRepo.findOne({
      where: { userId, currencyCode, isActive: true },
    });
    if (!limit) return;
    const min = Number(limit.minAmount);
    const max = Number(limit.maxAmount);
    if (amount < min) {
      throw new BadRequestException(
        `El monto (${amount} ${currencyCode}) es inferior al límite mínimo del cajero (${min}).`,
      );
    }
    if (max > 0 && amount > max) {
      throw new BadRequestException(
        `El monto (${amount} ${currencyCode}) excede el límite máximo del cajero (${max}).`,
      );
    }
  }

  private async adjustRegisterBalance(
    manager: EntityManager,
    cashRegisterId: string,
    currencyCode: string,
    delta: number,
    actor: string,
  ): Promise<CashRegisterBalance> {
    let balance = await manager.findOne(CashRegisterBalance, {
      where: { cashRegisterId, currencyCode },
      lock: { mode: 'pessimistic_write' },
    });
    if (!balance) {
      balance = manager.create(CashRegisterBalance, {
        cashRegisterId,
        currencyCode,
        openingBalance: 0,
        currentBalance: 0,
        createdBy: actor,
      });
    }
    const nextBalance = round2(Number(balance.currentBalance) + delta);
    if (nextBalance < 0) {
      throw new BadRequestException(
        `Saldo insuficiente en caja para ${currencyCode}. Disponible: ${Number(balance.currentBalance).toFixed(2)}.`,
      );
    }
    balance.currentBalance = nextBalance;
    balance.lastMovementAt = new Date();
    balance.updatedBy = actor;
    return manager.save(balance);
  }

  private async generateNextNumber(
    manager: EntityManager,
    prefix: string,
    dateStr: string,
    table: string,
    column: string,
  ): Promise<string> {
    const compactDate = dateStr.replace(/-/g, '');
    const pattern = `${prefix}-${compactDate}-%`;
    const rows = await manager.query(
      `SELECT COUNT(*)::int AS cnt FROM "cajas"."${table}" WHERE "${column}" LIKE $1`,
      [pattern],
    );
    const seq = ((rows[0]?.cnt as number) || 0) + 1;
    return `${prefix}-${compactDate}-${String(seq).padStart(5, '0')}`;
  }
}
