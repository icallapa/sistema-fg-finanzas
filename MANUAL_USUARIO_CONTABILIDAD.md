# MANUAL DE USUARIO — MÓDULO DE CONTABILIDAD
**Sistema FG Finanzas (Contabilidad Financiera Multimoneda)**

---

## Tabla de Contenido

1. [Introducción y Alcance](#1-introducción-y-alcance)
2. [Acceso, Seguridad y Permisos](#2-acceso-seguridad-y-permisos)
3. [Estructura del Menú de Contabilidad](#3-estructura-del-menú-de-contabilidad)
4. [Plan de Cuentas (`/accounting/accounts`)](#4-plan-de-cuentas-accountingaccounts)
   - 4.1 Estructura Jerárquica de 5 Niveles (`1-1-1-2-2`)
   - 4.2 Crear, Editar y Eliminar Cuentas
   - 4.3 Importar y Exportar el Plan de Cuentas en Excel (`.xlsx`)
5. [Monedas y Tipos de Cambio (`/accounting/currencies`)](#5-monedas-y-tipos-de-cambio-accountingcurrencies)
6. [Gestiones y Períodos Contables (`/accounting/fiscal-years`)](#6-gestiones-y-períodos-contables-accountingfiscal-years)
7. [Parámetros Contables (`/accounting/parameters`)](#7-parámetros-contables-accountingparameters)
   - 7.1 Tipos de Comprobante
   - 7.2 Tipos y Conceptos de Análisis Adicional
8. [Comprobantes Contables (`/accounting/vouchers`)](#8-comprobantes-contables-accountingvouchers)
   - 8.1 Crear y Editar Comprobantes (Bimoneda y Partida Doble)
   - 8.2 Contabilización y Control Maker-Checker (Supervisión)
   - 8.3 Anulación Inmutable con Contra-Asiento Automático
   - 8.4 Control de Correlatividad
9. [Plantillas Automáticas (`/accounting/templates`)](#9-plantillas-automáticas-accountingtemplates)
10. [Libros Contables (`/accounting/books`)](#10-libros-contables-accountingbooks)
    - 10.1 Libro Diario
    - 10.2 Libro Mayor
11. [Estados Financieros (`/accounting/statements`)](#11-estados-financieros-accountingstatements)
    - 11.1 Balance de Sumas y Saldos
    - 11.2 Balance General
    - 11.3 Estado de Resultados
    - 11.4 Cuentas de Orden y Contingentes
12. [Procesos Especiales y Cierres Contables (`/accounting/processes`)](#12-procesos-especiales-y-cierres-contables-accountingprocesses)
    - 12.1 Rangos de Revalúo
    - 12.2 Ejecutar Revalúo / AITB / UFV
    - 12.3 Cierre de Gestión Anual
13. [Flujo Operativo Recomendado (Paso a Paso)](#13-flujo-operativo-recomendado-paso-a-paso)
14. [Preguntas Frecuentes y Mensajes de Validación](#14-preguntas-frecuentes-y-mensajes-de-validación)

---

## 1. Introducción y Alcance

El **Módulo de Contabilidad** de **Sistema FG Finanzas** permite gestionar la contabilidad integral de la entidad financiera en **doble moneda (BOB y USD)**, con control multi-agencia, trazabilidad total de auditoría y cumplimiento de normas contables bancarias y financieras.

Entre sus capacidades principales se incluyen:
- Plan de Cuentas jerárquico de 5 niveles (`1-1-1-2-2`) con importación/exportación masiva en Excel.
- Administración de monedas (BOB, USD, UFV) y cotizaciones diarias (oficial, compra y venta).
- Control estricto de gestiones anuales y 12 períodos mensuales con bloqueo de contabilización en meses cerrados.
- Registro de comprobantes bimoneda con validación automática de partida doble, flujo **Maker-Checker** cuando se exceden límites de usuario y anulación inmutable mediante **contra-asiento automático**.
- Plantillas de asientos automáticos para integración con módulos operativos (**Cajas**, **Créditos**, **Ahorros**, **DPF**).
- Generación en tiempo real y exportación a Excel de **Libro Diario**, **Libro Mayor**, **Sumas y Saldos**, **Balance General**, **Estado de Resultados** y **Cuentas de Orden/Contingentes** (consolidado o por agencia, configurable de nivel 1 a 5).
- Procesos automáticos de **Revalúo / AITB / UFV** y **Cierre de Gestión Anual** con cálculo de **Reserva Legal**.

---

## 2. Acceso, Seguridad y Permisos

El acceso a cada pantalla y botón de acción del módulo está protegido mediante **control de acceso basado en roles y permisos (RBAC)**. Todas las operaciones quedan registradas en el historial de auditoría (`AuditLog`) con usuario, fecha y detalle de la acción.

### Tabla de Permisos del Módulo

| Permiso | Descripción | Acciones Habilitadas |
| :--- | :--- | :--- |
| `contabilidad:view` | Consulta general | Ver Plan de Cuentas, Monedas, Gestiones, Parámetros, Comprobantes, Plantillas y Procesos. |
| `contabilidad:manage_accounts` | Gestión de Plan de Cuentas | Crear, editar, importar Excel y eliminar cuentas contables. |
| `contabilidad:manage_currencies` | Gestión de Monedas y T/C | Administrar monedas y registrar tipos de cambio diarios (USD, UFV). |
| `contabilidad:manage_periods` | Gestión de Períodos | Crear gestiones anuales, cerrar y reabrir períodos mensuales. |
| `contabilidad:manage_parameters` | Gestión de Parámetros | Administrar Tipos de Comprobante, Análisis Adicional y Plantillas Automáticas. |
| `contabilidad:create_voucher` | Creación de Comprobantes | Crear y editar comprobantes en estado **Borrador**. |
| `contabilidad:post_voucher` | Contabilización | Contabilizar comprobantes (o enviarlos a aprobación Maker-Checker si exceden límite). |
| `contabilidad:void_voucher` | Anulación | Anular comprobantes contabilizados generando automáticamente el contra-asiento. |
| `contabilidad:view_reports` | Libros y Estados Financieros | Consultar y exportar a Excel Libros Contables y Estados Financieros. |
| `contabilidad:run_processes` | Procesos Especiales | Configurar rangos de revalúo, ejecutar Revalúo/AITB/UFV y Cierre de Gestión Anual. |

---

## 3. Estructura del Menú de Contabilidad

En la barra lateral izquierda, bajo el menú padre **Contabilidad**, encontrará las siguientes 9 opciones ordenadas según el ciclo contable:

| # | Submenú | Ruta | Propósito |
| :-: | :--- | :--- | :--- |
| 1 | **Plan de Cuentas** | `/accounting/accounts` | Árbol jerárquico de cuentas (niveles 1 a 5), importación y exportación Excel. |
| 2 | **Monedas y T/C** | `/accounting/currencies` | Catálogo de monedas y registro diario de tipos de cambio y UFV. |
| 3 | **Gestiones y Períodos** | `/accounting/fiscal-years` | Gestión anual y control de apertura/cierre de los 12 meses. |
| 4 | **Parámetros Contables** | `/accounting/parameters` | Tipos de comprobante y catálogos de Análisis Adicional. |
| 5 | **Comprobantes** | `/accounting/vouchers` | Registro diario bimoneda, contabilización, anulación y correlatividad. |
| 6 | **Plantillas Automáticas** | `/accounting/templates` | Mapeo de operaciones de Cajas/Créditos a asientos contables automáticos. |
| 7 | **Libros Contables** | `/accounting/books` | Libro Diario y Libro Mayor (saldo anterior y saldo acumulado). |
| 8 | **Estados Financieros** | `/accounting/statements` | Sumas y Saldos, Balance General, Estado de Resultados y Orden/Contingentes. |
| 9 | **Procesos y Cierres** | `/accounting/processes` | Rangos de revalúo, ejecución de Revalúo/AITB/UFV y Cierre de Gestión Anual. |

---

## 4. Plan de Cuentas (`/accounting/accounts`)

### 4.1 Estructura Jerárquica de 5 Niveles (`1-1-1-2-2`)

El sistema valida automáticamente la longitud y jerarquía de cada código de cuenta siguiendo el formato oficial de **5 niveles**:

| Nivel | Longitud del Código | Ejemplo | Tipo Recomendado | Descripción |
| :-: | :-: | :--- | :--- | :--- |
| **Nivel 1** | 1 dígito | `1` | `TITLE` (Título) | Grupo principal (Activo, Pasivo, Patrimonio, Gastos, Ingresos, Contingentes, Orden). |
| **Nivel 2** | 2 dígitos | `11` | `TITLE` (Título) | Subgrupo (ej. `ACTIVO CORRIENTE`). |
| **Nivel 3** | 3 dígitos | `111` | `TITLE` (Título) | Rubro (ej. `ACTIVO DISPONIBLE`). |
| **Nivel 4** | 5 dígitos | `11101` | `TITLE` (Título) | Cuenta mayor (ej. `CAJA`). |
| **Nivel 5** | 7 dígitos | `1110101` | `MOVEMENT` (Movimiento) | Subcuenta imputable (ej. `Caja Moneda Nacional`). |

> **Reglas automáticas del Plan de Cuentas:**
> - El **grupo contable** y la **naturaleza (Deudora / Acreedora)** se determinan automáticamente según el primer dígito:
>   - `1` Activo (Deudora), `2` Pasivo (Acreedora), `3` Patrimonio (Acreedora), `4` Gastos (Deudora), `5` Ingresos (Acreedora), `6` Contingentes Deudoras, `7` Contingentes Acreedoras, `8` Orden Deudoras, `9` Orden Acreedoras.
> - Para crear una cuenta de nivel 2 a 5, **su cuenta padre debe existir previamente** y ser de tipo `TITLE`.
> - Solo las cuentas de tipo **`MOVEMENT`** (Movimiento) pueden recibir imputaciones en comprobantes.

### 4.2 Crear, Editar y Eliminar Cuentas

1. Haga clic en **Nueva Cuenta** (requiere permiso `contabilidad:manage_accounts`).
2. Complete los campos:
   - **Código:** Respetando la longitud del nivel (`1`, `2`, `3`, `5` o `7` caracteres).
   - **Nombre:** Descripción oficial de la cuenta.
   - **Tipo:** `TITLE` (agrupadora) o `MOVEMENT` (imputable).
   - **Moneda:** `BOB`, `USD`, `UFV` o `MULTI`.
   - **¿Es Revaluable?:** Marque esta opción para cuentas sujetas al proceso de Revalúo / AITB / UFV.
   - **¿Requiere Análisis Adicional?:** Si se activa, seleccione el **Tipo de Análisis**; todo comprobante que use esta cuenta exigirá un concepto de análisis.
3. Haga clic en **Guardar**.
4. Para editar o eliminar una cuenta, utilice los íconos de acción en la fila correspondiente. *Nota: No es posible eliminar una cuenta que tenga subcuentas activas o movimientos contabilizados.*

### 4.3 Importar y Exportar el Plan de Cuentas en Excel (`.xlsx`)

- **Exportar Excel:** Descarga el catálogo completo en formato `.xlsx` respetando el orden jerárquico.
- **Importar Excel:** Permite cargar masivamente cuentas desde un archivo `.xlsx`. El sistema procesa las filas por nivel (de menor a mayor longitud), crea las cuentas nuevas, actualiza las existentes y reporta cualquier fila con error sin detener la carga válida.

---

## 5. Monedas y Tipos de Cambio (`/accounting/currencies`)

Esta pantalla gestiona las monedas del sistema y su histórico de cotizaciones diarias. Por defecto vienen precargadas:
- **BOB** — Bolivianos (`Bs.`, moneda base).
- **USD** — Dólares Americanos (`$us`).
- **UFV** — Unidad de Fomento de Vivienda (`UFV`).

### Registrar Tipo de Cambio Diario
1. Seleccione la pestaña **Tipos de Cambio** (o sección de cotizaciones).
2. Haga clic en **Registrar Cotización** (permiso `contabilidad:manage_currencies`).
3. Ingrese:
   - **Moneda:** `USD` o `UFV`.
   - **Fecha:** Fecha de vigencia de la cotización.
   - **T/C Oficial:** Cotización oficial utilizada por defecto en comprobantes y reportes.
   - **T/C Compra / T/C Venta:** Cotizaciones referenciales para operaciones cambiarias.
4. Guarde el registro. El último tipo de cambio vigente se precargará automáticamente al crear comprobantes.

---

## 6. Gestiones y Períodos Contables (`/accounting/fiscal-years`)

Controla el calendario contable de la institución. Cada **Gestión Contable** (ej. `Gestión 2026`, del `01/01/2026` al `31/12/2026`) genera automáticamente sus **12 períodos mensuales** (Enero a Diciembre).

### Estados de una Gestión y sus Períodos
- **Gestión `OPEN` (Abierta) / `CLOSED` (Cerrada):** Una gestión cerrada (mediante el proceso de Cierre de Gestión Anual) bloquea definitivamente nuevos asientos.
- **Período Mensual `OPEN` (Abierto) / `CLOSED` (Cerrado) / `REOPENED` (Reabierto):**
  - Para **Cerrar un Mes**, haga clic en el botón de cierre del período correspondiente (permiso `contabilidad:manage_periods`). Ningún usuario podrá crear, editar ni contabilizar comprobantes con fecha dentro de un mes cerrado.
  - Si se requiere regularizar un asiento excepcionalmente, un usuario autorizado puede **Reabrir** el período (`REOPENED`), dejando registro en auditoría.

---

## 7. Parámetros Contables (`/accounting/parameters`)

### 7.1 Tipos de Comprobante
Define las series de comprobantes y su modalidad de numeración correlativa:
- **Modalidad `MONTHLY` (Mensual):** La numeración se reinicia cada mes (ej. `ING-202612-00001`).
- **Modalidad `ANNUAL` (Anual):** La numeración es continua durante toda la gestión (ej. `APE-2026-00001`).

Tipos precargados por defecto: `ING` (Ingreso), `EGR` (Egreso), `TRA` (Traspaso), `AJU` (Ajuste), `APE` (Apertura) y `CIE` (Cierre).

### 7.2 Tipos y Conceptos de Análisis Adicional
Permite clasificar movimientos contables a un nivel auxiliar (por ejemplo: *Centros de Costo*, *Proyectos*, *Proveedores*, *Entidades Financieras*).
1. Cree primero el **Tipo de Análisis** (ej. `CC` — Centros de Costo).
2. Agregue los **Conceptos** asociados (ej. `CC-01 Administración`, `CC-02 Operaciones`).
3. Vincule el Tipo de Análisis a las cuentas del Plan de Cuentas que lo requieran.

---

## 8. Comprobantes Contables (`/accounting/vouchers`)

Es el núcleo transaccional de Contabilidad. Permite listar, filtrar por **Estado**, **Tipo de Comprobante** y **Rango de Fechas**, crear, editar, contabilizar y anular asientos.

### 8.1 Crear y Editar Comprobantes (Bimoneda y Partida Doble)

1. Haga clic en **Agregar** (`+`) para abrir el formulario de nuevo comprobante (permiso `contabilidad:create_voucher`).
2. Complete la **Cabecera**:
   - **Tipo de Comprobante:** Ej. `ING`, `EGR`, `TRA`, `AJU`.
   - **Fecha Contable:** Debe pertenecer a un **período contable abierto**.
   - **Agencia:** Se sugiere la agencia del usuario; puede seleccionarse otra si corresponde.
   - **Moneda y Tipo de Cambio:** Por defecto `BOB` con el T/C oficial vigente.
   - **Beneficiario / Documento Referencia:** Datos opcionales de respaldo.
   - **Glosa General:** Descripción obligatoria del asiento.
3. Agregue las **Líneas del Asiento** (mínimo 2 líneas):
   - Seleccione una **Cuenta de Movimiento** (`MOVEMENT`). Si la cuenta exige Análisis Adicional, el sistema solicitará seleccionar el **Concepto**.
   - Ingrese el importe en **Debe (Bs)** o **Haber (Bs)** (nunca ambos en la misma línea). El equivalente en **USD** se calcula automáticamente según el Tipo de Cambio.
   - Verifique el indicador de **Cuadre (Diferencia = 0.00)** al pie del formulario.
4. Elija cómo guardar:
   - **Guardar como Borrador (`DRAFT`):** Permite editar posteriormente antes de impactar los libros contables.
   - **Guardar y Contabilizar:** Valida la partida doble e intenta contabilizar inmediatamente.

### 8.2 Contabilización y Control Maker-Checker (Supervisión)

- Al contabilizar un comprobante (`contabilidad:post_voucher`), el sistema verifica:
  1. Que el período contable siga abierto.
  2. Que el asiento tenga al menos 2 líneas y esté estrictamente cuadrado (`Total Debe = Total Haber` en BOB y USD).
  3. **Control de Límites (Maker-Checker):** Si el monto total del comprobante excede el límite operativo diario configurado para el usuario, el comprobante pasa a estado **`PENDING_APPROVAL` (Pendiente de Supervisor)** y genera automáticamente una solicitud en el módulo de **Autorizaciones** (`/authorizations`). Una vez aprobada por un supervisor, el comprobante queda **`POSTED` (Contabilizado)**.

### 8.3 Anulación Inmutable con Contra-Asiento Automático

Por normativa de auditoría financiera, **ningún comprobante contabilizado se elimina físicamente**.
1. En la fila del comprobante `POSTED`, haga clic en el botón **Anular** (permiso `contabilidad:void_voucher`).
2. Ingrese el **motivo de anulación** obligatorio.
3. El sistema marcará el comprobante original como **`VOIDED` (Anulado)** y generará automáticamente un **comprobante de reversión (contra-asiento)** contabilizado con los importes invertidos (Debe ↔ Haber), preservando la integridad histórica de los libros.

### 8.4 Control de Correlatividad

Haga clic en el botón **Control Correlatividad** en la barra superior de `/accounting/vouchers` para auditar que no existan saltos de numeración en las secuencias de comprobantes por tipo y período. El reporte indica el rango mínimo, máximo y si existen números faltantes.

---

## 9. Plantillas Automáticas (`/accounting/templates`)

Permite configurar **reglas de contabilización automática** que conectan operaciones de módulos externos (**Cajas**, **Créditos**, **Ahorros**, **DPF**, **Tesorería**) con Contabilidad.

Cada plantilla define:
- **Código único:** Ej. `CAJA_DEPOSITO_MN`.
- **Nombre y Módulo Origen:** Ej. `CAJA`, `CREDITOS`.
- **Tipo de Comprobante:** Ej. `ING`, `EGR`, `TRA`.
- **Cuenta Débito (Debe)** y **Cuenta Crédito (Haber):** Ambas deben ser cuentas activas de tipo `MOVEMENT`.
- **Glosa por Defecto:** Texto base utilizado al generar el comprobante automático.

---

## 10. Libros Contables (`/accounting/books`)

Requiere el permiso `contabilidad:view_reports`. Todos los libros leen exclusivamente comprobantes en estado **`POSTED` (Contabilizado)** y permiten filtrar por **Rango de Fechas**, **Moneda (`BOB` o `USD`)** y **Agencia** (vacío = Consolidado Institucional).

### 10.1 Libro Diario
- Muestra cronológicamente todos los comprobantes contabilizados en el período, con el detalle de cada cuenta, glosa, Debe, Haber, subtotales por asiento y **Gran Total** al pie.
- Permite filtrar opcionalmente por **Tipo de Comprobante**.
- Haga clic en **Exportar Excel** para descargar el Libro Diario en formato `.xlsx`.

### 10.2 Libro Mayor
- Presenta el movimiento detallado por cuenta contable (puede consultar una cuenta específica o todas las cuentas con movimiento).
- Calcula automáticamente el **Saldo Anterior** (acumulado previo a la fecha `Desde`), cada movimiento del rango con su **Saldo Acumulado** línea por línea respetando la naturaleza de la cuenta (Deudora o Acreedora), y el **Saldo Final**.

---

## 11. Estados Financieros (`/accounting/statements`)

Requiere el permiso `contabilidad:view_reports`. Permite seleccionar **Rango de Fechas**, **Moneda (`BOB` / `USD`)**, **Agencia (o Consolidado)** y **Nivel de Detalle (`1` a `5`)**.

### 11.1 Balance de Sumas y Saldos
- Muestra todas las cuentas de movimiento con actividad: **Sumas (Debe y Haber)** y **Saldos (Deudor y Acreedor)**, verificando la igualdad contable en los totales generales.
- Incluye botón **Exportar Excel**.

### 11.2 Balance General
- Presenta la estructura jerárquica de **Activo (1)**, **Pasivo (2)** y **Patrimonio (3)** agregada automáticamente desde el nivel 5 hasta el nivel de detalle elegido.
- Incorpora automáticamente el **Resultado del Período** en el resumen para verificar la ecuación contable (`Activo = Pasivo + Patrimonio + Resultado`).
- Incluye botón **Exportar Excel**.

### 11.3 Estado de Resultados
- Presenta los **Ingresos (5)** y **Gastos (4)** acumulados en el rango de fechas seleccionado y calcula la **Utilidad o Pérdida Neta del Período**.
- Incluye botón **Exportar Excel**.

### 11.4 Cuentas de Orden y Contingentes
- Agrupa las cuentas de grupos **6, 7 (Contingentes)** y **8, 9 (Cuentas de Orden)** para control y reportabilidad regulatoria.

---

## 12. Procesos Especiales y Cierres Contables (`/accounting/processes`)

Requiere el permiso `contabilidad:run_processes` para configurar y ejecutar procesos (visualización con `contabilidad:view`).

### 12.1 Rangos de Revalúo
En la pestaña **Rangos de Revalúo**, configure qué bloques de cuentas participan en el revalúo automático:
1. Haga clic en **Nuevo Rango**.
2. Defina:
   - **Código y Descripción:** Ej. `REV-USD-01` — *Disponibilidades y Cartera ME*.
   - **Cuenta Desde / Cuenta Hasta:** Rango de códigos (ej. `1110101` a `1399999`).
   - **Tipo de Revalúo:** `USD`, `UFV` o `AITB`.
   - **Cuenta Contrapartida:** Cuenta de movimiento donde se imputará la Diferencia de Cambio / AITB.
3. Guarde el rango. *Importante: Las cuentas dentro del rango deben tener marcada la bandera **¿Es Revaluable?** en el Plan de Cuentas.*

### 12.2 Ejecutar Revalúo / AITB / UFV
En la pestaña **Ejecutar Revalúo / AITB**:
1. Seleccione la **Fecha de Revalúo** (dentro de un período abierto).
2. Seleccione el **Tipo de Comprobante** (ej. `AJU` o `TRA`).
3. Ingrese el **Nuevo T/C o Índice UFV**.
4. Opcionalmente filtre por **Tipo (`USD`/`UFV`/`AITB`)**, **Agencia** y personalice la **Glosa**.
5. Haga clic en **Ejecutar Revalúo y Contabilizar** y confirme el diálogo.
6. El sistema calcula la diferencia entre el saldo contable en BOB y el saldo USD valuado al nuevo tipo de cambio, contabiliza automáticamente el comprobante (`sourceModule: 'REVALUO'`) y muestra el resumen con el número de comprobante generado, cuentas ajustadas e importe total.

### 12.3 Cierre de Gestión Anual
En la pestaña **Cierre de Gestión Anual**:
1. Seleccione la **Gestión Contable Abierta** a cerrar.
2. Seleccione el **Tipo de Comprobante de Cierre** (`CIE`), la **Fecha de Cierre** (por defecto el último día de la gestión) y el **T/C de Cierre**.
3. Configure la distribución de resultados:
   - **% Reserva Legal** (ej. `10%`) y su **Cuenta de Reserva Legal** (obligatoria si el porcentaje es mayor a 0).
   - **Cuenta de Utilidad / Resultados Acumulados** (cuenta patrimonial de movimiento).
   - **Cuenta de Pérdida de la Gestión** (cuenta patrimonial de movimiento).
4. Haga clic en **Ejecutar Cierre de Gestión Anual** y confirme la advertencia.
5. El proceso ejecuta automáticamente en una sola transacción:
   - Salda a cero todas las cuentas de **Ingresos (5)** y **Gastos (4)**.
   - Calcula la **Reserva Legal** (si existe utilidad) y traslada el resultado neto al Patrimonio.
   - Contabiliza el asiento de cierre (`sourceModule: 'CIERRE_GESTION'`).
   - Cierra los **12 períodos mensuales** y cambia el estado de la gestión a **`CLOSED`**.

---

## 13. Flujo Operativo Recomendado (Paso a Paso)

1. **Configuración Inicial (una sola vez):**
   - Cargar o verificar el **Plan de Cuentas** (`/accounting/accounts`).
   - Verificar **Monedas** (`/accounting/currencies`), **Tipos de Comprobante** y **Análisis Adicional** (`/accounting/parameters`).
   - Verificar que la **Gestión Contable** actual esté creada y abierta (`/accounting/fiscal-years`).
2. **Operación Diaria:**
   - Registrar el **Tipo de Cambio** y **UFV** del día (`/accounting/currencies`).
   - Registrar y contabilizar **Comprobantes Contables** (`/accounting/vouchers`) y recibir los posteos automáticos desde **Cajas**.
   - Aprobar comprobantes pendientes de supervisión en **Autorizaciones** (`/authorizations`) cuando corresponda.
3. **Cierre Mensual:**
   - Verificar la **Correlatividad** de comprobantes (`/accounting/vouchers`).
   - Ejecutar el proceso de **Revalúo / AITB** (`/accounting/processes`).
   - Revisar **Sumas y Saldos**, **Balance General** y **Estado de Resultados** (`/accounting/statements`).
   - Cerrar el período mensual en **Gestiones y Períodos** (`/accounting/fiscal-years`).
4. **Cierre Anual:**
   - Emitir y archivar los Libros y Estados Financieros finales en Excel.
   - Ejecutar el **Cierre de Gestión Anual** (`/accounting/processes`).
   - Crear la nueva Gestión Contable para el año siguiente (`/accounting/fiscal-years`) y registrar el Comprobante de Apertura (`APE`).

---

## 14. Preguntas Frecuentes y Mensajes de Validación

- **"El período contable para la fecha seleccionada está cerrado":** Verifique en `/accounting/fiscal-years` que el mes correspondiente se encuentre en estado `OPEN` o `REOPENED`.
- **"La cuenta X es de TÍTULO, seleccione una cuenta de MOVIMIENTO":** En comprobantes, plantillas y procesos solo se admiten cuentas de nivel imputable (`MOVEMENT`).
- **"La cuenta X exige seleccionar un concepto de Análisis Adicional":** La cuenta está configurada con `requiresAnalysis = true`; seleccione un concepto en la línea del comprobante.
- **"El comprobante quedó en estado Pendiente de Supervisor":** El monto excede el límite diario asignado a su usuario; un supervisor debe aprobarlo desde `/authorizations`.
- **"No existen saldos con diferencia de cambio/revalúo":** Verifique que las cuentas dentro del rango tengan marcada la opción **¿Es Revaluable?** en el Plan de Cuentas y que existan saldos en moneda extranjera contabilizados hasta la fecha elegida.
