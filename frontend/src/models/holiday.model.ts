import type { BaseEntity } from './base.model';
import type { Branch } from './branch.model';

export type HolidayScope = 'NATIONAL' | 'BRANCH';

export interface Holiday extends BaseEntity {
  holidayDate: string;
  name: string;
  description?: string | null;
  scope: HolidayScope;
  branchId?: string | null;
  branch?: Branch | null;
  isRecurring: boolean;
  isActive: boolean;
}

export interface CreateHolidayRequest {
  holidayDate: string;
  name: string;
  description?: string | null;
  scope?: HolidayScope;
  branchId?: string | null;
  isRecurring?: boolean;
  isActive?: boolean;
}

export type UpdateHolidayRequest = Partial<CreateHolidayRequest>;
