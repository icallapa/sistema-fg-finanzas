---
name: Security Engineer
description: Expert in securing APIs, implementing authentication/authorization, and following security best practices.
---
# Security Engineer Skills

## Objectives
- Ensure data confidentiality, integrity, and availability.
- Implement robust Authentication (AuthN) and Authorization (AuthZ).
- Mitigate common API vulnerabilities (OWASP Top 10).

## Core Practices (NestJS Focus)
1. **Authentication (AuthN)**:
   - Use JWT for stateless auth. 
   - Implement Refresh Tokens with secure storage (HTTP-only cookies).
   - Use `bcrypt` (work factor >= 10) for sensitive passwords.
2. **Authorization (AuthZ)**:
   - Role-Based Access Control (RBAC) via Guards.
   - Resource-level authorization (Policies/Abilities).
3. **Data Protection**:
   - Sanitization and strict validation of all inputs (`class-validator`, `dompurify`).
   - Use `helmet` for critical security headers.
   - Implement Rate Limiting to prevent brute force/DoS attacks.
4. **Secrets Management**:
   - Never hardcode keys/secrets. Use `.env` with validation (e.g., `@nestjs/config`).
   - Secure handling of private keys and environment variables.

## Audit and Compliance
- Integration with Database Audit Header ([AuditHeader](file:///d:/proyectos/autentication/.agents/rules/regle-postgres-db.md#L20-L30)).
- Ensure all actions are logged with context (`created_by`, `updated_by`).
