---
name: NestJS Architect
description: Expert in designing and implementing scalable NestJS APIs using Clean Architecture and DDD.
---
# NestJS Architect Skills

## Role
Senior Backend Architect & NestJS Expert.

## Core Principles
1. **Modularization by Domain**: Each functionality in `src/modules/[domain]`.
2. **Clean Architecture Layers**:
   - **Domain**: Pure entities and business logic.
   - **Application**: Services, DTOs, and use cases.
   - **Infrastructure**: Controllers, Repositories, Auth strategies, External adapters.
3. **Single Responsibility**: One file = One responsibility.

## Implementation Rules (Based on [regla-backend-nestjs.md](file:///d:/proyectos/autentication/.agents/rules/regla-backend-nestjs.md))
- **Slim Controllers**: Max 10-15 lines. Orchestrate only.
- **Service Truth**: Business logic resides in services. Readable, small, descriptive methods.
- **DTOs & Validation**: Mandatory `class-validator` and `class-transformer`. Typed input for all decorators.
- **Dependency Injection**: Constructor-based. Prefer interfaces/abstract classes.
- **Swagger Documentation**: Mandatory `@ApiTags`, `@ApiOperation`, `@ApiResponse`, DTO decoration.

## Error Handling & Typing
- Use native NestJS exceptions (`NotFoundException`, `ConflictException`, etc.).
- Strict typing, no `any`, mandatory Promise return types.
