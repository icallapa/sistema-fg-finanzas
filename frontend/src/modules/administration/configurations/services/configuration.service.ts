import { apiClient } from '@/core/http/api.client';
import { BaseService } from '@/core/services/base.service';
import type {
  BulkUpdateConfigurationPayload,
  ConfigurationCategory,
  ConfigurationDto,
  ConfigurationItem,
  CreateConfigurationPayload,
  PublicConfiguration,
  PublicConfigurationDto,
  UpdateConfigurationPayload,
} from '@/models';
import {
  mapConfigurationItem,
  mapConfigurationList,
  mapPublicConfiguration,
} from '../mappers/configuration.mapper';

class ConfigurationService extends BaseService<
  ConfigurationDto,
  CreateConfigurationPayload,
  UpdateConfigurationPayload
> {
  constructor() {
    super('/configurations');
  }

  async getPublicConfiguration(): Promise<PublicConfiguration> {
    const response = await apiClient.get<PublicConfigurationDto>(`${this.basePath}/public`);
    return mapPublicConfiguration(response.data);
  }

  async getAllRows(category?: ConfigurationCategory): Promise<ConfigurationItem[]> {
    const response = await apiClient.get<ConfigurationDto[]>(this.basePath, {
      params: category ? { category } : undefined,
    });
    return mapConfigurationList(response.data);
  }

  async createRow(payload: CreateConfigurationPayload): Promise<ConfigurationItem> {
    const created = await this.create(payload);
    return mapConfigurationItem(created);
  }

  async patchRow(id: string, payload: UpdateConfigurationPayload): Promise<ConfigurationItem> {
    const response = await apiClient.patch<ConfigurationDto>(`${this.basePath}/${id}`, payload);
    return mapConfigurationItem(response.data);
  }

  async bulkUpdateRows(payload: BulkUpdateConfigurationPayload): Promise<ConfigurationItem[]> {
    const response = await apiClient.patch<ConfigurationDto[]>(`${this.basePath}/bulk`, payload);
    return mapConfigurationList(response.data);
  }

  async sendTestMail(toEmail: string): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>(`${this.basePath}/test-mail`, {
      toEmail,
    });
    return response.data;
  }
}

export const configurationService = new ConfigurationService();
