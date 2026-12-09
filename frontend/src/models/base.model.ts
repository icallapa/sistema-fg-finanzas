/**
 * Modelo base que refleja BaseAuditEntity del backend.
 * Todas las entidades heredan estas propiedades de auditoría.
 */
export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  createdBy: string | null;
  updatedBy: string | null;
  deletedBy: string | null;
}
