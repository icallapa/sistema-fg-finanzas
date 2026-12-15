import { BaseService } from '@/core/services/base.service';
import { apiClient } from '@/core/http/api.client';
import type { Branch, CreateBranchRequest, UpdateBranchRequest } from '@/models';

class BranchService extends BaseService<Branch, CreateBranchRequest, UpdateBranchRequest> {
  constructor() {
    super('/branches');
  }

  async getActive(): Promise<Branch[]> {
    const response = await apiClient.get<Branch[]>(`${this.basePath}/active`);
    return response.data;
  }

  async update(id: string, data: UpdateBranchRequest): Promise<Branch> {
    const response = await apiClient.patch<Branch>(`${this.basePath}/${id}`, data);
    return response.data;
  }
}

export const branchService = new BranchService();
