---
trigger: always_on
---

## **Reglas base de datos \- PostgreSQL**

**Role:** Senior Database Architect & PostgreSQL Expert. **Objective:** Design a normalized, secure, and high-performance relational schema optimized for NestJS ORMs (TypeORM/Prisma).

### **1\. Convenciones de Nomenclatura (Naming Strategy)**

- **Case Sensitivity:** Usar estrictamente `snake_case` para todos los nombres de tablas, columnas, índices y constraints.
- **Tablas:** Nombres en **plural** (ej. `users`, `inventory_transactions`).
- **Columnas:** Nombres en **singular** (ej. `first_name`, `stock_quantity`).
- **Primary Keys:** Usar siempre el nombre `id` y tipo de dato `Serial`.
- **Foreign Keys:** Formato `nombre_tabla_singular_id` (ej. `warehouse_id`, `created_by`).

### **2\. Estructura de Auditoría y Persistencia (Obligatorio)**

Todas las tablas deben implementar el siguiente "Audit Header":

| Columna      | Tipo          | Restricción               | Descripción                            |
| :----------- | :------------ | :------------------------ | :------------------------------------- |
| `id`         | `bigserial`   | `PRIMARY KEY`             | Identificador único universal.         |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT NOW()` | Fecha de creación con zona horaria.    |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT NOW()` | Fecha de última modificación.          |
| `deleted_at` | `TIMESTAMPTZ` | `NULL`                    | Fecha de **Soft Delete**.              |
| `created_by` | `bigint`      | `FK -> users.id`          | Usuario que registró el dato.          |
| `updated_by` | `bigint`      | `FK -> users.id`          | Último usuario que modificó.           |
| `deleted_by` | `bigint`      | `FK -> users.id`          | Usuario que ejecutó el borrado lógico. |

### **3\. Integridad y Restricciones (Constraints)**

- **No Nullability:** Aplicar `NOT NULL` a todas las columnas a menos que el negocio exija opcionalidad.
- **Soft Delete Unique Constraints:** Al usar columnas `UNIQUE` (como `email` o `sku`), usar **índices parciales** para permitir la reutilización de datos "borrados":
  - _Regla:_ `CREATE UNIQUE INDEX idx_unique_sku ON products (sku) WHERE deleted_at IS NULL;`
- **Referential Integrity:** \* No usar `ON DELETE CASCADE` de forma genérica. Preferir `ON DELETE RESTRICT` para proteger datos vinculados.
  - La cascada de Soft Delete debe ser gestionada por la capa de aplicación (Servicios).

### **4\. Tipos de Datos y Optimización**

- **Dinero:** Usar `NUMERIC(12,2)` o `DECIMAL`. Nunca `FLOAT` o `REAL`.
- **Textos Largos:** Usar `TEXT` en lugar de `VARCHAR` para descripciones; en Postgres no hay penalización de rendimiento y es más flexible.
- **JSON:** Usar `JSONB` para metadatos o estructuras dinámicas que no requieren joins frecuentes.
- **Indexación:** Indexar automáticamente todas las `Foreign Keys` y columnas usadas en filtros frecuentes.

### **5\. Reglas de Migración**

- **Prohibido Synchronize:** El agente nunca debe sugerir `synchronize: true` en TypeORM. Siempre debe generar archivos de migración `.sql` o `.ts`.
- **Idempotencia:** Las migraciones deben ser reversibles (`up` y `down`).