import { BaseService } from '@/core/services/base.service';
import { apiClient } from '@/core/http/api.client';
import type { CreateHolidayRequest, Holiday, UpdateHolidayRequest } from '@/models';

class HolidayService extends BaseService<Holiday, CreateHolidayRequest, UpdateHolidayRequest> {
  constructor() {
    super('/holidays');
  }

  async update(id: string, data: UpdateHolidayRequest): Promise<Holiday> {
    const response = await apiClient.patch<Holiday>(`${this.basePath}/${id}`, data);
    return response.data;
  }
}

export const holidayService = new HolidayService();
