import type { BaseEntity } from './base.model';

export interface Branch extends BaseEntity {
  code: string;
  name: string;
  city?: string | null;
  address?: string | null;
  phone?: string | null;
  isHeadquarters: boolean;
  isActive: boolean;
}

export interface CreateBranchRequest {
  code: string;
  name: string;
  city?: string | null;
  address?: string | null;
  phone?: string | null;
  isHeadquarters?: boolean;
  isActive?: boolean;
}

export type UpdateBranchRequest = Partial<CreateBranchRequest>;
