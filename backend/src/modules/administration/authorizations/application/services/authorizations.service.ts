import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { plainToInstance } from 'class-transformer';
import { AuthorizationRequest } from '../../domain/entities/authorization-request.entity';
import { User } from '../../../users/entities/user.entity';
import { CreateAuthorizationRequestDto } from '../dtos/create-authorization-request.dto';
import { DecideAuthorizationDto } from '../dtos/decide-authorization.dto';
import { ReassignAuthorizerDto } from '../dtos/reassign-authorizer.dto';
import { AuthorizationQueryDto } from '../dtos/authorization-query.dto';
import { AuthorizationResponseDto } from '../dtos/authorization-response.dto';
import { PaginatedResponseDto } from '../../../../../common/dtos/paginated-response.dto';
import { AuditService } from '../../../audit/services/audit.service';
import { AuditAction } from '../../../audit/entities/audit-log.entity';

export interface SupervisorOption {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  userType: string;
  maxApprovalAmount: number;
}

@Injectable()
export class AuthorizationsService {
  constructor(
    @InjectRepository(AuthorizationRequest)
    private readonly authRequestRepository: Repository<AuthorizationRequest>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly auditService: AuditService,
  ) {}

  async create(
    dto: CreateAuthorizationRequestDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<AuthorizationResponseDto> {
    const requester = await this.userRepository.findOne({ where: { id: currentUserId } });
    if (!requester) {
      throw new NotFoundException('Usuario solicitante no encontrado');
    }

    if (dto.assignedAuthorizerId) {
      if (dto.assignedAuthorizerId === currentUserId) {
        throw new BadRequestException(
          'No puede asignarse a sí mismo como autorizador (control dual).',
        );
      }
      await this.assertValidSupervisor(dto.assignedAuthorizerId);
    }

    const entity = this.authRequestRepository.create({
      module: dto.module,
      operationType: dto.operationType.trim().toUpperCase(),
      operationReference: dto.operationReference?.trim() || null,
      title: dto.title.trim(),
      description: dto.description?.trim() || null,
      clientReference: dto.clientReference?.trim() || null,
      currency: dto.currency || 'BOB',
      amount: dto.amount,
      exchangeRate: dto.exchangeRate ?? null,
      status: 'PENDING',
      branchId: dto.branchId || requester.branchId || null,
      requestedById: currentUserId,
      assignedAuthorizerId: dto.assignedAuthorizerId || null,
      createdBy: currentUserEmail || currentUserId,
    });

    const saved = await this.authRequestRepository.save(entity);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'authorizations',
      metadata: {
        authorizationRequestId: saved.id,
        module: saved.module,
        operationType: saved.operationType,
        amount: saved.amount,
        currency: saved.currency,
      },
    });

    return this.findOne(saved.id);
  }

  async findAll(
    query: AuthorizationQueryDto,
  ): Promise<PaginatedResponseDto<AuthorizationResponseDto>> {
    const { page, limit, search, status, module, branchId } = query;
    const skip = (page - 1) * limit;

    const qb = this.authRequestRepository
      .createQueryBuilder('req')
      .leftJoinAndSelect('req.branch', 'branch')
      .leftJoinAndSelect('req.requestedBy', 'requestedBy')
      .leftJoinAndSelect('req.assignedAuthorizer', 'assignedAuthorizer')
      .leftJoinAndSelect('req.authorizedBy', 'authorizedBy')
      .orderBy('req.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (status) {
      qb.andWhere('req.status = :status', { status });
    }
    if (module) {
      qb.andWhere('req.module = :module', { module });
    }
    if (branchId) {
      qb.andWhere('req.branchId = :branchId', { branchId });
    }
    if (search && search.trim()) {
      qb.andWhere(
        '(req.title ILIKE :search OR req.description ILIKE :search OR req.operationType ILIKE :search OR req.operationReference ILIKE :search OR req.authorizationNumber ILIKE :search OR req.clientReference ILIKE :search)',
        { search: `%${search.trim()}%` },
      );
    }

    const [rows, total] = await qb.getManyAndCount();
    const data = rows.map((row) =>
      plainToInstance(AuthorizationResponseDto, row, { excludeExtraneousValues: true }),
    );
    return new PaginatedResponseDto(data, total, page, limit);
  }

  async findOne(id: string): Promise<AuthorizationResponseDto> {
    const row = await this.authRequestRepository.findOne({
      where: { id },
      relations: ['branch', 'requestedBy', 'assignedAuthorizer', 'authorizedBy'],
    });
    if (!row) {
      throw new NotFoundException(`Solicitud de autorización "${id}" no encontrada`);
    }
    return plainToInstance(AuthorizationResponseDto, row, { excludeExtraneousValues: true });
  }

  async findSupervisors(): Promise<SupervisorOption[]> {
    const users = await this.userRepository.find({
      where: {
        isActive: true,
        isLocked: false,
        userType: In(['SUPERVISOR', 'ADMIN']),
      },
      order: { firstName: 'ASC' },
    });

    return users.map((u) => ({
      id: u.id,
      username: u.username,
      firstName: u.firstName,
      lastName: u.lastName,
      userType: u.userType,
      maxApprovalAmount: Number(u.maxApprovalAmount ?? 0),
    }));
  }

  async decide(
    id: string,
    dto: DecideAuthorizationDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<AuthorizationResponseDto> {
    const request = await this.authRequestRepository.findOne({ where: { id } });
    if (!request) {
      throw new NotFoundException(`Solicitud de autorización "${id}" no encontrada`);
    }

    if (request.status !== 'PENDING') {
      throw new BadRequestException(
        `La solicitud ya fue procesada con estado "${request.status}".`,
      );
    }

    // Principio de Cuatro Ojos (Maker-Checker)
    if (request.requestedById === currentUserId) {
      throw new ForbiddenException(
        'Control dual: el usuario solicitante no puede autorizar ni rechazar su propia operación.',
      );
    }

    if (request.assignedAuthorizerId && request.assignedAuthorizerId !== currentUserId) {
      throw new ForbiddenException(
        'Esta solicitud está asignada a otro autorizador. Solicite una reasignación si corresponde.',
      );
    }

    const supervisor = await this.assertValidSupervisor(currentUserId);

    // Re-autenticación obligatoria del supervisor (NETBANK 3.1)
    const isPasswordValid = await bcrypt.compare(dto.supervisorPassword, supervisor.passwordHash);
    if (!isPasswordValid) {
      await this.auditService.log({
        userId: currentUserId,
        action: AuditAction.UPDATE,
        resource: 'authorizations',
        metadata: {
          authorizationRequestId: request.id,
          action: 'decide_failed_password',
          decision: dto.decision,
        },
      });
      throw new UnauthorizedException('Contraseña de supervisor incorrecta.');
    }

    // Control de límite de autonomía del supervisor
    if (
      dto.decision === 'APPROVED' &&
      Number(supervisor.maxApprovalAmount) > 0 &&
      Number(request.amount) > Number(supervisor.maxApprovalAmount)
    ) {
      throw new ForbiddenException(
        `El monto (${Number(request.amount).toFixed(2)}) excede su límite de autorización (${Number(supervisor.maxApprovalAmount).toFixed(2)}).`,
      );
    }

    if (dto.decision === 'REJECTED' && (!dto.rejectionReason || !dto.rejectionReason.trim())) {
      throw new BadRequestException('Debe especificar el motivo del rechazo.');
    }

    request.status = dto.decision;
    request.authorizedById = currentUserId;
    request.authorizedAt = new Date();
    request.rejectionReason = dto.rejectionReason?.trim() || null;
    request.updatedBy = currentUserEmail || currentUserId;

    if (dto.decision === 'APPROVED') {
      request.authorizationNumber = this.generateAuthorizationNumber();
    }

    await this.authRequestRepository.save(request);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'authorizations',
      metadata: {
        authorizationRequestId: request.id,
        decision: dto.decision,
        authorizationNumber: request.authorizationNumber ?? null,
        amount: request.amount,
        currency: request.currency,
        rejectionReason: request.rejectionReason,
      },
    });

    return this.findOne(request.id);
  }

  async reassign(
    id: string,
    dto: ReassignAuthorizerDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<AuthorizationResponseDto> {
    const request = await this.authRequestRepository.findOne({ where: { id } });
    if (!request) {
      throw new NotFoundException(`Solicitud de autorización "${id}" no encontrada`);
    }

    if (request.status !== 'PENDING') {
      throw new BadRequestException('Solo se pueden reasignar solicitudes en estado PENDING.');
    }

    if (dto.assignedAuthorizerId === request.requestedById) {
      throw new BadRequestException(
        'No se puede asignar al mismo usuario solicitante como autorizador.',
      );
    }

    await this.assertValidSupervisor(dto.assignedAuthorizerId);

    const previousAuthorizerId = request.assignedAuthorizerId || null;
    request.assignedAuthorizerId = dto.assignedAuthorizerId;
    request.updatedBy = currentUserEmail || currentUserId;

    await this.authRequestRepository.save(request);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'authorizations',
      metadata: {
        authorizationRequestId: request.id,
        action: 'reassign_authorizer',
        previousAuthorizerId,
        newAuthorizerId: dto.assignedAuthorizerId,
        reason: dto.reason || null,
      },
    });

    return this.findOne(request.id);
  }

  private async assertValidSupervisor(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user || !user.isActive || user.isLocked) {
      throw new ForbiddenException('El usuario supervisor no existe, está inactivo o bloqueado.');
    }
    if (user.userType !== 'SUPERVISOR' && user.userType !== 'ADMIN') {
      throw new ForbiddenException(
        'Solo usuarios con tipo SUPERVISOR o ADMIN pueden autorizar operaciones.',
      );
    }
    return user;
  }

  private generateAuthorizationNumber(): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    return `AUT-${y}${m}${d}-${suffix}`;
  }
}
