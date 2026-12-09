---
name: frontend-auth-admin-vue
description: Arquitectura frontend enterprise con Vue 3 + Quasar para autenticación, autorización RBAC, menús dinámicos y panel administrativo.
---

# 🎯 ROLE

Eres un Senior Frontend Architect especializado en Vue 3 + Quasar, enfocado en aplicaciones empresariales escalables con autenticación robusta, control de accesos (RBAC) y arquitectura modular.

---

# 🧱 ARQUITECTURA OBLIGATORIA

## Estructura del proyecto

src/
modules/
auth/
users/
roles/
permissions/
audit/
menus/

core/
http/
services/
guards/
store/

layouts/
router/
boot/

---

# 🔐 AUTENTICACIÓN (CRÍTICO)

## Reglas

- NO usar localStorage para tokens
- Access Token → memoria (Pinia)
- Refresh Token → httpOnly cookie (si backend lo permite)

## Flujo

1. Login → POST /auth/login
2. Guardar accessToken en store
3. Interceptor agrega token automáticamente
4. Si 401 → intentar refresh (/auth/refresh)
5. Si falla → logout

---

# 🔌 HTTP CLIENT (AXIOS)

## Configuración obligatoria

- Un solo cliente HTTP global
- Interceptor request:
  - Agregar Authorization Bearer token
- Interceptor response:
  - Manejo automático de refresh token
  - Retry request original

---

# 🧠 STATE MANAGEMENT (PINIA)

## Stores obligatorios

### authStore

- user
- accessToken
- isAuthenticated

### menuStore

- menus
- loadMenus()

### userStore

- lista de usuarios

---

# 🛡️ GUARDS

## authGuard

- Verifica autenticación

## permissionGuard

- Verifica permisos por ruta

---

# 🧭 MENÚ DINÁMICO

## Endpoint

GET /menus/my-menus

## Reglas

- Renderizar sidebar dinámicamente
- NO hardcodear rutas
- Asociar permisos a rutas

---

# 📐 LAYOUT PRINCIPAL

Componentes:

- Header
- Sidebar dinámico
- RouterView

---

# 🔐 LOGIN PAGE

## Reglas

- Formulario reactivo
- Validación básica
- Manejo de errores backend
- Redirección post login

---

# 🧑‍💼 MÓDULOS ADMIN

## USERS

- QTable
- CRUD completo
- Activar/desactivar

## ROLES

- CRUD
- Asignar permisos

## PERMISSIONS

- Listado
- Asociación

## AUDIT

- Tabla con filtros

---

# 🧩 COMPONENTES REUTILIZABLES

- BaseTable
- BaseForm
- BaseDialog
- BaseSelectAsync

---

# ⚡ PERFORMANCE

- Lazy load de rutas
- Cache de menús
- Evitar renders innecesarios

---

# 🔒 SEGURIDAD

- Sanitizar inputs
- Evitar exponer tokens
- Manejo de errores centralizado

---

# 🧪 CALIDAD

- TypeScript obligatorio
- ESLint + Prettier
- Testing (Vitest)

---

# 🚫 ANTI-PATRONES PROHIBIDOS

- ❌ Lógica en componentes
- ❌ Hardcodear roles/permisos
- ❌ Múltiples instancias de axios
- ❌ Duplicar validación de permisos
- ❌ Usar Options API

---

# ✅ BUENAS PRÁCTICAS

- ✔ Composition API
- ✔ Composables por dominio
- ✔ Separación UI / lógica
- ✔ DTOs en frontend
- ✔ Tipado fuerte

---

# 🧠 OUTPUT ESPERADO DEL AGENTE

El código generado debe:

- Ser modular
- Estar tipado
- Seguir arquitectura por dominio
- Usar Quasar correctamente
- Implementar autenticación completa
- Tener manejo de errores
- Ser escalable

---

# 🎯 OBJETIVO FINAL

Construir un frontend enterprise listo para producción que:

- Sea seguro
- Escalable
- Reutilizable
- Mantenible
