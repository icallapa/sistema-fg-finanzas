import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { Configuration } from '../../domain/entities/configuration.entity';
import {
  ConfigurationCategory,
  ConfigurationMetadata,
  ConfigurationValueType,
  LoginFieldMode,
  SystemSettingsSnapshot,
} from '../../domain/enums/configuration.enums';
import { DEFAULT_CONFIGURATIONS } from '../../domain/constants/default-configurations.constant';
import { ConfigurationResponseDto } from '../dtos/configuration-response.dto';
import { PublicConfigurationResponseDto } from '../dtos/public-configuration-response.dto';
import { CreateConfigurationDto } from '../dtos/create-configuration.dto';
import { UpdateConfigurationDto } from '../dtos/update-configuration.dto';
import { BulkUpdateConfigurationDto } from '../dtos/bulk-update-configuration.dto';
import { AuditService } from '../../../audit/services/audit.service';
import { AuditAction } from '../../../audit/entities/audit-log.entity';

@Injectable()
export class ConfigurationsService {
  constructor(
    @InjectRepository(Configuration)
    private readonly configurationRepository: Repository<Configuration>,
    private readonly auditService: AuditService,
  ) {}

  async findAll(category?: ConfigurationCategory): Promise<ConfigurationResponseDto[]> {
    await this.ensureDefaultConfigurations();

    const entities = await this.configurationRepository.find({
      where: category ? { category } : {},
      order: { category: 'ASC', displayOrder: 'ASC', key: 'ASC' },
    });

    return plainToInstance(ConfigurationResponseDto, entities, {
      excludeExtraneousValues: true,
    });
  }

  async getPublicConfiguration(): Promise<PublicConfigurationResponseDto> {
    await this.ensureDefaultConfigurations();

    const publicEntities = await this.configurationRepository.find({
      where: { isPublic: true },
      order: { category: 'ASC', displayOrder: 'ASC' },
    });

    const params: Record<string, string | null> = {};
    for (const item of publicEntities) {
      params[item.key] = item.value;
    }

    const snapshot = this.mapToSystemSettings(params);
    return plainToInstance(
      PublicConfigurationResponseDto,
      {
        ...snapshot,
        params,
      },
      { excludeExtraneousValues: true },
    );
  }

  async getSystemSettings(): Promise<SystemSettingsSnapshot> {
    await this.ensureDefaultConfigurations();

    const entities = await this.configurationRepository.find();
    const params: Record<string, string | null> = {};
    for (const item of entities) {
      params[item.key] = item.value;
    }

    return this.mapToSystemSettings(params);
  }

  async create(
    dto: CreateConfigurationDto,
    userId?: string,
    userEmail?: string,
  ): Promise<ConfigurationResponseDto> {
    const existing = await this.configurationRepository.findOne({
      where: { key: dto.key },
    });

    if (existing) {
      throw new ConflictException(`Ya existe un parámetro con la clave '${dto.key}'`);
    }

    this.validateValueByType(dto.value ?? null, dto.valueType, dto.metadata ?? null);

    const actor = userEmail || userId || null;
    const entity = this.configurationRepository.create({
      key: dto.key,
      value: dto.value ?? null,
      valueType: dto.valueType,
      category: dto.category,
      label: dto.label,
      description: dto.description ?? null,
      isPublic: dto.isPublic ?? false,
      isEditable: dto.isEditable ?? true,
      displayOrder: dto.displayOrder ?? 0,
      metadata: dto.metadata ?? null,
      createdBy: actor,
    });

    const saved = await this.configurationRepository.save(entity);

    await this.auditService.log({
      userId,
      action: AuditAction.CREATE,
      resource: 'configurations',
      metadata: { id: saved.id, key: saved.key, category: saved.category },
    });

    return plainToInstance(ConfigurationResponseDto, saved, {
      excludeExtraneousValues: true,
    });
  }

  async update(
    id: string,
    dto: UpdateConfigurationDto,
    userId?: string,
    userEmail?: string,
  ): Promise<ConfigurationResponseDto> {
    const entity = await this.configurationRepository.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Parámetro de configuración no encontrado`);
    }

    if (!entity.isEditable) {
      throw new ConflictException(`El parámetro '${entity.key}' es de solo lectura`);
    }

    const nextType = dto.valueType ?? entity.valueType;
    const nextValue = dto.value !== undefined ? dto.value : entity.value;
    const nextMetadata = dto.metadata !== undefined ? dto.metadata : entity.metadata;
    this.validateValueByType(nextValue, nextType, nextMetadata);

    const actor = userEmail || userId || null;
    Object.assign(entity, dto);
    entity.updatedBy = actor;

    if (
      nextType === ConfigurationValueType.BOOLEAN &&
      nextValue === 'true' &&
      entity.metadata?.exclusiveGroup
    ) {
      await this.disableExclusivePeers(entity.metadata.exclusiveGroup, entity.key, actor);
    }

    const saved = await this.configurationRepository.save(entity);

    await this.auditService.log({
      userId,
      action: AuditAction.UPDATE,
      resource: 'configurations',
      metadata: { id: saved.id, key: saved.key, updatedFields: Object.keys(dto) },
    });

    return plainToInstance(ConfigurationResponseDto, saved, {
      excludeExtraneousValues: true,
    });
  }

  async bulkUpdate(
    dto: BulkUpdateConfigurationDto,
    userId?: string,
    userEmail?: string,
  ): Promise<ConfigurationResponseDto[]> {
    const allEntities = await this.configurationRepository.find();
    const byKey = new Map<string, Configuration>(allEntities.map((item) => [item.key, item]));
    const actor = userEmail || userId || null;
    const activeExclusiveGroups = new Map<string, string>();
    const toSave: Configuration[] = [];

    for (const item of dto.items) {
      const entity = byKey.get(item.key);
      if (!entity) {
        throw new NotFoundException(`No se encontró el parámetro con clave '${item.key}'`);
      }
      if (!entity.isEditable) {
        continue;
      }

      const nextValue = item.value ?? null;
      this.validateValueByType(nextValue, entity.valueType, entity.metadata);

      if (entity.value !== nextValue) {
        entity.value = nextValue;
        entity.updatedBy = actor;
        toSave.push(entity);
      }

      if (
        entity.valueType === ConfigurationValueType.BOOLEAN &&
        nextValue === 'true' &&
        entity.metadata?.exclusiveGroup
      ) {
        activeExclusiveGroups.set(entity.metadata.exclusiveGroup, entity.key);
      }
    }

    for (const [groupName, activeKey] of activeExclusiveGroups.entries()) {
      for (const peer of allEntities) {
        if (
          peer.key !== activeKey &&
          peer.metadata?.exclusiveGroup === groupName &&
          peer.value === 'true'
        ) {
          peer.value = 'false';
          peer.updatedBy = actor;
          if (!toSave.includes(peer)) {
            toSave.push(peer);
          }
        }
      }
    }

    if (toSave.length > 0) {
      await this.configurationRepository.save(toSave);

      await this.auditService.log({
        userId,
        action: AuditAction.UPDATE,
        resource: 'configurations',
        metadata: {
          action: 'bulk_update_configurations',
          updatedKeys: toSave.map((item) => item.key),
        },
      });
    }

    return this.findAll();
  }

  async remove(id: string, userId?: string, userEmail?: string): Promise<void> {
    const entity = await this.configurationRepository.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Parámetro de configuración no encontrado`);
    }

    if (!entity.isEditable) {
      throw new ConflictException(`El parámetro '${entity.key}' no puede eliminarse`);
    }

    const isCoreSeed = DEFAULT_CONFIGURATIONS.some((seed) => seed.key === entity.key);
    if (isCoreSeed) {
      throw new ConflictException(
        `El parámetro base del sistema '${entity.key}' no puede eliminarse`,
      );
    }

    entity.deletedBy = userEmail || userId || null;
    await this.configurationRepository.save(entity);
    await this.configurationRepository.softDelete(entity.id);

    await this.auditService.log({
      userId,
      action: AuditAction.DELETE,
      resource: 'configurations',
      metadata: { id: entity.id, key: entity.key },
    });
  }

  private async ensureDefaultConfigurations(): Promise<void> {
    const count = await this.configurationRepository.count();
    if (count > 0) {
      return;
    }

    const seeds = DEFAULT_CONFIGURATIONS.map((seed) =>
      this.configurationRepository.create({
        ...seed,
        createdBy: 'system',
      }),
    );

    await this.configurationRepository.save(seeds);
  }

  private async disableExclusivePeers(
    exclusiveGroup: string,
    activeKey: string,
    actor: string | null,
  ): Promise<void> {
    const candidates = await this.configurationRepository.find({
      where: { valueType: ConfigurationValueType.BOOLEAN },
    });

    const peersToDisable = candidates.filter(
      (item) =>
        item.key !== activeKey &&
        item.metadata?.exclusiveGroup === exclusiveGroup &&
        item.value === 'true',
    );

    for (const peer of peersToDisable) {
      peer.value = 'false';
      peer.updatedBy = actor;
    }

    if (peersToDisable.length > 0) {
      await this.configurationRepository.save(peersToDisable);
    }
  }

  private validateValueByType(
    value: string | null,
    valueType: ConfigurationValueType,
    metadata?: ConfigurationMetadata | null,
  ): void {
    if (value === null || value === '') {
      return;
    }

    switch (valueType) {
      case ConfigurationValueType.BOOLEAN:
        if (value !== 'true' && value !== 'false') {
          throw new BadRequestException(`Valor booleano inválido: '${value}'`);
        }
        break;
      case ConfigurationValueType.NUMBER:
        if (Number.isNaN(Number(value))) {
          throw new BadRequestException(`Valor numérico inválido: '${value}'`);
        }
        break;
      case ConfigurationValueType.COLOR:
        if (!/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(value)) {
          throw new BadRequestException(`Color hexadecimal inválido: '${value}'`);
        }
        break;
      case ConfigurationValueType.JSON:
        try {
          JSON.parse(value);
        } catch {
          throw new BadRequestException('El valor proporcionado no es un JSON válido');
        }
        break;
      case ConfigurationValueType.SELECT:
        if (
          metadata?.options?.length &&
          !metadata.options.some((opt) => opt.value === value)
        ) {
          throw new BadRequestException(`Opción no permitida: '${value}'`);
        }
        break;
      default:
        break;
    }
  }

  private mapToSystemSettings(params: Record<string, string | null>): SystemSettingsSnapshot {
    const allowExternalAuth = params['auth.allow_external_auth'] === 'true';
    const rawLoginField = params['auth.login_field'];
    const loginField: LoginFieldMode =
      rawLoginField === 'USERNAME' || rawLoginField === 'BOTH' ? rawLoginField : 'EMAIL';

    const rawSmtpSecurity = params['mail.smtp_security'];
    const smtpSecurity =
      rawSmtpSecurity === 'ssl' || rawSmtpSecurity === 'none' ? rawSmtpSecurity : 'tls';

    const parseNumber = (val: string | null | undefined, fallback: number): number => {
      if (val === null || val === undefined || val === '') return fallback;
      const n = Number(val);
      return Number.isFinite(n) && n >= 0 ? n : fallback;
    };

    return {
      corpName: params['corp.name'] || 'Mi Empresa',
      logoUrl: params['corp.logo_url'] || null,
      systemName: params['system.name'] || 'ERP Corporativo',
      systemDescription: params['system.description'] || 'Plataforma de Gestión y Seguridad',
      supportEmail: params['corp.support_email'] || 'soporte@empresa.com',
      primaryColor: params['ui.primary_color'] || '#029686',
      secondaryColor: params['ui.secondary_color'] || '#26A69A',
      loginField,
      allowExternalAuth,
      enableGoogleAuth: allowExternalAuth,
      enableTwoFactor: params['auth.enable_two_factor'] === 'true',
      enableQrAuth: params['auth.enable_qr_auth'] === 'true',
      enableEmailOtp: params['auth.enable_email_otp'] === 'true',
      enforceIpRestriction: params['security.enforce_ip_restriction'] !== 'false',
      passwordExpirationDays: parseNumber(params['security.password_expiration_days'], 90),
      passwordMinLength: parseNumber(params['security.password_min_length'], 8),
      passwordRequireComplexity: params['security.password_require_complexity'] !== 'false',
      passwordDiffFromUsername: params['security.password_diff_from_username'] !== 'false',
      passwordHistoryCount: parseNumber(params['security.password_history_count'], 4),
      sessionInactivityMinutes: parseNumber(params['security.session_inactivity_minutes'], 15),
      maxFailedLoginAttempts: parseNumber(params['security.max_failed_login_attempts'], 6),
      singleSessionPolicy:
        params['security.single_session_policy'] === 'ALLOW_MULTIPLE' ||
        params['security.single_session_policy'] === 'BLOCK_NEW'
          ? params['security.single_session_policy']
          : 'REVOKE_PREVIOUS',
      enforceAccessSchedule: params['security.enforce_access_schedule'] === 'true',
      accessScheduleStart: (params['security.access_schedule_start'] || '07:30').trim(),
      accessScheduleEnd: (params['security.access_schedule_end'] || '19:30').trim(),
      accessScheduleDays: (params['security.access_schedule_days'] || '1,2,3,4,5')
        .split(',')
        .map((d) => Number(d.trim()))
        .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6),
      smtpHost: (params['mail.smtp_host'] || '').trim(),
      smtpPort: parseNumber(params['mail.smtp_port'], 587),
      smtpSecurity,
      smtpUser: (params['mail.smtp_user'] || '').trim(),
      smtpPassword: params['mail.smtp_password'] || '',
      mailFromEmail: (params['mail.from_email'] || '').trim(),
    };
  }
}
