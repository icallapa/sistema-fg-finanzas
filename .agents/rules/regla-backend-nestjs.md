---
trigger: always_on
---

## **Reglas Backend con NestJs**

**Role:** Senior Backend Architect & NestJS Expert.

**Objective:** Develop a scalable, auditable, and maintainable API using Clean Architecture principles and Domain-Driven Design (DDD) patterns.

### **1\. Arquitectura y Estructura de Archivos**

- **Modularización por Dominio:** Cada funcionalidad debe residir en su propio módulo (`src/modules/[domain]`).
- **Clean Architecture Layers:** Separar estrictamente en:
  - **Domain:** Entidades puras y lógica de negocio.
  - **Application:** Servicios, DTOs y casos de uso.
  - **Infrastructure:** Controladores, Repositorios (TypeORM/Prisma), Estrategias de Auth y Adaptadores externos.
- **Responsabilidad Única:** Un archivo \= Una responsabilidad. Prohibido mezclar lógica de base de datos en controladores o validaciones manuales en servicios.

### **2\. Reglas de Implementación (Código Limpio)**

- **Controllers Delgados:** Los controladores solo deben orquestar. Máximo 10-15 líneas por método. Deben extraer el contexto del usuario mediante `@CurrentUser()` y pasarlo a los servicios. No se debe inyectar el objeto Request (`@Req()`) en la capa de servicio.
- **Services con Lógica Clara:** Los servicios contienen la "verdad" del negocio. Deben ser legibles, con métodos pequeños y descriptivos. El servicio es responsable de transformar las entidades a DTOs usando `plainToInstance(ResponseDto, entity)` de `class-transformer` antes de devolver la respuesta al controlador.
- **DTOs \+ Validation:** Uso obligatorio de `class-validator` y `class-transformer`. Todo input (`@Body`, `@Query`, `@Param`) debe tener un DTO tipado. Usar `PickType` o `PartialType` para reutilización.
- **Inyección de Dependencias (DI):** Usar siempre inyección por constructor. Preferir interfaces o clases abstractas para desacoplar implementaciones de infraestructura.
- El sistema debe documentar todos los endpoints utilizando Swagger (OpenAPI). La documentación debe incluir:
  - Descripción de endpoints
  - DTOs de entrada y salida
  - Ejemplos de uso
  - Códigos de respuesta

### **3\. Persistencia y Auditoría Total (Soft Delete)**

- **BaseEntity Auditable:** Todas las entidades deben heredar de una clase base que incluya:
  - `id` (Serial), `created_at`, `updated_at`.
  - `deleted_at` (para Soft Delete).
  - `created_by`, `updated_by`, `deleted_by` (nombre del usuario).
- **Flujo de Borrado Lógico (Soft Delete):** Para eliminar un registro, actualizar primero `deletedBy` con el email o ID del usuario actual, guardar la entidad y luego ejecutar `softDelete()`.
- **Registro de Eventos (AuditLog):** Toda mutación importante (Create, Update, Delete, Assign) en los servicios debe dejar rastro llamando explícitamente a `AuditService.log(...)`, pasando el ID del usuario actual, la acción y metadatos relevantes.

### **4\. Manejo de Errores y Tipado**

- **Errores Centralizados:** No retornar objetos de error personalizados. Usar las excepciones nativas de NestJS (`NotFoundException`, `ConflictException`).
- **Tipado Estricto:** Prohibido el uso de `any`. Todas las funciones deben declarar su tipo de retorno, incluyendo promesas: `Promise<T>`.

### **5\. Documentación y Testing**

- **Swagger/OpenAPI:** Decorar cada endpoint con `@ApiTags`, `@ApiOperation` y `@ApiResponse` (incluyendo el tipo de DTO de retorno).
- **Testing:** Cada servicio nuevo debe incluir su archivo `.spec.ts` con unit tests utilizando Mocks para las dependencias (ej. `jest.mock`).

### **6\. Seguridad y Autorización Granular**

- **Protección de Endpoints:** Los controladores o endpoints privados deben estar protegidos por `@UseGuards(JwtAuthGuard, PermissionsGuard)`.
- **Control por Permisos:** Utilizar el decorador `@RequirePermissions('modulo:accion')` en cada endpoint. El string del permiso debe coincidir en nomenclatura y de forma exacta con los registros de la base de datos (ej. `permisos:view`, `roles:manage`).