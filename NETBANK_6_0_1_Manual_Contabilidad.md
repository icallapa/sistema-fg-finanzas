# NETBANK 6.0.1 — Manual de Usuario

## Módulo Contabilidad

**AXON — Soluciones de Tecnología de Información**
Santa Cruz, Bolivia

*Sistema de procesamiento transaccional que responde a las necesidades dinámicas de la industria bancaria y financiera.*

- **Versión:** 6.0.1
- **Sistema:** Sistema Financiero
- **© AXON SRL, Octubre 2018**
- **Realizado por:** Dpto. de Operaciones

---

## Introducción

**Contabilidad.** Este módulo es el encargado de la administración de la parte contable del sistema, así como el plan de cuentas, el ingreso de comprobantes y el mantenimiento de impuestos. También permite sacar los diversos reportes que existen actualmente en el sistema, como Balance General, Balance de Sumas y Saldos, estratificaciones, etc.

---

## Contenido

1. [Mantenimiento de Tablas (Parámetros)](#1-mantenimiento-de-tablas-parámetros)
2. [Transacciones](#2-transacciones)
3. [Reportes Diarios](#3-reportes-diarios)
4. [Reportes Financieros](#4-reportes-financieros)
5. [Procesos Especiales](#5-procesos-especiales)
6. [Contabilidad Por Agencias](#6-contabilidad-por-agencias)

---

## 1. Mantenimiento de Tablas (Parámetros)

### 1.1 Plan de Cuentas

Permite definir el sistema contable de la empresa (plan de cuentas contables).

*FIGURA 01 — Pantalla de Plan de Cuentas.*

- **a) Cuenta:** Digite el código de la cuenta contable que desea registrar.
- **b) Descripción:** En este campo se describe la cuenta registrada. Digite el nombre de la cuenta.
  - **Moneda:** Este campo se define cuando se trata de una cuenta analítica.
  - *Nota:* La codificación de moneda está determinada en Conceptos Globales – tipo 10 del Módulo General.
- **c) Análisis Adicional:** Digite el código del tipo de análisis adicional que se desea aplicar en la cuenta. Una vez ingresado el código, se despliega a su lado la descripción del mismo. Digite valor 0 para las cuentas sin análisis adicional.

### 1.2 Análisis Adicional

Esta opción permite parametrizar los análisis adicionales de las cuentas contables.

*FIGURA 02 — Pantalla de Análisis Adicional.*

- **a) Tipo:** Permite definir los tipos y conceptos de Análisis Adicional que serán aplicados a las cuentas contables para crear un nivel adicional en su estructura. El Análisis Adicional (AA) representa una especie de detalle de las cuentas contables, permitiendo agruparlas en forma matricial. El AA tiene dos niveles de definición: tipos de AA y conceptos, o el análisis propiamente dicho.

### 1.3 Rangos de Revalúo

Permite registrar rangos de cuentas contables que son sujetas a revalúo por diferencia de tipo de cambio, cambio del dólar o reajuste por mantenimiento de valor.

*FIGURA 3 — Pantalla de Rangos de Revalúo.*

- **a) No.:** Este campo tiene espacio para dos (2) dígitos. Digite el número para identificar el rango y presione Enter.
- **b) Descripción:** Digite la descripción del rango usando no más de treinta (30) caracteres y presione Enter.
- **c) Reajuste UFV:** Digite el código de la cuenta contable UFV en la cual será reflejado el resultado del reajuste.
- **d) Reajuste MV:** Digite el código de la cuenta contable (Mantenimiento de Valor) en la cual será reflejado el resultado del reajuste y presione Enter.
- **e) Dif. Cbio. $us.:** Digite el código de la cuenta contable (Diferencia de Tipo de Cambio del Dólar) en la cual será reflejado el resultado del revalúo y presione Enter.
- **f) Rango Inicial:** Digite el código de la cuenta contable desde donde comienza el rango y presione Enter.
- **g) Rango Final:** Digite el código de la cuenta contable hasta donde finaliza el rango y presione Enter.

### 1.4 Tipos de Documento

Esta opción permite registrar el Tipo de Documento necesario.

*FIGURA 04 — Pantalla de Tipos de Documento.*

- **a) Código:** Digite el código que desea ingresar.
- **b) Descripción:** Coloque la descripción de su tipo de documento.

### 1.5 Mantenimiento de Parámetros

En esta opción se inicializan y conforman los parámetros iniciales de la contabilidad, tales como naturaleza de las cuentas, cuentas contables iniciales, entre otros. Los datos necesarios se detallan en la Figura 5.

*FIGURA 5 — Pantalla de Mantenimiento de Parámetros.*

- **a) Naturaleza de las cuentas:** Marcar en las casillas numeradas la naturaleza que corresponde a las cuentas de Activo, Pasivo, Orden, etc.
- **b) Cuentas de Resultado:** Digitar en esta casilla la cuenta contable que corresponderá a cuentas de Resultado en el balance.
- **c) Cuenta de Ajuste:** Digitar en esta casilla la cuenta contable que corresponderá a cuentas de Ajuste en el balance.
- **d) Cuentas de Débito Fiscal:** Digitar en esta casilla la cuenta contable que corresponderá a cuentas de Débito Fiscal para impuestos.
- **e) Cuentas de Crédito Fiscal:** Digitar en esta casilla la cuenta contable que corresponderá a cuentas de Crédito Fiscal para impuestos.

> Para elegir una cuenta contable ya registrada en los incisos b) a e), haga clic en el botón de los **binoculares** para realizar una búsqueda.

Para guardar los parámetros debe hacer clic en el botón **Guardar**.

### 1.6 Listado del Plan de Cuentas

En esta opción se genera el reporte del listado completo del plan de cuentas. Los datos necesarios se detallan en la Figura 6.

*FIGURA 6 — Pantalla de Listado del Plan de Cuentas.*

- **a) Cuenta Inicial:** Colocar la cuenta contable inicial para generar el reporte.
- **b) Cuenta Final:** Colocar en la casilla la cuenta contable final para el reporte.
- **c) Análisis Adicional:** Marcar la casilla si se requiere generar el reporte con análisis adicional.

Para generar el reporte debe hacer clic en el botón de generación.

### 1.7 Listado de Análisis Adicional

En esta opción se genera un reporte completo del listado de Análisis Adicionales. Los datos necesarios se detallan en la Figura 7.

*FIGURA 07 — Pantalla de Listado de Análisis Adicional.*

- **a) Tipo Concepto Inicial:** Colocar el valor inicial del Análisis que desea generar.
- **b) Tipo Concepto Final:** Colocar el valor final del Análisis que desea generar.
- **c) Orden:** Seleccionar el orden en el que desea generar el reporte.

Para generar el reporte debe hacer clic en el botón de generación.

### 1.8 Listado de Tipos de Documento

En esta opción se genera un reporte completo de Tipos de Documentos.

*FIGURA 08 — Pantalla de Listado de Tipos de Documento.*

Para generar el reporte debe hacer clic en el botón de generación.

### 1.9 Listado de Rangos de Revalúo

En esta opción se genera un reporte completo de Rangos de Revalúo.

*FIGURA 09 — Pantalla de Listado de Rangos de Revalúo.*

Para generar el reporte debe hacer clic en el botón de generación.

### 1.10 Registro del Patrimonio Neto

En esta opción se registran diferentes valores para el cálculo del patrimonio neto, impuesto anual, porcentaje de garantías, Derecho Especial de Giro, entre otros. Los datos necesarios se detallan en la Figura 10.

*FIGURA 10 — Pantalla de Registro del Patrimonio Neto.*

- **a) Fecha de Registro:** Fecha de registro del Patrimonio Neto que se usa para cálculos contables.
- **b) Patrimonio:** En esta casilla se coloca el valor del Patrimonio Neto que corresponde a la fecha de corte.
- **c) Moneda:** Seleccionar la moneda en que se expresará el Patrimonio Neto.
- **d) %IUE:** Porcentaje que corresponde al Impuesto Anual.
- **e) Debid. Gar.:** Porcentaje que se aplica al Patrimonio Neto para Garantías Debidamente Garantizadas.
- **f) Vivienda:** Porcentaje del Patrimonio Neto que se aplica a préstamos de Vivienda.
- **g) Tipo de Persona:** Tipos de persona a las cuales se aplican estos porcentajes.
- **h) Gar. Personal:** Porcentaje que se aplica al Patrimonio Neto para préstamos con Garantía Personal.
- **i) Ent. Financ.:** Porcentaje que se aplica al Patrimonio Neto para Entidades Financieras.
- **j) Derecho especial de giro (DEG):** Valor en porcentaje que se aplica a Giros Especiales.
- **k) Capital Primario de ajuste:** Valor en porcentaje que se aplica en ajustes al capital primario.

Para guardar los valores ingresados debe hacer clic en el botón **Guardar**.

### 1.11 Rango de Impuestos

En esta opción se registran los valores numéricos de rangos de valores sobre los cuales se aplicará el impuesto IVA. Los datos necesarios se detallan en la Figura 11.

*FIGURA 11 — Pantalla de Rango de Impuestos.*

- **a) Tipo Ip:** Tipo de impuesto al cual se registran los rangos inicial y final.

Al hacer clic en **Nuevo** se procede a registrar el rango de la transacción a la que se aplicará el impuesto (ver Figura 12).

*FIGURA 12 — Registro de un nuevo rango de impuesto.*

- **b) Nro.:** Valor numérico único que corresponderá al rango establecido.
- **c) Descripción:** Breve descripción de la transacción a la cual se aplicará el rango.
- **d) Inicial y Final:** Rangos numéricos inicial y final sobre los cuales se aplicará el impuesto.

Para guardar los valores ingresados debe hacer clic en el botón **Guardar**.

---

## 2. Transacciones

### 2.1 Ingreso de comprobantes

Esta opción permite registrar un nuevo comprobante contable, ya sea para ajuste o registro contable. Los datos mandatorios se detallan en la Figura 13.

*FIGURA 13 — Pantalla de Ingreso de comprobantes.*

- **a) No. Tran.:** El número de transacción es un valor serial asignado por el sistema en el momento de registrar el asiento contable.
- **b) Tipo Documento:** Seleccione el tipo de documento que desea registrar.
- **c) Documento:** Campo numérico de seis (6) dígitos. El usuario puede utilizarlo para controlar la correlatividad del formulario o hacer referencia a un documento externo. No puede ser omitido. Digite el número de documento.
- **d) Fecha:** Corresponde a la fecha actual en que se guardará el comprobante.

Después de los datos del encabezado, la parte central de la pantalla permite registrar los detalles de los asientos contables. Cada línea corresponde a una cuenta contable. Todas las cuentas deben estar definidas en el Plan de Cuentas.

- **e) Cuenta:** Digite la cuenta contable a utilizar.
- **f) A.A.:** Si la cuenta contable ha sido definida con Análisis Adicional (A.A.), digite el concepto de su A.A.; caso contrario no digite valor alguno. Presione Enter.
- **g) Glosa:** Digite el comentario que corresponde a la línea de detalle del comprobante.
- **h) Debe:** Digite el importe en la moneda de imputación del detalle si es un débito; caso contrario, presione la tecla `TAB` para pasar al siguiente campo.
- **i) Haber:** Digite el importe en la moneda de imputación del detalle si es un crédito; caso contrario, presione la tecla `TAB` para pasar a la siguiente línea de detalle.
- **j) T/C:** El tipo de cambio de la moneda extranjera será usado para convertir los importes del asiento en caso de ser necesario.

Para guardar los valores ingresados en el comprobante debe hacer clic en el botón **Guardar**.

### 2.2 Consulta de Saldos

Esta opción permite realizar la consulta de saldos de una cuenta contable ingresada en la pantalla. Los datos mandatorios se detallan en la Figura 14.

*FIGURA 14 — Pantalla de Consulta de Saldos.*

- **a) Cuenta:** Digitar la cuenta contable a la cual se realizará la consulta.
- **b) Línea:** Digitar en esta casilla la línea de recursos, si la hubiera, para generar el reporte.
- **c) Financiador:** Digitar en esta casilla el código del Financiador, si lo hubiera, para generar el reporte de saldos.

> Para elegir una cuenta, línea de recursos o financiador ya registrado, haga clic en el botón de los **binoculares** para realizar una búsqueda.

- Para generar el reporte de saldos por **Agencia** debe hacer clic en el botón correspondiente.
- Para generar el reporte de saldos por **Plazas** debe hacer clic en el botón correspondiente.

### 2.3 Revalúo de Cuentas

El proceso de Ajuste por Inflación considera todas las cuentas definidas con la moneda de conversión, para hacerles un ajuste a su monto equivalente en la moneda de imputación, con el fin de «ajustar» las diferencias existentes debido a la variación del tipo de cambio de la moneda de imputación frente a la moneda de conversión. Los datos mandatorios se detallan en la Figura 15.

*FIGURA 15 — Pantalla de Revalúo de Cuentas.*

- **a) Fecha:** Digite la fecha de Revalúo, sobre la cual se aplicarán los ajustes.
- **b) Tipo de Documento:** Seleccione el tipo de documento para el asiento contable; por lo general se elige *Traspasos*.
- **c) Tipo Cambio:** Digite el tipo de cambio al que serán ajustadas todas las cuentas.
- **d) UFV:** Digite el valor de la UFV actual y de la fecha para ajustar las cuentas con este valor.

El sistema sugiere el tipo de cambio que ha sido definido en los Parámetros Diarios.

Para iniciar el proceso de Revalúo debe hacer clic en el botón correspondiente.

### 2.4 Consulta Transacciones

Esta opción permite consultar comprobantes registrados previamente. Los datos mandatorios se detallan en la Figura 16.

*FIGURA 16 — Pantalla de Consulta de Transacciones.*

- **a) Nro. Transacción:** Digite el número de la transacción que desea consultar. Para elegir un número de transacción ya registrada, haga clic en el botón de los **binoculares** para realizar una búsqueda.

### 2.5 Ingreso de Comp. ESPECIALES

Esta opción permite modificar los comprobantes que ya fueron guardados, como también registrar un comprobante nuevo. Los datos mandatorios se detallan en la Figura 17.

*FIGURA 17 — Pantalla de Ingreso de Comprobantes Especiales.*

- **a) No. Tran.:** El número de transacción es un valor serial asignado por el sistema en el momento de registrar el asiento contable.
- **b) Tipo Documento:** Por defecto se selecciona el tipo de documento (4).
- **c) Fecha:** Corresponde a la fecha actual en que se guardará el comprobante.

Después de los datos del encabezado, la parte central de la pantalla permite registrar los detalles de los asientos contables. Cada línea corresponde a una cuenta contable. Todas las cuentas deben estar definidas en el Plan de Cuentas.

- **d) Cuenta:** Digite la cuenta contable a utilizar.
- **e) A.A.:** Si la cuenta contable ha sido definida con Análisis Adicional (A.A.), digite el concepto de su A.A.; caso contrario no digite valor alguno.
- **f) Glosa:** Digite el comentario que corresponde a la línea de detalle del comprobante.
- **g) Debe:** Digite el importe en la moneda de imputación del detalle si es un débito; caso contrario, presione la tecla `TAB` para pasar al siguiente campo.
- **h) Haber:** Digite el importe en la moneda de imputación del detalle si es un crédito; caso contrario, presione la tecla `TAB` para pasar a la siguiente línea de detalle.
- **i) T/C:** El tipo de cambio de la moneda extranjera será usado para convertir los importes del asiento en caso de ser necesario.

Para guardar los valores ingresados en el comprobante debe hacer clic en el botón **Guardar**.

### 2.6 Ajuste Auto. Agencias

Esta opción permite realizar el ajuste automático de operaciones realizadas entre agencias. Los datos mandatorios se detallan en la Figura 18.

*FIGURA 18 — Pantalla de Ajuste Automático de Agencias.*

- **a) Fecha:** Digite la fecha a la cual desea realizar el ajuste.
- **b) Agencia Central:** Seleccione cuál será la agencia central contra la que se realiza el ajuste.
- **c) Tipo Documento:** Seleccione qué tipo de documento se ocupará para este ajuste.
- **d) Documento:** Digite el número de documento.
- **e) Tipo Cambio:** El tipo de cambio se colocará automáticamente.
- **f) Ajuste:** Seleccione a qué nivel desea realizar el ajuste.

### 2.7 Registro de Cuentas x Pagar

Esta opción permite realizar el registro de las cuentas por pagar.

*FIGURA 19 — Pantalla de Registro de Cuentas por Pagar.*

- **a) Nro. Trans.:** Este campo se llenará automáticamente.
- **b) Acreedor:** Digite el acreedor contra el cual desea generar la cuenta por pagar.
- **c) Tipo Cuenta X Pagar:** Seleccione qué tipo de cuenta por pagar será.
- **d) Aplicación:** Seleccione la aplicación de la cuenta por pagar.
- **e) Fecha Vencimiento:** Digite la fecha de vencimiento de la cuenta por pagar.
- **f) A Fecha:** A qué fecha desea realizar el registro.

---

## 3. Reportes Diarios

### 3.1 Detalle de Análisis Adicional

En esta opción se genera un reporte detallado de los Análisis Adicionales registrados en NETBANK.

*FIGURA 20 — Pantalla de Detalle de Análisis Adicional.*

- **a) Moneda:** Seleccione la moneda de expresión del reporte.
- **b) T/C:** Digite el tipo de cambio.
- **c) Tipo Concepto:** Seleccione el tipo de concepto.
- **d) Nro. Concepto:** Seleccione el número de concepto.
- **e) Fecha:** Digite el rango de fechas.
- **f) Plaza:** Digite el rango de las plazas.
- **g) Agencia:** Digite el rango de las agencias.

Para generar el reporte debe hacer clic en el botón de generación.

### 3.2 Resumen de Análisis Adicional

Esta opción permite generar el resumen de los análisis adicionales registrados en NETBANK.

*FIGURA 21 — Pantalla de Resumen de Análisis Adicional.*

- **a) Moneda:** Seleccione la moneda de expresión del reporte.
- **b) T/C:** Digite el tipo de cambio.
- **c) Tipo Concepto:** Seleccione el tipo de concepto.
- **d) Nro. Concepto:** Seleccione el número de concepto.
- **e) Fecha:** Digite el rango de fechas.
- **f) Plaza:** Digite el rango de las plazas.
- **g) Agencia:** Digite el rango de las agencias.

Para generar el reporte debe hacer clic en el botón de generación.

### 3.3 Análisis Adicional p/Cuenta

Esta opción permite generar el detalle de análisis adicional por cuenta.

*FIGURA 22 — Pantalla de Análisis Adicional por Cuenta.*

- **a) Moneda:** Seleccione la moneda de expresión del reporte.
- **b) T/C:** Digite el tipo de cambio.
- **c) Tipo Concepto:** Seleccione el tipo de concepto.
- **d) Nro. Concepto:** Seleccione el número de concepto.
- **e) Fecha:** Digite el rango de fechas.
- **f) Plaza:** Digite el rango de las plazas.
- **g) Agencia:** Digite el rango de las agencias.

Para generar el reporte debe hacer clic en el botón de generación.

### 3.4 Libro Diario

Esta opción permite generar su libro diario.

*FIGURA 23 — Pantalla de Libro Diario.*

- **a) Reporte:** Seleccione si desea que sea general o línea.
- **b) Tipo Doc.:** Seleccione el tipo de documento que requiere.
- **c) Fecha:** Digite el rango de fechas que requiere para su reporte.
- **d) Plaza:** Seleccione el rango de plazas que requiere el reporte.
- **e) Agencia Inicial:** Seleccione las agencias.
- **f) Generar Reporte:** Seleccione de qué forma se generará el reporte.

Para generar el reporte debe hacer clic en el botón de generación.

### 3.5 Libro Mayor

Esta opción permite generar el Libro Mayor de una cuenta contable.

*FIGURA 24 — Pantalla de Libro Mayor.*

- **a) Reporte:** Seleccione si desea que sea general o línea.
- **b) Tipo Doc.:** Seleccione el tipo de documento que requiere.
- **c) Fecha:** Digite el rango de fechas que requiere para su reporte.
- **d) Plaza:** Seleccione el rango de plazas que requiere el reporte.
- **e) Agencia Inicial:** Seleccione las agencias.
- **f) Generar Reporte:** Seleccione de qué forma se generará el reporte.

Para generar el reporte debe hacer clic en el botón de generación.

### 3.6 Cuentas con Análisis Adicional

Esta opción permite verificar qué cuentas tienen análisis adicional.

*FIGURA 25 — Pantalla de Cuentas con Análisis Adicional.*

- **a) Moneda:** Seleccione la moneda de expresión del reporte.
- **b) T/C:** Digite el tipo de cambio.
- **c) Tipo Concepto:** Seleccione el tipo de concepto.
- **d) Nro. Concepto:** Seleccione el número de concepto.
- **e) Fecha:** Digite el rango de fechas.
- **f) Plaza:** Digite el rango de las plazas.
- **g) Agencia:** Digite el rango de las agencias.

Para generar el reporte debe hacer clic en el botón de generación.

### 3.7 Mayor de Cuentas (CAJA)

Esta opción genera el reporte del Mayor de cuentas de (CAJA).

*FIGURA 26 — Pantalla de Mayor de Cuentas (Caja).*

- **a) Consolidado:** Seleccione si desea que sea consolidado.
- **b) Agencia:** Seleccione el rango de agencias.
- **c) Fecha:** Digite las fechas.
- **d) Cuenta:** Digite la cuenta que requiere.

Para generar el reporte debe hacer clic en el botón de generación.

### 3.8 Transacciones Revertidas

Esta opción permite generar el reporte de las transacciones revertidas.

*FIGURA 27 — Pantalla de Transacciones Revertidas.*

- **a) Doc. Inicial, Doc. Final:** Digite de cuál o cuáles documentos desea realizar el reporte.
- **b) Fecha Inicial y Fecha Final:** Digite el rango de fechas de las cuales desea generar el reporte.

Para generar el reporte debe hacer clic en el botón de generación, o también en el botón correspondiente para formato PDF.

### 3.9 Resumen Libro Mayor

Esta opción permite generar el resumen del libro mayor.

*FIGURA 28 — Pantalla de Resumen Libro Mayor.*

- **a) Moneda:** Seleccione la moneda de expresión del reporte.
- **b) Cuenta:** Digite el rango de las cuentas que desea consultar.
- **c) Fecha:** Digite el rango de fechas.
- **d) Plaza:** Digite el rango de las plazas.
- **e) Agencia:** Digite el rango de las agencias.

Para generar el reporte debe hacer clic en el botón de generación.

### 3.10 Correlativo de Transacciones

Esta opción permite revisar el correlativo de las transacciones.

*FIGURA 29 — Pantalla de Correlativo de Transacciones.*

- **a) Fecha Inicial y Fecha Final:** Digite el rango de las fechas de las cuales desea realizar la consulta de los correlativos.

Para generar el reporte debe hacer clic en el botón de generación.

### 3.11 Generación de saldos para reportes

Esta opción permite generar saldos de cuentas para reportes específicos en NETBANK.

*FIGURA 30 — Pantalla de Generación de saldos para reportes.*

- **a) Fecha:** Digite o seleccione la fecha de corte sobre la cual se generarán los saldos.

Para iniciar el proceso haga clic en el botón correspondiente.

### 3.12 Balance de sumas y saldos movimiento mensual consolidado

Esta opción permite generar saldos de cuentas para reportes específicos en NETBANK.

*FIGURA 31 — Pantalla de Balance de sumas y saldos movimiento mensual consolidado.*

- **a) Fecha:** Digite la fecha de corte sobre la cual se generará el Balance.
- **b) Plaza inicial y final:** Ingrese el rango de las plazas inicial y final sobre las cuales se generará el reporte.

Para generar el Balance debe hacer clic en el botón correspondiente.

---

## 4. Reportes Financieros

### 4.1 Balance de Sumas y Saldos

Esta opción permite generar el balance de sumas y saldos.

*FIGURA 32 — Pantalla de Balance de Sumas y Saldos.*

- **a) Moneda:** Digite o busque la moneda en la que desea el reporte.
- **b) T/C:** Este campo se generará automáticamente cuando elija la moneda.
- **c) Fecha:** Digite o seleccione el rango de fechas para realizar su balance.
- **d) Plaza:** Digite el rango de plazas para realizar su balance.
- **e) Agencia:** Digite el rango de agencias para realizar su balance.

Para generar el reporte debe hacer clic en el botón de generación.

### 4.2 Balance General

Esta opción permite generar el balance general.

*FIGURA 33 — Pantalla de Balance General.*

- **a) Moneda:** Digite o busque la moneda en la que desea el reporte.
- **b) T/C:** Este campo se generará automáticamente cuando elija la moneda.
- **c) Fecha:** Digite o seleccione el rango de fechas para realizar su balance.
- **d) Plaza:** Digite el rango de plazas para realizar su balance.
- **e) Agencia:** Digite el rango de agencias para realizar su balance.

Para generar el reporte debe hacer clic en el botón de generación.

### 4.3 Estado de Resultados

Esta opción permite visualizar un reporte de Estado de Resultados.

*FIGURA 34 — Pantalla de Estado de Resultados.*

- **a) Moneda:** Digite o busque la moneda en la que desea el reporte.
- **b) T/C:** Este campo se generará automáticamente cuando elija la moneda.
- **c) Fecha:** Digite o seleccione el rango de fechas para realizar su balance.
- **d) Plaza:** Digite el rango de plazas para realizar su balance.
- **e) Agencia:** Digite el rango de agencias para realizar su balance.

Para generar el reporte debe hacer clic en el botón de generación.

### 4.4 Balance de Sumas y Saldos II

Esta opción permite generar el balance de sumas y saldos.

*FIGURA 35 — Pantalla de Balance de Sumas y Saldos II.*

- **a) Moneda:** Digite o busque la moneda en la que desea el reporte.
- **b) T/C:** Este campo se generará automáticamente cuando elija la moneda.
- **c) Plaza:** Digite el rango de plazas para realizar su balance.
- **d) Agencia:** Digite el rango de agencias para realizar su balance.
- **e) Fecha:** Digite o seleccione el rango de fechas para realizar su balance.

Para generar el reporte debe hacer clic en el botón de generación.

### 4.5 Balance de Sumas y Saldos Diario

Esta opción permite generar el balance de sumas y saldos diarios.

*FIGURA 36 — Pantalla de Balance de Sumas y Saldos Diario.*

- **a) Moneda:** Digite o busque la moneda en la que desea el reporte.
- **b) T/C:** Este campo se generará automáticamente cuando elija la moneda.
- **c) Fecha:** Digite o seleccione el rango de fechas para realizar su balance.
- **d) Plaza:** Digite el rango de plazas para realizar su balance.
- **e) Agencia:** Digite el rango de agencias para realizar su balance.

Para generar el reporte debe hacer clic en el botón de generación.

### 4.6 Saldos de Cuentas por Rango

Esta opción permite generar el saldo de las cuentas por rango.

*FIGURA 37 — Pantalla de Saldos de Cuentas por Rango.*

- **a) Fecha Inicial:** Digite la fecha desde la cual desea generar el reporte.
- **b) Fecha Final:** Digite la fecha hasta la cual desea generar el reporte.
- **c)** Digite el rango de las cuentas que desea consultar.

Para generar el reporte debe hacer clic en el botón de generación.

### 4.7 Cobertura de Depósitos con Activos

Esta opción permite revisar la cobertura de depósitos con activos.

*FIGURA 38 — Pantalla de Cobertura de Depósitos con Activos.*

- **a) Fecha:** Digite la fecha a la cual desea generar el reporte.
- **b) Cambio:** Digite el tipo de cambio.

Para generar el reporte debe hacer clic en el botón de generación.

---

## 5. Procesos Especiales

### 5.1 Cierre de Cuentas de Resultado

Esta opción permite realizar el cierre de las cuentas de resultado.

*FIGURA 39 — Pantalla de Cierre de Cuentas de Resultado.*

- **a) Tipo Documento:** Seleccione el tipo de documento del cual desea generar el cierre de resultado.
- **b) Nro. Documento:** De ser necesario, colocar el número de documento que saldrá al generar el cierre de resultado.

Para ejecutar el proceso debe hacer clic en el botón correspondiente.

### 5.2 Cierre de Gestión (Especial)

Esta opción permite realizar el cierre de gestión.

*FIGURA 40 — Pantalla de Cierre de Gestión (Especial).*

- **a) Tipo Documento:** Seleccione el tipo de documento del cual desea generar el cierre de resultado.
- **b) Nro. Documento:** De ser necesario, colocar el número de documento que saldrá al generar el cierre de resultado.

Para ejecutar el proceso debe hacer clic en el botón correspondiente.

### 5.3 Cierre de mes

Esta opción permite realizar el cierre de mes.

*FIGURA 41 — Pantalla de Cierre de mes.*

Para realizar el proceso de Cierre de mes debe hacer clic en el botón correspondiente.

### 5.4 Habilitación de mes

Esta opción permite realizar la habilitación del mes en caso de que esté cerrado.

*FIGURA 42 — Pantalla de Habilitación de mes.*

- **a) Mes:** Digite el valor del mes que desea habilitar.

Para realizar el proceso de Habilitación del mes debe hacer clic en el botón correspondiente.

---

## 6. Contabilidad Por Agencias

### 6.1 Generar Saldos

Esta opción permite generar saldos por cuenta.

*FIGURA 43 — Pantalla de Generar Saldos.*

- **a) Mes:** Digite el valor del mes que desea habilitar.

Para realizar el proceso debe hacer clic en el botón correspondiente.

### 6.2 Generar Saldos Columnas

Esta opción también permite generar saldos de cuentas.

*FIGURA 44 — Pantalla de Generar Saldos Columnas.*

- **a) Fecha:** Digite el rango de las fechas.
- **b) Corte Anterior:** Digite el corte anterior en el que realizar los saldos.

Para generar el reporte debe hacer clic en el botón de generación.

### 6.3 Balance General

Esta opción permite generar el balance general de saldos.

*FIGURA 45 — Pantalla de Balance General (por agencias).*

- **a) Moneda 2da Columna:** Digite o busque la moneda en la que desea el reporte.
- **b) Tipo de Cambio:** Este campo se generará automáticamente cuando elija la moneda.
- **c) A fecha:** Digite o seleccione el rango de fechas para realizar su balance.
- **d) Nivel Cuenta:** Seleccione a qué nivel de la cuenta desea generar el reporte.

Puede agregar filtros como:

- **e) Consolidado:** Genera un reporte global consolidado.
- **f) Plaza:** Digite el rango de plazas para realizar su balance.
- **g) Agencia:** Digite el rango de agencias para realizar su balance.
- **h) Línea:** Digite el rango de la línea.
- **i) Financiador:** Digite el rango del financiador.

Para generar el reporte debe hacer clic en el botón de generación, o en los formatos que desee generar.

### 6.4 Estado de Resultados

Esta opción permite generar el estado de resultados.

*FIGURA 46 — Pantalla de Estado de Resultados (por agencias).*

- **a) Moneda 2da Columna:** Digite o busque la moneda en la que desea el reporte.
- **b) Tipo de Cambio:** Este campo se generará automáticamente cuando elija la moneda.
- **c) Desde el:** Digite o seleccione el rango de fechas para realizar su balance.
- **d) Nivel Cuenta:** Seleccione a qué nivel de la cuenta desea generar el reporte.

Puede agregar filtros como:

- **e) Plaza:** Digite el rango de plazas para realizar su balance.
- **f) Agencia:** Digite el rango de agencias para realizar su balance.
- **g) Línea:** Digite el rango de la línea.
- **h) Financiador:** Digite el rango del financiador.

Para generar el reporte debe hacer clic en el botón de generación, o en los formatos que desee generar.

### 6.5 Balance General por Columnas I

Esta opción permite generar el balance general por columnas.

*FIGURA 47 — Pantalla de Balance General por Columnas I.*

- **a) Moneda 2da Columna:** Digite o busque la moneda en la que desea el reporte.
- **b) Tipo de Cambio:** Este campo se generará automáticamente cuando elija la moneda.
- **c) Desde el:** Digite o seleccione el rango de fechas para realizar su balance.
- **d) Nivel Cuenta:** Seleccione a qué nivel de la cuenta desea generar el reporte.

Puede agregar filtros como:

- **f) Plaza:** Digite el rango de plazas para realizar su balance.
- **g) Agencia:** Digite el rango de agencias para realizar su balance.
- **h) Línea:** Digite el rango de la línea.
- **i) Financiador:** Digite el rango del financiador.

Para generar el reporte debe hacer clic en el botón de generación, o en los formatos que desee generar.

### 6.6 Estado de Resultados por Columnas

Esta opción permite generar un reporte de Estados de Resultados por columnas.

*FIGURA 48 — Pantalla de Estado de Resultados por Columnas.*

- **a) Moneda 2da Columna:** Digite o busque la moneda en la que desea el reporte.
- **b) Tipo de Cambio:** Este campo se generará automáticamente cuando elija la moneda.
- **c) Desde el:** Digite o seleccione el rango de fechas para realizar su balance.
- **d) Nivel Cuenta:** Seleccione a qué nivel de la cuenta desea generar el reporte.

Puede agregar filtros como:

- **e) Plaza:** Digite el rango de plazas para realizar su balance.
- **f) Agencia:** Digite el rango de agencias para realizar su balance.
- **g) Línea:** Digite el rango de la línea.
- **h) Financiador:** Digite el rango del financiador.

Para generar el reporte debe hacer clic en el botón de generación, o en los formatos que desee generar.

### 6.7 Índices Financieros Columnas

Esta opción permite generar los índices financieros por columnas.

*FIGURA 49 — Pantalla de Índices Financieros Columnas.*

- **a) Al:** Coloque la fecha a la cual desea generar los índices.
- **b) Reporte:** Seleccione qué filtro desea utilizar, ya sea por plaza o agencia.
- **c) Plaza:** Digite el rango de plazas para realizar su balance.
- **d) Agencia:** Digite el rango de agencias para realizar su balance.
- **e) Generar Reporte:** Seleccione el formato de salida del reporte.

Para generar el reporte debe hacer clic en el botón de generación.

### 6.8 Sumas y Saldos Consolidado I

Esta opción permite generar un reporte de sumas y saldos consolidado.

*FIGURA 50 — Pantalla de Sumas y Saldos Consolidado I.*

- **a) Moneda:** Digite o busque la moneda en la que desea el reporte.
- **b) T/C:** Este campo se generará automáticamente cuando elija la moneda.
- **c) Fecha:** Digite o seleccione el rango de fechas para realizar su balance.
- **d) Nivel Cuenta:** Seleccione a qué nivel de la cuenta desea generar el reporte.

Puede agregar filtros como:

- **e) Plaza:** Digite el rango de plazas para realizar su balance.
- **f) Agencia:** Digite el rango de agencias para realizar su balance.
- **g) Línea:** Digite el rango de la línea.
- **h) Financiador:** Digite el rango del financiador.
- **i) Detallado:** Marque la casilla en caso de que desee generar el reporte detallado.
- **j) Generar:** Seleccione qué tipo de formato de salida tendrá su reporte.

Para generar el reporte debe hacer clic en el botón de generación.

### 6.9 Sumas y Saldos Consolidado II

Esta opción permite generar sumas y saldos consolidado.

*FIGURA 51 — Pantalla de Sumas y Saldos Consolidado II.*

- **a) Moneda:** Digite o busque la moneda en la que desea el reporte.
- **b) T/C:** Este campo se generará automáticamente cuando elija la moneda.
- **c) Fecha:** Digite o seleccione el rango de fechas para realizar su balance.
- **d) Nivel Cuenta:** Seleccione a qué nivel de la cuenta desea generar el reporte.

Puede agregar filtros como:

- **e) Plaza:** Digite el rango de plazas para realizar su balance.
- **f) Agencia:** Digite el rango de agencias para realizar su balance.
- **g) Línea:** Digite el rango de la línea.
- **h) Financiador:** Digite el rango del financiador.
- **i) Detallado:** Marque la casilla en caso de que desee generar el reporte detallado.
- **j) Generar:** Seleccione qué tipo de formato de salida tendrá su reporte.

Para generar el reporte debe hacer clic en el botón de generación.

### 6.10 Balance General x Columnas II

Esta opción genera un balance general por columnas.

*FIGURA 52 — Pantalla de Balance General x Columnas II.*

- **a) Moneda:** Digite o busque la moneda en la que desea el reporte.
- **b) T/C:** Este campo se generará automáticamente cuando elija la moneda.
- **c) Fecha:** Digite o seleccione el rango de fechas para realizar su balance.
- **d) Nivel:** Seleccione a qué nivel de la cuenta desea generar el reporte.

Puede agregar filtros como:

- **e) Línea:** Digite el rango de la línea.
- **f) Financiador:** Digite el rango del financiador.
- **g) Reporte:** Elegir el filtro, Plaza o Agencia, para el reporte.
- **h) Generar:** Seleccione qué tipo de formato de salida tendrá su reporte.

Para generar el reporte debe hacer clic en el botón de generación.

### 6.11 Estado de Resultados Columnas

Esta opción permite generar un reporte de Estado de Resultados por columna.

*FIGURA 53 — Pantalla de Estado de Resultados Columnas.*

- **a) Moneda:** Digite o busque la moneda en la que desea el reporte.
- **b) T/C:** Este campo se generará automáticamente cuando elija la moneda.
- **c) Fecha:** Digite o seleccione el rango de fechas para realizar su balance.
- **d) Nivel:** Seleccione a qué nivel de la cuenta desea generar el reporte.

Puede agregar filtros como:

- **e) Línea:** Digite el rango de la línea.
- **f) Financiador:** Digite el rango del financiador.
- **g) Reporte:** Elegir el filtro, Plaza o Agencia, para el reporte.
- **h) Generar:** Seleccione qué tipo de formato de salida tendrá su reporte.

Para generar el reporte debe hacer clic en el botón de generación.

### 6.12 Determinación Patrimonio DEG

Esta opción permite generar el patrimonio DEG.

*FIGURA 54 — Pantalla de Determinación Patrimonio DEG.*

- **a) Fecha:** Digite la fecha a la cual desea generar el patrimonio.

Para generar el reporte debe hacer clic en el botón de generación.

### 6.13 Estado Resultado Resumido

Esta opción permite generar el estado de resultados resumido.

*FIGURA 55 — Pantalla de Estado Resultado Resumido.*

- **a) Fecha Inicial:** Seleccione la fecha inicial desde la cual iniciará el reporte.
- **b) Fecha Final:** Seleccione la fecha final en la cual terminará el reporte.
- **c) Moneda:** Seleccione la moneda sobre la cual se generará el reporte.

Para generar el reporte debe hacer clic en el botón de generación.

---

*© AXON SRL, Octubre 2018 — Realizado por: Dpto. de Operaciones*
