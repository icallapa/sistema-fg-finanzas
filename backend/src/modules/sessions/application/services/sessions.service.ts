import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { AuthSession } from '../../../administration/auth/entities/auth-session.entity';
import { AuditService } from '../../../administration/audit/services/audit.service';
import { AuditAction } from '../../../administration/audit/entities/audit-log.entity';
import { PaginationDto } from '../../../../common/dtos/pagination.dto';
import { PaginatedResponseDto } from '../../../../common/dtos/paginated-response.dto';
import { AdminSessionResponseDto } from '../dtos/admin-session-response.dto';

@Injectable()
export class SessionsService {
  constructor(
    @InjectRepository(AuthSession)
    private readonly sessionRepository: Repository<AuthSession>,
    private readonly auditService: AuditService,
  ) {}

  async findByUser(userId: string): Promise<AuthSession[]> {
    return this.sessionRepository.find({
      where: { userId, isRevoked: false },
      order: { createdAt: 'DESC' },
    });
  }

  async revokeSession(sessionId: string, currentUserId: string): Promise<void> {
    const session = await this.sessionRepository.findOne({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException(`Sesión con ID "${sessionId}" no encontrada`);
    }

    if (session.userId !== currentUserId) {
      throw new ForbiddenException(
        'No puedes revocar la sesión de otro usuario',
      );
    }

    session.isRevoked = true;
    session.revokedAt = new Date();
    await this.sessionRepository.save(session);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.REVOKE,
      metadata: { sessionId, reason: 'Revocación manual por el usuario' },
    });
  }

  async revokeAllSessions(userId: string): Promise<void> {
    await this.sessionRepository.update(
      { userId, isRevoked: false },
      { isRevoked: true, revokedAt: new Date() },
    );

    await this.auditService.log({
      userId,
      action: AuditAction.REVOKE,
      metadata: { reason: 'Revocación de todas las sesiones activas' },
    });
  }

  async findAllActiveAdmin(
    paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<AdminSessionResponseDto>> {
    const { page, limit, search } = paginationDto;
    const skip = (page - 1) * limit;

    const qb = this.sessionRepository
      .createQueryBuilder('session')
      .leftJoinAndSelect('session.user', 'user')
      .leftJoinAndSelect('user.branch', 'branch')
      .where('session.isRevoked = :isRevoked', { isRevoked: false })
      .andWhere('session.expiresAt > :now', { now: new Date() })
      .orderBy('session.lastActivityAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (search && search.trim()) {
      qb.andWhere(
        '(user.username ILIKE :search OR user.email ILIKE :search OR user.firstName ILIKE :search OR user.lastName ILIKE :search OR session.ipAddress ILIKE :search)',
        { search: `%${search.trim()}%` },
      );
    }

    const [rows, total] = await qb.getManyAndCount();
    const data = rows.map((row) =>
      plainToInstance(AdminSessionResponseDto, row, { excludeExtraneousValues: true }),
    );
    return new PaginatedResponseDto(data, total, page, limit);
  }

  async adminRevokeSession(sessionId: string, adminUserId?: string): Promise<void> {
    const session = await this.sessionRepository.findOne({ where: { id: sessionId } });
    if (!session) {
      throw new NotFoundException(`Sesión con ID "${sessionId}" no encontrada`);
    }

    session.isRevoked = true;
    session.revokedAt = new Date();
    await this.sessionRepository.save(session);

    await this.auditService.log({
      userId: adminUserId,
      action: AuditAction.REVOKE,
      resource: 'sessions',
      metadata: {
        sessionId,
        targetUserId: session.userId,
        reason: 'Expulsión administrativa de sesión activa',
      },
    });
  }

  async adminRevokeAllSessions(targetUserId: string, adminUserId?: string): Promise<void> {
    await this.sessionRepository.update(
      { userId: targetUserId, isRevoked: false },
      { isRevoked: true, revokedAt: new Date() },
    );

    await this.auditService.log({
      userId: adminUserId,
      action: AuditAction.REVOKE,
      resource: 'sessions',
      metadata: { targetUserId, reason: 'Revocación administrativa de todas las sesiones del usuario' },
    });
  }
}

