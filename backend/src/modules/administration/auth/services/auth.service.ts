import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../../users/services/users.service';
import { User } from '../../users/entities/user.entity';
import { UserPasswordHistory } from '../../users/entities/user-password-history.entity';
import { UserStatusHistory } from '../../users/entities/user-status-history.entity';
import { AuthSession } from '../entities/auth-session.entity';
import { QrSession } from '../entities/qr-session.entity';
import { LoginDto } from '../dtos/login.dto';
import { AuthResponseDto } from '../dtos/auth-response.dto';
import { AuditService } from '../../audit/services/audit.service';
import { AuditAction } from '../../audit/entities/audit-log.entity';
import { Role } from '../../roles/entities/role.entity';
import { Permission } from '../../permissions/entities/permission.entity';
import * as crypto from 'crypto';
import { ForgotPasswordDto } from '../dtos/forgot-password.dto';
import { ResetPasswordDto } from '../dtos/reset-password.dto';
import { generateSecret, verifySync, generateURI } from 'otplib';
import * as QRCode from 'qrcode';
import { ConfigurationsService } from '../../configurations/application/services/configurations.service';
import { forwardRef, Inject } from '@nestjs/common';
import { MailService } from './mail.service';


export interface JwtPayload {
  sub: string;
  email: string;
  sessionId: string;
  forcePasswordChange?: boolean;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(AuthSession)
    private readonly sessionRepository: Repository<AuthSession>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserPasswordHistory)
    private readonly passwordHistoryRepository: Repository<UserPasswordHistory>,
    @InjectRepository(UserStatusHistory)
    private readonly statusHistoryRepository: Repository<UserStatusHistory>,
    @InjectRepository(QrSession)
    private readonly qrSessionRepository: Repository<QrSession>,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly auditService: AuditService,
    @Inject(forwardRef(() => ConfigurationsService))
    private readonly configurationsService: ConfigurationsService,
    private readonly mailService: MailService,
  ) {}

  async login(
    loginDto: LoginDto,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuthResponseDto> {
    const config = await this.configurationsService.getSystemSettings();
    const identifier = loginDto.identifier;

    let user: User | null = null;
    if (config.loginField === 'USERNAME') {
      user = await this.usersService.findByUsername(identifier);
    } else if (config.loginField === 'BOTH') {
      user = await this.usersService.findByEmailOrUsername(identifier);
    } else {
      user = await this.usersService.findByEmail(identifier);
    }

    if (!user) {
      await this.auditService.log({
        action: AuditAction.LOGIN,
        ipAddress,
        userAgent,
        metadata: {
          identifier,
          loginMode: config.loginField,
          reason: 'Usuario no encontrado',
          success: false,
        },
      });
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (!user.isActive) {
      await this.auditService.log({
        userId: user.id,
        action: AuditAction.LOGIN,
        ipAddress,
        userAgent,
        metadata: {
          identifier,
          email: user.email,
          reason: 'Cuenta desactivada',
          success: false,
        },
      });
      throw new ForbiddenException('La cuenta de usuario está desactivada');
    }

    // Regla 106 — Cuenta bloqueada por intentos fallidos o bloqueo administrativo
    if (user.isLocked) {
      await this.auditService.log({
        userId: user.id,
        action: AuditAction.LOGIN,
        ipAddress,
        userAgent,
        metadata: {
          identifier,
          email: user.email,
          reason: 'Cuenta bloqueada por seguridad',
          lockedReason: user.lockedReason,
          success: false,
        },
      });
      throw new ForbiddenException(
        'La cuenta de usuario se encuentra bloqueada por seguridad. Contacte al administrador.',
      );
    }

    // Control estricto de horario laboral (excepto ADMIN y AUDITOR)
    if (
      config.enforceAccessSchedule &&
      user.userType !== 'ADMIN' &&
      user.userType !== 'AUDITOR'
    ) {
      const now = new Date();
      const currentDay = now.getDay();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const startMinutes = this.parseTimeToMinutes(config.accessScheduleStart, 7 * 60 + 30);
      const endMinutes = this.parseTimeToMinutes(config.accessScheduleEnd, 19 * 60 + 30);

      const isAllowedDay = config.accessScheduleDays.includes(currentDay);
      const isAllowedTime = currentMinutes >= startMinutes && currentMinutes <= endMinutes;

      if (!isAllowedDay || !isAllowedTime) {
        await this.auditService.log({
          userId: user.id,
          action: AuditAction.LOGIN,
          ipAddress,
          userAgent,
          metadata: {
            identifier,
            email: user.email,
            reason: 'Acceso fuera de horario laboral permitido',
            allowedDays: config.accessScheduleDays,
            allowedWindow: `${config.accessScheduleStart}-${config.accessScheduleEnd}`,
            success: false,
          },
        });
        throw new ForbiddenException(
          `Acceso denegado: fuera del horario laboral permitido (${config.accessScheduleStart} a ${config.accessScheduleEnd}).`,
        );
      }
    }

    // Control estricto de IP autorizada del equipo
    if (config.enforceIpRestriction && user.allowedIp) {
      const normalizedClientIp = this.normalizeIp(ipAddress);
      const normalizedAllowedIp = this.normalizeIp(user.allowedIp);
      if (!normalizedClientIp || normalizedClientIp !== normalizedAllowedIp) {
        await this.auditService.log({
          userId: user.id,
          action: AuditAction.LOGIN,
          ipAddress,
          userAgent,
          metadata: {
            identifier,
            email: user.email,
            reason: 'IP no autorizada',
            clientIp: normalizedClientIp || ipAddress || 'desconocida',
            allowedIp: normalizedAllowedIp,
            success: false,
          },
        });
        throw new ForbiddenException(
          'Acceso denegado: este equipo no corresponde a la dirección IP autorizada para su usuario.',
        );
      }
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
      const maxAttempts = config.maxFailedLoginAttempts;
      let lockedNow = false;

      if (maxAttempts > 0 && user.failedLoginAttempts >= maxAttempts) {
        user.isLocked = true;
        user.lockedAt = new Date();
        user.lockedReason = `Bloqueo automático tras ${user.failedLoginAttempts} intentos fallidos consecutivos (Regla 106)`;
        lockedNow = true;

        await this.statusHistoryRepository.save(
          this.statusHistoryRepository.create({
            userId: user.id,
            previousStatus: 'ACTIVE',
            newStatus: 'LOCKED',
            reason: user.lockedReason,
            createdBy: 'system',
          }),
        );
      }

      await this.userRepository.save(user);

      await this.auditService.log({
        userId: user.id,
        action: AuditAction.LOGIN,
        ipAddress,
        userAgent,
        metadata: {
          identifier,
          email: user.email,
          reason: lockedNow ? 'Cuenta bloqueada por intentos fallidos' : 'Contraseña incorrecta',
          failedLoginAttempts: user.failedLoginAttempts,
          maxAttempts,
          lockedNow,
          success: false,
        },
      });

      if (lockedNow) {
        throw new ForbiddenException(
          'Su cuenta ha sido bloqueada por superar el límite de intentos fallidos. Contacte al administrador.',
        );
      }
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Restablecer contador de intentos fallidos tras login correcto
    let userNeedsSave = false;
    if (user.failedLoginAttempts > 0) {
      user.failedLoginAttempts = 0;
      userNeedsSave = true;
    }

    // Regla 100 — Expiración de contraseña por antigüedad
    if (config.passwordExpirationDays > 0 && !user.forcePasswordChange) {
      const refDate = user.passwordUpdatedAt ? new Date(user.passwordUpdatedAt) : new Date(user.createdAt);
      const elapsedDays = (Date.now() - refDate.getTime()) / (1000 * 60 * 60 * 24);
      if (elapsedDays >= config.passwordExpirationDays) {
        user.forcePasswordChange = true;
        userNeedsSave = true;
      }
    }

    if (userNeedsSave) {
      await this.userRepository.save(user);
    }

    // --- 2FA Check / Email OTP Check ---
    const is2FARequired = config.enableEmailOtp || config.enableTwoFactor;

    if (is2FARequired) {
      // Generate 6-digit random code
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Save code and expiration on user (5 minutes)
      user.emailOtpCode = otpCode;
      user.emailOtpExpires = new Date(Date.now() + 5 * 60 * 1000);
      await this.userRepository.save(user);
      
      // Send code to user's email
      try {
        await this.mailService.sendOtpEmail(user.email, user.firstName, otpCode);
      } catch (error) {
        throw new UnauthorizedException(`No se pudo enviar el correo de verificación: ${error.message}`);
      }

      const tempToken = await this.jwtService.signAsync(
        { sub: user.id, email: user.email, type: '2fa_verification', method: 'email_otp' },
        { secret: this.configService.getOrThrow<string>('JWT_SECRET'), expiresIn: '5m' }
      );

      return {
        requires2FA: true,
        tempToken,
      };
    }

    // Control de sesiones concurrentes (Sesión Única)
    if (config.singleSessionPolicy !== 'ALLOW_MULTIPLE') {
      const activeSessionsCount = await this.sessionRepository.count({
        where: {
          userId: user.id,
          isRevoked: false,
          expiresAt: MoreThan(new Date()),
        },
      });

      if (activeSessionsCount > 0) {
        if (config.singleSessionPolicy === 'BLOCK_NEW') {
          await this.auditService.log({
            userId: user.id,
            action: AuditAction.LOGIN,
            ipAddress,
            userAgent,
            metadata: {
              identifier,
              email: user.email,
              reason: 'Sesión concurrente bloqueada por política de sesión única',
              activeSessionsCount,
              success: false,
            },
          });
          throw new ForbiddenException(
            'Ya existe una sesión activa para este usuario. Cierre su sesión anterior o solicite asistencia al administrador.',
          );
        }

        if (config.singleSessionPolicy === 'REVOKE_PREVIOUS') {
          await this.revokeAllUserSessions(user.id);
          await this.auditService.log({
            userId: user.id,
            action: AuditAction.REVOKE,
            ipAddress,
            userAgent,
            metadata: {
              reason: 'Sesiones previas cerradas automáticamente al iniciar nueva sesión (sesión única)',
              closedCount: activeSessionsCount,
            },
          });
        }
      }
    }

    // Generate tokens and create session (only when 2FA is not required)
    const session = await this.createSession(user.id, user.email, ipAddress, userAgent);
    const tokens = await this.generateTokens(user.id, user.email, session.id);

    // Store hashed refresh token
    session.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
    await this.sessionRepository.save(session);

    await this.auditService.log({
      userId: user.id,
      action: AuditAction.LOGIN,
      ipAddress,
      userAgent,
      metadata: {
        identifier,
        email: user.email,
        username: user.username,
        sessionId: session.id,
        success: true,
      },
    });

    const roles = user.roles?.map((r) => ({ id: r.id, name: r.name })) || [];
    const permissions = [
      ...new Set(
        user.roles?.flatMap((r: Role) => r.permissions?.map((p: Permission) => p.name) || []) ||
          [],
      ),
    ];

    const response: AuthResponseDto = {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles,
        permissions,
        avatarUrl: user.avatarUrl,
      },
    };

    if (user.forcePasswordChange) {
      response.forcePasswordChange = true;
    }

    return response;
  }

  async refreshToken(
    refreshToken: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuthResponseDto> {
    let payload: JwtPayload;
    try {
      payload = this.jwtService.verify<JwtPayload>(refreshToken, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Refresh token inválido');
    }

    const session = await this.sessionRepository.findOne({
      where: { id: payload.sessionId },
    });

    if (!session) {
      throw new UnauthorizedException('Sesión no encontrada');
    }

    if (session.isRevoked) {
      const now = new Date();
      const revokedAt = session.revokedAt ? new Date(session.revokedAt) : null;
      const gracePeriodMs = 10000;

      if (revokedAt && now.getTime() - revokedAt.getTime() < gracePeriodMs) {
        // race condition
      } else {
        await this.auditService.log({
          userId: session.userId,
          action: AuditAction.REVOKE,
          ipAddress,
          userAgent,
          metadata: {
            reason: 'Detección de reutilización de Refresh Token',
            sessionId: session.id,
          },
        });
        await this.revokeAllUserSessions(session.userId);
        throw new UnauthorizedException(
          'Refresh token reuse detected. All sessions revoked.',
        );
      }
    }

    const isTokenValid = await bcrypt.compare(
      refreshToken,
      session.refreshTokenHash,
    );

    if (!isTokenValid) {
      throw new UnauthorizedException('Refresh token inválido');
    }

    if (new Date() > session.expiresAt) {
      session.isRevoked = true;
      session.revokedAt = new Date();
      await this.sessionRepository.save(session);
      throw new UnauthorizedException('El refresh token ha expirado');
    }

    session.isRevoked = true;
    session.revokedAt = new Date();
    await this.sessionRepository.save(session);

    const user = await this.usersService.findByIdWithRolesAndPermissions(
      session.userId,
    );

    if (!user || !user.isActive) {
      throw new ForbiddenException(
        'La cuenta de usuario está desactivada o no fue encontrada',
      );
    }

    const newSession = await this.createSession(user.id, user.email, ipAddress, userAgent);
    const tokens = await this.generateTokens(
      user.id,
      user.email,
      newSession.id,
    );

    newSession.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
    await this.sessionRepository.save(newSession);

    await this.auditService.log({
      userId: user.id,
      action: AuditAction.REFRESH,
      ipAddress,
      userAgent,
      metadata: {
        oldSessionId: session.id,
        newSessionId: newSession.id,
      },
    });

    const roles = user.roles?.map((r) => ({ id: r.id, name: r.name })) || [];
    const permissions = [
      ...new Set(
        user.roles?.flatMap((r: Role) => r.permissions?.map((p: Permission) => p.name) || []) ||
          [],
      ),
    ];

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles,
        permissions,
        avatarUrl: user.avatarUrl,
      },
    };
  }

  async logout(sessionId: string): Promise<void> {
    const session = await this.sessionRepository.findOne({
      where: { id: sessionId },
    });

    if (session && !session.isRevoked) {
      session.isRevoked = true;
      session.revokedAt = new Date();
      session.refreshTokenHash = '';
      await this.sessionRepository.save(session);
      
      await this.auditService.log({
        userId: session.userId,
        action: AuditAction.LOGOUT,
        metadata: { sessionId: session.id },
      });
    }
  }

  async forceChangePassword(
    userId: string,
    newPassword: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuthResponseDto> {
    const user =
      await this.usersService.findByIdWithRolesAndPermissions(userId);

    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    await this.validatePasswordPolicy(user, newPassword);

    const passwordHash = await bcrypt.hash(newPassword, 10);

    user.passwordHash = passwordHash;
    user.forcePasswordChange = false;
    user.passwordUpdatedAt = new Date();
    user.updatedBy = userId;
    await this.userRepository.save(user);
    await this.recordPasswordHistory(user.id, passwordHash, user.email || userId);

    await this.revokeAllUserSessions(userId);

    const session = await this.createSession(user.id, user.email, ipAddress, userAgent);
    const tokens = await this.generateTokens(userId, user.email, session.id);

    session.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
    await this.sessionRepository.save(session);

    await this.auditService.log({
      userId,
      action: AuditAction.PASSWORD_CHANGE,
      ipAddress,
      userAgent,
      metadata: { reason: 'Cambio forzado exitoso' },
    });

    const roles = user.roles?.map((r) => ({ id: r.id, name: r.name })) || [];
    const permissions = [
      ...new Set(
        user.roles?.flatMap((r: Role) => r.permissions?.map((p: Permission) => p.name) || []) ||
          [],
      ),
    ];

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles,
        permissions,
        avatarUrl: user.avatarUrl,
      },
    };
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('Usuario no encontrado');

    const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isPasswordValid) throw new UnauthorizedException('La contraseña actual es incorrecta');

    await this.validatePasswordPolicy(user, newPassword);

    const newHash = await bcrypt.hash(newPassword, 10);
    user.passwordHash = newHash;
    user.passwordUpdatedAt = new Date();
    user.updatedBy = userId;
    await this.userRepository.save(user);
    await this.recordPasswordHistory(user.id, newHash, user.email || userId);

    await this.auditService.log({
      userId,
      action: AuditAction.PASSWORD_CHANGE,
      ipAddress,
      userAgent,
      metadata: { reason: 'Cambio voluntario desde perfil' },
    });
  }

  async validateSession(sessionId: string): Promise<boolean> {
    const session = await this.sessionRepository.findOne({
      where: { id: sessionId },
    });

    if (!session || session.isRevoked || new Date() > session.expiresAt) {
      return false;
    }

    // Regla 105 — Expiración de sesión por inactividad
    const config = await this.configurationsService.getSystemSettings();
    const now = new Date();
    if (config.sessionInactivityMinutes > 0 && session.lastActivityAt) {
      const inactiveMs = now.getTime() - new Date(session.lastActivityAt).getTime();
      const maxInactiveMs = config.sessionInactivityMinutes * 60 * 1000;
      if (inactiveMs > maxInactiveMs) {
        session.isRevoked = true;
        session.revokedAt = now;
        await this.sessionRepository.save(session);
        await this.auditService.log({
          userId: session.userId,
          action: AuditAction.REVOKE,
          metadata: {
            reason: `Sesión cerrada por inactividad (${config.sessionInactivityMinutes} min)`,
            sessionId: session.id,
          },
        });
        return false;
      }
    }

    // Actualizar lastActivityAt como máximo una vez por minuto para no saturar escrituras
    if (!session.lastActivityAt || now.getTime() - new Date(session.lastActivityAt).getTime() >= 60_000) {
      await this.sessionRepository.update({ id: session.id }, { lastActivityAt: now });
    }

    return true;
  }

  private parseTimeToMinutes(hhmm: string, fallbackMinutes: number): number {
    const match = hhmm.match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return fallbackMinutes;
    const h = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    if (h < 0 || h > 23 || m < 0 || m > 59) return fallbackMinutes;
    return h * 60 + m;
  }

  private normalizeIp(ip?: string | null): string {
    if (!ip) return '';
    let clean = ip.trim();
    if (clean.includes(',')) {
      clean = clean.split(',')[0].trim();
    }
    if (clean.startsWith('::ffff:')) {
      clean = clean.slice(7);
    }
    if (clean === '::1') {
      return '127.0.0.1';
    }
    return clean;
  }

  private async validatePasswordPolicy(user: User, newPassword: string): Promise<void> {
    const config = await this.configurationsService.getSystemSettings();

    // Regla 101 — Longitud mínima
    const minLen = Math.max(config.passwordMinLength || 8, 6);
    if (newPassword.length < minLen) {
      throw new BadRequestException(
        `La contraseña debe tener al menos ${minLen} caracteres (Regla 101).`,
      );
    }

    // Regla 102 — Complejidad (mayúsculas, minúsculas y números/especiales)
    if (config.passwordRequireComplexity) {
      const hasUpper = /[A-Z]/.test(newPassword);
      const hasLower = /[a-z]/.test(newPassword);
      const hasNumOrSpecial = /[\d\W_]/.test(newPassword);
      if (!hasUpper || !hasLower || !hasNumOrSpecial) {
        throw new BadRequestException(
          'La contraseña debe incluir mayúsculas, minúsculas y al menos un número o carácter especial (Regla 102).',
        );
      }
    }

    // Regla 103 — Clave diferente a usuario/correo
    if (config.passwordDiffFromUsername) {
      const lowerPass = newPassword.toLowerCase();
      const lowerUsername = (user.username || '').trim().toLowerCase();
      const lowerEmailLocal = (user.email || '').split('@')[0].trim().toLowerCase();
      if (
        (lowerUsername.length >= 3 && lowerPass.includes(lowerUsername)) ||
        (lowerEmailLocal.length >= 3 && lowerPass.includes(lowerEmailLocal))
      ) {
        throw new BadRequestException(
          'La contraseña no puede coincidir ni contener su nombre de usuario o correo (Regla 103).',
        );
      }
    }

    // Regla 104 — No permite claves repetidas
    if (config.passwordHistoryCount > 0) {
      const matchesCurrent = await bcrypt.compare(newPassword, user.passwordHash);
      if (matchesCurrent) {
        throw new BadRequestException(
          'La nueva contraseña no puede ser igual a la contraseña actual (Regla 104).',
        );
      }

      const history = await this.passwordHistoryRepository.find({
        where: { userId: user.id },
        order: { createdAt: 'DESC' },
        take: config.passwordHistoryCount,
      });

      for (const entry of history) {
        const reused = await bcrypt.compare(newPassword, entry.passwordHash);
        if (reused) {
          throw new BadRequestException(
            `No puede reutilizar ninguna de sus últimas ${config.passwordHistoryCount} contraseñas (Regla 104).`,
          );
        }
      }
    }
  }

  private async recordPasswordHistory(
    userId: string,
    passwordHash: string,
    actor?: string,
  ): Promise<void> {
    await this.passwordHistoryRepository.save(
      this.passwordHistoryRepository.create({
        userId,
        passwordHash,
        createdBy: actor || userId,
      }),
    );
  }

  private async createSession(
    userId: string,
    userEmail?: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuthSession> {
    const refreshExpiration =
      this.configService.get<string>('JWT_REFRESH_EXPIRATION') || '7d';
    const expiresAt = this.calculateExpiration(refreshExpiration);

    const session = this.sessionRepository.create({
      userId,
      refreshTokenHash: '',
      ipAddress: ipAddress || null,
      userAgent: userAgent || null,
      expiresAt,
      createdBy: userEmail || userId,
    });

    return this.sessionRepository.save(session);
  }

  private async generateTokens(
    userId: string,
    email: string,
    sessionId: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const payload: Record<string, string> = {
      sub: userId,
      email,
      sessionId,
    };

    const accessExpiresIn = this.parseToSeconds(
      this.configService.get<string>('JWT_EXPIRATION') || '15m',
    );
    const refreshExpiresIn = this.parseToSeconds(
      this.configService.get<string>('JWT_REFRESH_EXPIRATION') || '7d',
    );

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.getOrThrow<string>('JWT_SECRET'),
        expiresIn: accessExpiresIn,
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: refreshExpiresIn,
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private parseToSeconds(duration: string): number {
    const match = duration.match(/^(\d+)([smhd])$/);
    if (!match) return 900;

    const value = parseInt(match[1], 10);
    const unit = match[2];

    switch (unit) {
      case 's':
        return value;
      case 'm':
        return value * 60;
      case 'h':
        return value * 60 * 60;
      case 'd':
        return value * 24 * 60 * 60;
      default:
        return 900;
    }
  }

  async revokeAllUserSessions(userId: string): Promise<void> {
    await this.sessionRepository.update(
      { userId, isRevoked: false },
      { isRevoked: true, revokedAt: new Date() },
    );
  }

  private calculateExpiration(duration: string): Date {
    const now = new Date();
    const match = duration.match(/^(\d+)([smhd])$/);
    if (!match) {
      return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    }

    const value = parseInt(match[1], 10);
    const unit = match[2];

    switch (unit) {
      case 's':
        return new Date(now.getTime() + value * 1000);
      case 'm':
        return new Date(now.getTime() + value * 60 * 1000);
      case 'h':
        return new Date(now.getTime() + value * 60 * 60 * 1000);
      case 'd':
        return new Date(now.getTime() + value * 24 * 60 * 60 * 1000);
      default:
        return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    }
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto, ip?: string, userAgent?: string): Promise<void> {
    const { email } = forgotPasswordDto;
    const user = await this.userRepository.findOne({ where: { email, isActive: true } });

    if (!user) {
      return;
    }

    const token = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = token;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutos

    await this.userRepository.save(user);
    
    const expiresLog = user.resetPasswordExpires.toLocaleString('es-BO');
    console.log(`[RECOVERY] Token generado para ${email}: ${token}`);
    console.log(`[RECOVERY] Expira el: ${expiresLog}`);

    try {
      await this.mailService.sendResetPasswordEmail(user.email, user.firstName, token);
    } catch (mailError) {
      console.error('Error al enviar correo de recuperación:', mailError);
      throw new InternalServerErrorException('No se pudo enviar el correo de recuperación. Verifique la configuración del servidor de correo.');
    }

    await this.auditService.log({
      userId: user.id,
      action: AuditAction.UPDATE,
      resource: 'auth',
      ipAddress: ip,
      userAgent,
      metadata: { action: 'forgot_password_request' },
    });
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto, ip?: string, userAgent?: string): Promise<void> {
    const { token, newPassword } = resetPasswordDto;

    const user = await this.userRepository.findOne({
      where: {
        resetPasswordToken: token,
      },
    });

    if (!user || !user.resetPasswordExpires) {
      throw new UnauthorizedException('El token de recuperación es inválido');
    }

    const now = new Date().getTime();
    const expiresAt = new Date(user.resetPasswordExpires).getTime();

    if (expiresAt < now) {
      throw new UnauthorizedException('El token de recuperación ha expirado');
    }

    await this.validatePasswordPolicy(user, newPassword);

    const newHash = await bcrypt.hash(newPassword, 10);
    user.passwordHash = newHash;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.passwordUpdatedAt = new Date();
    user.forcePasswordChange = false;

    await this.userRepository.save(user);
    await this.recordPasswordHistory(user.id, newHash, user.email || user.id);

    await this.sessionRepository.delete({ userId: user.id });

    await this.auditService.log({
      userId: user.id,
      action: AuditAction.PASSWORD_RESET,
      resource: 'auth',
      ipAddress: ip,
      userAgent,
      metadata: { action: 'reset_password_success' },
    });
  }

  // --- 2FA Methods ---

  async generate2FASecret(userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('Usuario no encontrado');

    const secret = generateSecret();
    const otpauthUrl = generateURI({
      secret,
      label: user.email,
      issuer: 'AuthSystem',
      strategy: 'totp',
    });
    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);

    return {
      secret,
      qrCodeDataUrl,
    };
  }

  async verify2FACode(userId: string, code: string, secret?: string): Promise<boolean> {
    const user = await this.userRepository.findOne({ 
      where: { id: userId },
      select: ['id', 'twoFactorSecret', 'isTwoFactorEnabled', 'backupCodes']
    });
    
    if (!user) return false;

    const secretToVerify = secret || user.twoFactorSecret;
    if (!secretToVerify) return false;

    return verifySync({
      token: code,
      secret: secretToVerify,
      strategy: 'totp',
    }).valid;
  }

  async turnOn2FA(userId: string, code: string, secret: string) {
    const isValid = await this.verify2FACode(userId, code, secret);
    if (!isValid) throw new UnauthorizedException('Código de verificación inválido');

    // Generate backup codes
    const backupCodes = Array.from({ length: 10 }, () => crypto.randomBytes(4).toString('hex'));
    
    await this.userRepository.update(userId, {
      twoFactorSecret: secret,
      isTwoFactorEnabled: true,
      backupCodes,
    });

    return { backupCodes };
  }

  async turnOff2FA(userId: string) {
    await this.userRepository.update(userId, {
      twoFactorSecret: undefined,
      isTwoFactorEnabled: false,
      backupCodes: undefined,
    });
  }

  async authenticate2FA(tempToken: string, code: string, ipAddress?: string, userAgent?: string): Promise<AuthResponseDto> {
    let payload: any;
    try {
      payload = this.jwtService.verify(tempToken, {
        secret: this.configService.getOrThrow<string>('JWT_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Token temporal inválido o expirado');
    }

    if (payload.type !== '2fa_verification') {
      throw new UnauthorizedException('Tipo de token inválido');
    }

    const user = await this.usersService.findByIdWithRolesAndPermissions(payload.sub);
    if (!user || !user.isActive) throw new UnauthorizedException('Usuario no válido');

    let isValid = false;

    // 1. Validar código OTP recibido por correo
    if (user.emailOtpCode && user.emailOtpExpires) {
      const now = new Date();
      const expiresAt = new Date(user.emailOtpExpires);
      if (now.getTime() <= expiresAt.getTime() && user.emailOtpCode === code) {
        isValid = true;
        // Limpiar código tras verificación exitosa
        user.emailOtpCode = undefined;
        user.emailOtpExpires = undefined;
        await this.userRepository.save(user);
      }
    }

    // 2. Fallback: Validar con app autenticadora (TOTP) o código de respaldo
    if (!isValid) {
      isValid = await this.verify2FACode(user.id, code);
      if (!isValid) {
        const userWithBackup = await this.userRepository.findOne({
          where: { id: user.id },
          select: ['id', 'backupCodes'],
        });
        if (userWithBackup?.backupCodes) {
          const backupIndex = userWithBackup.backupCodes.indexOf(code);
          if (backupIndex !== -1) {
            userWithBackup.backupCodes.splice(backupIndex, 1);
            await this.userRepository.update(user.id, { backupCodes: userWithBackup.backupCodes });
            isValid = true;
          }
        }
      }
    }

    if (!isValid) {
      throw new UnauthorizedException('Código de verificación 2FA inválido o expirado');
    }

    // Generate final session
    const session = await this.createSession(user.id, user.email, ipAddress, userAgent);
    const tokens = await this.generateTokens(user.id, user.email, session.id);

    session.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
    await this.sessionRepository.save(session);

    await this.auditService.log({
      userId: user.id,
      action: AuditAction.LOGIN,
      ipAddress,
      userAgent,
      metadata: {
        method: '2FA_VERIFIED',
        email: user.email,
        sessionId: session.id,
        success: true,
      },
    });

    const roles = user.roles?.map((r) => ({ id: r.id, name: r.name })) || [];
    const permissions = [
      ...new Set(
        user.roles?.flatMap((r: any) => r.permissions?.map((p: any) => p.name) || []) || [],
      ),
    ];

    const response: AuthResponseDto = {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles,
        permissions,
        avatarUrl: user.avatarUrl,
      },
    };

    if (user.forcePasswordChange) {
      response.forcePasswordChange = true;
    }

    return response;
  }

  async resend2FACode(tempToken: string): Promise<{ message: string }> {
    let payload: any;
    try {
      payload = this.jwtService.verify(tempToken, {
        secret: this.configService.getOrThrow<string>('JWT_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Token temporal inválido o expirado. Por favor inicia sesión nuevamente.');
    }

    if (payload.type !== '2fa_verification') {
      throw new UnauthorizedException('Tipo de token inválido');
    }

    const user = await this.userRepository.findOne({ where: { id: payload.sub } });
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Usuario no válido');
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    user.emailOtpCode = otpCode;
    user.emailOtpExpires = new Date(Date.now() + 5 * 60 * 1000);
    await this.userRepository.save(user);

    try {
      await this.mailService.sendOtpEmail(user.email, user.firstName, otpCode);
    } catch (error) {
      throw new UnauthorizedException(`No se pudo reenviar el correo de verificación: ${error.message}`);
    }

    await this.auditService.log({
      userId: user.id,
      action: AuditAction.LOGIN,
      metadata: {
        action: 'RESEND_2FA_CODE',
        email: user.email,
        success: true,
      },
    });

    return { message: 'Código de verificación reenviado a tu correo electrónico' };
  }

  async validateGoogleUser(profile: any, ipAddress?: string, userAgent?: string): Promise<AuthResponseDto> {
    const config = await this.configurationsService.getSystemSettings();
    if (!config.enableGoogleAuth) {
      throw new ForbiddenException('La autenticación con Google está deshabilitada para esta empresa');
    }

    const { email, googleId, firstName, lastName, picture } = profile;

    const user = await this.userRepository.findOne({ 
      where: { email },
      relations: ['roles', 'roles.permissions']
    });

    if (!user) {
      throw new UnauthorizedException('El usuario no está registrado en el sistema');
    }

    if (!user.isActive) {
      throw new ForbiddenException('La cuenta de usuario está desactivada');
    }

    // Vincular googleId si no lo tiene
    if (!user.googleId) {
      user.googleId = googleId;
      if (!user.avatarUrl && picture) {
        user.avatarUrl = picture;
      }
      await this.userRepository.save(user);
    }

    // Crear sesión y tokens
    const session = await this.createSession(user.id, user.email, ipAddress, userAgent);
    const tokens = await this.generateTokens(user.id, user.email, session.id);

    session.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
    await this.sessionRepository.save(session);

    await this.auditService.log({
      userId: user.id,
      action: AuditAction.LOGIN,
      ipAddress,
      userAgent,
      metadata: { 
        method: 'google',
        email,
        success: true 
      },
    });

    const roles = user.roles?.map((r) => ({ id: r.id, name: r.name })) || [];
    const permissions = [
      ...new Set(
        user.roles?.flatMap((r: any) => r.permissions?.map((p: any) => p.name) || []) || [],
      ),
    ];

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles,
        permissions,
        avatarUrl: user.avatarUrl,
      },
    };
  }

  async generateQrSession(): Promise<{ token: string }> {
    const config = await this.configurationsService.getSystemSettings();
    if (!config.enableQrAuth) {
      throw new ForbiddenException('La autenticación por QR no está habilitada');
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes expiration

    const qrSession = this.qrSessionRepository.create({
      token,
      status: 'PENDING',
      expiresAt,
    });

    await this.qrSessionRepository.save(qrSession);
    return { token };
  }

  async authorizeQrSession(token: string, userId: string): Promise<{ success: boolean }> {
    const qrSession = await this.qrSessionRepository.findOne({ where: { token } });
    if (!qrSession) {
      throw new UnauthorizedException('Sesión de QR no válida');
    }

    const now = new Date();
    if (qrSession.expiresAt < now) {
      qrSession.status = 'EXPIRED';
      await this.qrSessionRepository.save(qrSession);
      throw new UnauthorizedException('Sesión de QR expirada');
    }

    if (qrSession.status !== 'PENDING') {
      throw new UnauthorizedException('Sesión de QR ya procesada');
    }

    qrSession.status = 'AUTHORIZED';
    qrSession.userId = userId;
    await this.qrSessionRepository.save(qrSession);

    return { success: true };
  }

  async checkQrSessionStatus(token: string, ipAddress?: string, userAgent?: string): Promise<any> {
    const qrSession = await this.qrSessionRepository.findOne({ where: { token } });
    if (!qrSession) {
      return { status: 'EXPIRED' };
    }

    const now = new Date();
    if (qrSession.expiresAt < now || qrSession.status === 'EXPIRED') {
      if (qrSession.status !== 'EXPIRED') {
        qrSession.status = 'EXPIRED';
        await this.qrSessionRepository.save(qrSession);
      }
      return { status: 'EXPIRED' };
    }

    if (qrSession.status === 'PENDING') {
      return { status: 'PENDING' };
    }

    if (qrSession.status === 'AUTHORIZED') {
      if (!qrSession.userId) {
        throw new UnauthorizedException('Sesión de QR no autorizada correctamente');
      }
      // Complete login
      const user = await this.usersService.findByIdWithRolesAndPermissions(qrSession.userId);
      if (!user || !user.isActive) {
        throw new UnauthorizedException('Usuario no válido');
      }

      // Generate tokens and create session
      const session = await this.createSession(user.id, user.email, ipAddress, userAgent);
      const tokens = await this.generateTokens(user.id, user.email, session.id);

      // Store hashed refresh token
      session.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
      await this.sessionRepository.save(session);

      await this.auditService.log({
        userId: user.id,
        action: AuditAction.LOGIN,
        ipAddress,
        userAgent,
        metadata: {
          method: 'qr',
          email: user.email,
          sessionId: session.id,
          success: true,
        },
      });

      // Mark as USED
      qrSession.status = 'USED';
      await this.qrSessionRepository.save(qrSession);

      const roles = user.roles?.map((r) => ({ id: r.id, name: r.name })) || [];
      const permissions = [
        ...new Set(
          user.roles?.flatMap((r: any) => r.permissions?.map((p: any) => p.name) || []) || [],
        ),
      ];

      return {
        status: 'AUTHORIZED',
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          roles,
          permissions,
          avatarUrl: user.avatarUrl,
        },
      };
    }

    return { status: qrSession.status };
  }
}
