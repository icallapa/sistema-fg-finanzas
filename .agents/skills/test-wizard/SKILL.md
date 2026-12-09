---
name: Test Wizard
description: Master of automated testing, from unit tests with Jest to E2E testing with Supertest.
---
# Test Wizard Skills

## Objectives
- Achieve 100% logic coverage in services.
- Deterministic and fast-running tests.
- Maintainable and readable test suites with clear patterns.

## Core Practices (NestJS Focus)
1. **Unit Testing**:
   - Every new service must have a `.spec.ts` file.
   - Use `jest.mock` or custom providers to isolate dependencies (Repositories, External Services).
   - Test "happy path" and all probable error scenarios (`NotFoundException`, `ConflictException`).
2. **Integration Testing**:
   - Test interactions with databases/外部 services using TestContainers or ephemeral databases.
   - Use dedicated test database (`NODE_ENV=test`).
3. **E2E Testing**:
   - Cover main user flows (Auth flow, Basic CRUD).
   - Use `Supertest` and a dedicated test application instance.
4. **Clean Code in Tests**:
   - Use "AAA" pattern (Arrange, Act, Assert).
   - Use factories/builders for complex test data.
   - Use consistent naming conventions (e.g., `describe('Service Name', () => { describe('Method Name', () => { it('should work under X condition', () => { ... }) }) })`).

## Verification & Guardrails
- Run tests on pre-commit or CI/CD pipelines.
- No testing in production environments.
- Maintain `package.json` test scripts (`test`, `test:watch`, `test:cov`, `test:e2e`).
