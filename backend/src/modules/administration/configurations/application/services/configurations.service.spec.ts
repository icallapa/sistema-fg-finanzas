import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigurationsService } from './configurations.service';
import { Configuration } from '../../domain/entities/configuration.entity';
import {
  ConfigurationCategory,
  ConfigurationValueType,
} from '../../domain/enums/configuration.enums';
import { AuditService } from '../../../audit/services/audit.service';

describe('ConfigurationsService', () => {
  let service: ConfigurationsService;

  const mockRepository = {
    count: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    softDelete: jest.fn(),
  };

  const mockAuditService = {
    log: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConfigurationsService,
        {
          provide: getRepositoryToken(Configuration),
          useValue: mockRepository,
        },
        {
          provide: AuditService,
          useValue: mockAuditService,
        },
      ],
    }).compile();

    service = module.get<ConfigurationsService>(ConfigurationsService);
  });

  describe('getPublicConfiguration', () => {
    it('should return mapped public settings and params map', async () => {
      mockRepository.count.mockResolvedValue(2);
      mockRepository.find.mockResolvedValue([
        {
          key: 'corp.name',
          value: 'Finanza Group S.R.L.',
          isPublic: true,
        },
        {
          key: 'auth.enable_two_factor',
          value: 'true',
          isPublic: true,
        },
        {
          key: 'auth.login_field',
          value: 'USERNAME',
          isPublic: true,
        },
      ]);

      const result = await service.getPublicConfiguration();

      expect(result.corpName).toBe('Finanza Group S.R.L.');
      expect(result.enableTwoFactor).toBe(true);
      expect(result.loginField).toBe('USERNAME');
      expect(result.enableGoogleAuth).toBe(false);
      expect(result.params['corp.name']).toBe('Finanza Group S.R.L.');
    });
  });

  describe('create', () => {
    it('should create a configuration row and log audit event', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      const createdEntity = {
        id: 'uuid-1',
        key: 'corp.website',
        value: 'https://finanza.bo',
        valueType: ConfigurationValueType.STRING,
        category: ConfigurationCategory.GENERAL,
        label: 'Sitio Web',
        description: null,
        isPublic: true,
        isEditable: true,
        displayOrder: 10,
        metadata: null,
      };
      mockRepository.create.mockReturnValue(createdEntity);
      mockRepository.save.mockResolvedValue(createdEntity);

      const res = await service.create(
        {
          key: 'corp.website',
          value: 'https://finanza.bo',
          valueType: ConfigurationValueType.STRING,
          category: ConfigurationCategory.GENERAL,
          label: 'Sitio Web',
          isPublic: true,
        },
        'user-1',
        'admin@empresa.com',
      );

      expect(res.key).toBe('corp.website');
      expect(mockAuditService.log).toHaveBeenCalledTimes(1);
    });

    it('should throw ConflictException if key already exists', async () => {
      mockRepository.findOne.mockResolvedValue({ id: 'uuid-1', key: 'corp.name' });

      await expect(
        service.create({
          key: 'corp.name',
          value: 'Otra',
          valueType: ConfigurationValueType.STRING,
          category: ConfigurationCategory.GENERAL,
          label: 'Nombre',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should throw BadRequestException on invalid hex color', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.create({
          key: 'ui.accent_color',
          value: 'not-a-color',
          valueType: ConfigurationValueType.COLOR,
          category: ConfigurationCategory.APPEARANCE,
          label: 'Color Acento',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('bulkUpdate', () => {
    it('should update changed rows and enforce exclusiveGroup rules', async () => {
      const twoFactorRow = {
        id: '1',
        key: 'auth.enable_two_factor',
        value: 'false',
        valueType: ConfigurationValueType.BOOLEAN,
        category: ConfigurationCategory.SECURITY,
        isEditable: true,
        metadata: { exclusiveGroup: 'auth_method' },
      } as Configuration;

      const qrRow = {
        id: '2',
        key: 'auth.enable_qr_auth',
        value: 'true',
        valueType: ConfigurationValueType.BOOLEAN,
        category: ConfigurationCategory.SECURITY,
        isEditable: true,
        metadata: { exclusiveGroup: 'auth_method' },
      } as Configuration;

      mockRepository.find.mockResolvedValue([twoFactorRow, qrRow]);
      mockRepository.count.mockResolvedValue(2);
      mockRepository.save.mockResolvedValue([twoFactorRow, qrRow]);

      await service.bulkUpdate(
        {
          items: [{ key: 'auth.enable_two_factor', value: 'true' }],
        },
        'user-1',
        'admin@empresa.com',
      );

      expect(twoFactorRow.value).toBe('true');
      expect(qrRow.value).toBe('false');
      expect(mockRepository.save).toHaveBeenCalled();
      expect(mockAuditService.log).toHaveBeenCalledTimes(1);
    });
  });

  describe('remove', () => {
    it('should soft delete custom configuration after setting deletedBy', async () => {
      const customEntity = {
        id: 'custom-uuid',
        key: 'custom.param',
        isEditable: true,
        deletedBy: null,
      } as Configuration;

      mockRepository.findOne.mockResolvedValue(customEntity);
      mockRepository.save.mockResolvedValue(customEntity);
      mockRepository.softDelete.mockResolvedValue({ affected: 1 });

      await service.remove('custom-uuid', 'user-1', 'admin@empresa.com');

      expect(customEntity.deletedBy).toBe('admin@empresa.com');
      expect(mockRepository.save).toHaveBeenCalledWith(customEntity);
      expect(mockRepository.softDelete).toHaveBeenCalledWith('custom-uuid');
      expect(mockAuditService.log).toHaveBeenCalledTimes(1);
    });

    it('should throw NotFoundException when id does not exist', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('missing-id')).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException when attempting to delete core seed key', async () => {
      mockRepository.findOne.mockResolvedValue({
        id: 'core-id',
        key: 'corp.name',
        isEditable: true,
      });

      await expect(service.remove('core-id')).rejects.toThrow(ConflictException);
    });
  });
});
