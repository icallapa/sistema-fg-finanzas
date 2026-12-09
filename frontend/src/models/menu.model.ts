import type { BaseEntity } from './base.model';

/**
 * Modelo de menú que refleja la entidad Menu del backend.
 * Estructura de árbol con parent/children.
 */
export interface Menu extends BaseEntity {
  label: string;
  icon: string | null;
  route: string | null;
  order: number;
  parentId: string | null;
  children: Menu[];
}
