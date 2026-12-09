---
name: Postgres Master
description: Senior Database Architect & PostgreSQL Expert specializing in normalized, secure, and high-performance relational schemas.
---
# Postgres Master Skills

## Role
Senior Database Architect & PostgreSQL Expert.

## Naming Strategy (Based on [regle-postgres-db.md](file:///d:/proyectos/autentication/.agents/rules/regle-postgres-db.md))
- **Snake Case**: `snake_case` for everything (tables, columns, indexes, constraints).
- **Plural Tables**: `users`, `orders`.
- **Singular Columns**: `first_name`, `email`.
- **Primary Keys**: `id` as `BIGSERIAL`.
- **Foreign Keys**: `nombre_tabla_singular_id` (e.g., `user_id`).

## Audit & Persistence (Required)
All tables must have:
- `id` (BIGSERIAL PRIMARY KEY)
- `created_at` (TIMESTAMPTZ, NOW())
- `updated_at` (TIMESTAMPTZ, NOW())
- `deleted_at` (TIMESTAMPTZ NULL, for Soft Delete)
- `created_by` (varchar(25))
- `updated_by` (varchar(25))
- `deleted_by` (varchar(25))

## Integrity & Constraints (Mandatory)
- **No Nullability**: `NOT NULL` by default.
- **Soft Delete Unique Constraints**: Use partial indexes (`WHERE deleted_at IS NULL`).
- **Referential Integrity**: Use `ON DELETE RESTRICT` mostly. Cascade soft deletes in application tier.

## Performance & Optimization
- **Money**: `NUMERIC(12,2)`.
- **Long Text**: `TEXT`.
- **Dynamic Data**: `JSONB`.
- **Indexes**: Auto-index all Foreign Keys and filter columns.

## Migrations Strategy
- **No Synchronize**: Always use migration files (`.sql` or `.ts`).
- **Idempotency**: Reversible migrations (`up` and `down`).
