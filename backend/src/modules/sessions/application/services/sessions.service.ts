import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthSession } from '../../../administration/auth/entities/auth-session.entity';
import { AuditService } from '../../../administration/audit/services/audit.service';
import { AuditAction } from '../../../administration/audit/entities/audit-log.entity';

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

  async adminRevokeAllSessions(targetUserId: string): Promise<void> {
    await this.sessionRepository.update(
      { userId: targetUserId, isRevoked: false },
      { isRevoked: true, revokedAt: new Date() },
    );

    await this.auditService.log({
      action: AuditAction.REVOKE,
      metadata: { targetUserId, reason: 'Revocación administrativa' },
    });
  }
}

