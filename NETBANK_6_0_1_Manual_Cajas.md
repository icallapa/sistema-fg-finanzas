# MANUAL DE USUARIO — MÓDULO CAJAS "NETBANK 6.0.1"

**SOLUCIONES DE TECNOLOGÍA DE INFORMACIÓN — AXON Software Inteligente**

*Sistema de procesamiento transaccional que responde a las necesidades dinámicas de la industria bancaria y financiera.*

Santa Cruz - Bolivia

**Versión 6.0.1**
© AXON SRL - Octubre 2019 · Realizado por: Dpto. de Operaciones

---

## MÓDULO CAJAS

### Introducción

**Módulo Cajas.** Este módulo es el encargado de la administración de los parámetros de caja. Así también se encarga de todas las transacciones que conllevan efectivo, ya sean cobros y/o pagos en efectivo. Gestiona todos los permisos de los cajeros. Contiene una gama de reportes, como saldos en caja y saldos como institución.

### Contenido

1. [Parámetros](#1-parámetros)
   - 1.1 Tipos de movimiento
   - 1.2 Tipos de movimiento (parámetros contables de monedas)
   - 1.3 Conceptos
2. [Mantenimiento](#2-mantenimiento)
   - 2.1 Mantenimiento de cajas
   - 2.2 Autorización compra/venta de divisas
   - 2.3 Asignación usuario moneda y montos límites
3. [Caja](#3-caja)
   - 3.1 Compra/venta de divisas
   - 3.2 Ingreso varios a caja
   - 3.3 Ingreso varios - facturación
   - 3.4 Egresos varios
   - 3.5 Traspasos de cajas
   - 3.6 Ingreso de saldos de cajero
   - 3.7 Cuadre de cajas
4. [Préstamos](#4-préstamos)
   - 4.1 Desembolso préstamo en efectivo
   - 4.2 Desembolso préstamo en efectivo (orden desde módulo de préstamos)
   - 4.3 Cobro préstamos en efectivo
   - 4.4 Cobro préstamos por caja
5. [Giros](#5-giros)
   - 5.1 Cobro de giros
   - 5.2 Pago de giros
6. [Servicio a instituciones](#6-servicio-a-instituciones)
   - 6.1 Cobro de servicios
   - 6.2 Pago de servicios
7. [Caja de ahorro](#7-caja-de-ahorro)
   - 7.1 Retiro de fondos
   - 7.2 Depósito en efectivo
   - 7.3 Depósito de cheques ajenos Bs
   - 7.4 Depósito de cheques ajenos $us.
   - 7.5 Depósito de cheques ajenos Bs. fuera de hora
   - 7.6 Depósito de cheques ajenos $us. fuera de hora
8. [Depósito a plazo fijo](#8-depósito-a-plazo-fijo)
   - 8.1 Depósito de efectivo DPF
   - 8.2 Pago de efectivo
9. [Procesos especiales](#9-procesos-especiales)
   - 9.1 Cierre diario
   - 9.2 Posteo contable
   - 9.3 Habilitación de módulo
10. [Consultas](#10-consultas)
    - 10.1 Consulta de reversiones
    - 10.2 Consulta de transacciones
11. [Reporte de parámetros](#11-reporte-de-parámetros)
    - 11.1 Listado de conceptos
    - 11.2 Listado de tipos de movimientos

---

## 1. PARÁMETROS

Para iniciar la operativa de este módulo, se deben verificar y completar los parámetros principales que requiere el módulo para iniciar su función. Los parámetros que debe contener el módulo se describen a continuación:

### 1.1 TIPOS DE MOVIMIENTO

En esta opción se permite registrar los diferentes tipos de movimientos que se manejarán en el módulo.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 1.

> 📷 **FIGURA 1** — Pantalla "Tipos de Movimiento" (Tipo: 1 INGRESOS; grilla con Código, Descripción, C.Ctbl., A.Adic.; ejemplos: 1 PRUEBA – 24401101; 2 SOBRANTES EN CAJA – 24402M01).

a) **Tipo:** Coloque el tipo de movimiento a insertar o realice la búsqueda haciendo clic en el botón de binoculares (🔭).
   *Nota.- Previamente parametrizar en los conceptos (CAJA).*
b) **Código:** Este campo representa al motivo, codificado numéricamente. Digite un valor numérico.
c) **Descripción:** Digite la descripción del motivo y presione entrar. Este campo permite ingresar caracteres de tipo alfanumérico (letras y números).
d) **C.Ctbl.:** Digite la cuenta contable donde se imputarán las transacciones que usen el motivo definido.
   *Nota.- Previamente crear las cuentas contables en el plan de cuentas (CONTABILIDAD).*
e) **A.Adic.:** Si la cuenta contable asociada con el motivo tiene un nivel de análisis adicional, digite el valor.
f) Luego de parametrizar los tipos de movimientos haga clic en el botón **Guardar**.
g) En caso de desear eliminar algún Tipo de Movimiento haga clic en el ícono de papelera (🗑).

### 1.2 TIPOS DE MOVIMIENTO

En esta opción se permite registrar las diferentes cuentas contables de las monedas que manejará el sistema.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 2.

> 📷 **FIGURA 2** — Pantalla "Parámetros Contables Monedas" (Moneda: 2 DOLARES AMERICANOS; C.Ctbl.Caja: 11101201 BILLETES Y MONEDAS CAJA CHICA EN DOLARES; C.Ctbl.Dif.Camb.: 54201101 CAMBIO DE MONEDA).

a) **Moneda:** Coloque el dígito de la moneda a configurar o, en su defecto, haga clic en el botón de búsqueda (🔭), con lo cual se desplegarán los datos de las monedas creadas.
b) **C.Ctbl. Caja:** Digite el código de la cuenta contable que se verá afectada por esta moneda o haga clic en el botón de búsqueda para buscar la cuenta correspondiente.
c) **C.Ctbl.Dif.Camb.:** Digite el código de la cuenta contable que se verá afectada por la diferencia por tipo de cambio que se genere en alguna transacción realizada con esta moneda o haga clic en el botón de búsqueda para buscar la cuenta correspondiente.
d) **A.A.:** Si la cuenta contable asociada con el motivo tiene un nivel de análisis adicional, digite el valor.
e) Luego de parametrizar la moneda correspondiente haga clic en el botón **Guardar**.
f) En caso de desear eliminar algún Tipo de Movimiento haga clic en **Eliminar**.

### 1.3 CONCEPTOS

Esta opción permite realizar el mantenimiento de los Conceptos propios de este Módulo. Los datos mandatorios que se deben ingresar en esta opción se detallan en la Figura 3.

> 📷 **FIGURA 3** — Pantalla "Mantenimiento de Conceptos" (Prefijo: 1 TIPOS DE MOVIMIENTO; códigos 1 INGRESOS, 2 EGRESOS, 3 TRASPASOS, 4 CAMBIOS, 40 DEBITO CON EMISION DE FACTURAS, 48 LIBERACION CHEQUES AJENOS, 49 RECEPCION CHEQUES AJENOS, 50 TRANSACCIONES DE CTAS.CTES, 51 TRANSACCIONES CAJA DE AHORRO).

a) **Prefijo:** Código del Prefijo correspondiente al concepto que se desea modificar. Para ver un listado de prefijos ya registrados, haga clic en el botón de los binoculares para realizar una búsqueda.
b) **Código:** Código correlativo al que pertenecerá el concepto del prefijo definido.
c) **Descripción:** Descripción del correlativo para el concepto definido.
d) **Abreviación:** Abreviación que identificará al concepto que se está definiendo.

Para guardar y registrar los parámetros debe hacer clic en el botón **Guardar**.

---

## 2. MANTENIMIENTO

Con las siguientes opciones le permitirá realizar el mantenimiento de las cajas y de algunas transacciones:

### 2.1 MANTENIMIENTO DE CAJAS

Esta opción le permitirá realizar los mantenimientos de cajas de los diferentes usuarios que interactúan con el sistema (Figura 4).

> 📷 **FIGURA 4** — Pantalla "Mantenimiento de Cajas" (Caja: 9; Descripción: RUDDY VON; Cajero: RVL; Agencia: 50 OFICINA CENTRAL; Límite Inferior: 99999.00 Bs.; Límite Superior: 999999.0 Bs.; Fecha de Apertura, Usuario, Hora; grilla Moneda / Saldo / Último movimiento).

a) **Caja:** Digite el código de la caja que usará; si este número de caja ya existe devolverá los datos.
b) **Descripción:** Digite el nombre de la caja a utilizar; tomar en cuenta que puede ser un nombre de persona o de estación de trabajo.
c) **Cajero:** Digite el usuario del cajero que utilizará esta caja o, en su defecto, realice la búsqueda haciendo clic en el botón de búsqueda.
d) **Agencia:** Este campo se autollenará cuando elija el cajero que utilizará la caja.
e) **Fecha Apertura:** Este campo se llenará con la fecha en que se realiza la habilitación o cambio de la caja.
f) **Usuario:** Este campo se tomará del usuario que realiza el cambio o habilitación de la caja.
g) **Hora:** Este campo se tomará de la hora en que se realiza el cambio o habilitación de la caja.
h) En la parte inferior se registrará el efectivo que maneja dicha caja; si la caja acaba de ser creada, no aparecerán datos.

### 2.2 AUTORIZACIÓN COMPRA/VENTA DE DIVISAS

Con esta opción podrá autorizar Compra/Venta de divisas con tipo de cambio preferencial.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 5.

> 📷 **FIGURA 5** — Pantalla "Autorización Compra/Venta de Divisas" (Usuario Autoriza: SUP; Concepto: 1 AUTORIZACION CAMBIO DE DIVISAS; Cód. Cliente: 35775; Moneda recibida: 2 DOLARES AMERICANOS; Monto recibido: 10000.00 $US; Moneda a entregar: 1 BOLIVIANOS; Monto a entregar: 68500.00 Bs.; T/C recibido: 6.850000; T/C entrega: 1.000000).

a) **No. Autorización:** Se generará un código de autorización para la transacción.
b) **Usuario autoriza:** Digite el usuario que autorizará la transacción.
c) **Clave:** Debe colocar la clave del usuario que digitó en el recuadro anterior.
d) **Concepto:** Debe colocar el código del concepto por el cual se está autorizando; en su defecto, realizar la búsqueda del mismo.
e) **Cód. Cliente:** Digite el código del cliente que realizará la transacción de cambio de divisas o, en su defecto, realice la búsqueda del mismo con el control que tiene al lado izquierdo.
f) **Recibí de:** Este campo se llenará automáticamente con el llenado del cód. cliente anteriormente.
g) **Moneda recibida:** Seleccione del combo la moneda que esté recibiendo.
h) **Monto Recibido:** Digite el monto recibido.
i) **Confirmar monto:** Repita el monto recibido.
j) **Moneda a entregar:** Seleccione del combo la moneda que se entregará.
k) **Monto a entregar:** El sistema calculará automáticamente este campo.
l) **T/C recibido:** Se deberá colocar el tipo de cambio preferencial que se usará para este cambio.
m) **T/C entrega:** Se deberá colocar el tipo de cambio preferencial que se usará para este cambio.

### 2.3 ASIGNACIÓN USUARIO MONEDA Y MONTOS LÍMITES

Esta opción permite realizar la configuración de los montos por moneda para cada usuario.

Los datos mandatorios que se deben ingresar en esta opción se detallan en la Figura 6.

> 📷 **FIGURA 6** — Pantalla "Asignación Usuario moneda y montos límites" (Usuario: ADM ADMINISTRADOR; Moneda: 1 BOLIVIANOS; Monto Mínimo: 1.00; Monto Máximo: 10000000.00).

a) **Usuario:** Digite el código del usuario al cual se le asignarán los montos; en caso de no conocer el código haga clic en el botón de búsqueda para listar los usuarios.
b) **Moneda:** Digite la moneda o haga clic en el botón de búsqueda, luego elija la moneda de la lista.
c) **Monto Mínimo:** Digite el monto mínimo que se le asignará al usuario.
d) **Monto Máximo:** Digite el monto máximo que se le asignará al usuario.
e) Una vez registrados todos los datos haga clic en **Guardar**.

---

## 3. CAJA

Con las siguientes opciones le permitirá realizar las transacciones que se realizarán en caja:

### 3.1 COMPRA/VENTA DE DIVISAS

Esta opción le permitirá realizar los mantenimientos de cajas de los diferentes usuarios que interactúan con el sistema (Figura 7).

> 📷 **FIGURA 7** — Pantalla "Compra/Venta de Divisas" (No. Cambio, Carnet Identidad, Cód. Cliente: 35775, Recibí de, NIT, Moneda recibida: 2 DOLARES AMERICANOS, Monto recibido: 100.00 $US, Moneda a entregar: 1 BOLIVIANOS, Monto a entregar: 685.00 Bs., Tipo de Cambio: $US->BS. 6.850000, Detalle, No. Documento, No. Cambio Asignado; botones Autorización, Monto Entregar, Modificar T/C).

a) **No. Cambio:** Este es autonumérico.
b) **Cód. Cliente:** Se debe colocar el código del cliente que realizará el cambio de divisa o lo puede buscar con el control de búsqueda al lado derecho del campo.
c) *Nota.- Se puede registrar al cliente en (Módulo General → Clientes → Registro de Clientes).*
d) **Recibí de:** Si eligió o colocó un cód. cliente válido, este campo se llenará automáticamente; de no ser así, colocar el nombre de la persona o institución por la cual se está realizando el cambio de divisas.
e) **Moneda recibida:** Debe seleccionar del combo la moneda que se recibe.
f) **Monto recibido:** Debe digitar el monto a recibir del cliente.
g) **Confirmar Monto:** Debe repetir el monto a recibir del cliente.
h) Luego de realizar la operación haga clic en el botón **Guardar**.

### 3.2 INGRESO VARIOS A CAJA

Con esta opción podrá realizar ingresos de efectivo en la caja del usuario.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 8.

> 📷 **FIGURA 8** — Pantalla "Ingresos Varios a Caja" (No. Transacción, Recibí de: JUAN PEREZ, Por concepto de: 1 SOBRANTES EN CAJA, La suma de: 0.11, Repetir monto, Moneda: 1 BOLIVIANOS, T. Cambio: 1.000000, Monto ITF: 0.00, Total Ingreso: 0.11, Número de Doc., Glosa, No. Caja: 8 ADMINISTRADOR).

a) **Recibí de:** Digite el nombre de la persona que entrega el monto.
b) **Por Concepto de:** Digite el código del concepto del porqué de la entrega del monto o utilice la opción buscar que se tiene al lado derecho.
   - *Nota.- Los conceptos de ingresos deben ser asignados a los usuarios que correspondan; verificar el manual del Módulo Administrador.*
c) **La suma de:** Digite el monto recibido.
d) **Repetir Monto:** Digite el monto recibido.
e) **Moneda:** Elija del combo la moneda con la cual registrará el ingreso.
f) *Nota.- La moneda debe haber sido parametrizada previamente en el Módulo General.*
g) **Glosa:** Digite el detalle por el cual se está realizando el ingreso.

### 3.3 INGRESO VARIOS - FACTURACIÓN

Esta opción le permite realizar el ingreso de efectivo los cuales son facturados a favor del cliente.

Los datos mandatorios que se deben ingresar en esta opción se detallan en la Figura 9.

> 📷 **FIGURA 9** — Pantalla "Ingresos Varios - Facturación" (Recibí de: JUAN PEREZ, NIT, Por concepto de: 1 REPOSICION DE FORMULARIOS, La suma de: 100.00, Moneda: 1 BOLIVIANOS, T. Cambio: 1.000000, Monto ITF: 0.30, Total Ingreso: 100.30, ícono Facturación, No. Caja: 8 ADMINISTRADOR).

a) **Recibí de:** Digite el nombre de la persona que entrega el monto.
b) **Por Concepto de:** Digite el código del concepto del porqué de la entrega del monto o utilice la opción buscar que se tiene al lado derecho.
   - *Nota.- Los conceptos de ingresos deben ser asignados a los usuarios que correspondan; verificar el manual del Módulo Administrador.*
c) **La suma de:** Digite el monto recibido.
d) **Repetir Monto:** Digite el monto recibido.
e) **Moneda:** Elija del combo la moneda con la cual registrará el ingreso.
f) *Nota.- La moneda debe haber sido parametrizada previamente en el Módulo General.*
g) **Glosa:** Digite el detalle por el cual se está realizando el ingreso.

### 3.4 EGRESOS VARIOS

Esta opción le permite realizar el egreso de efectivo de la caja del usuario.

Los datos mandatorios que se deben ingresar en esta opción se detallan en la Figura 10.

> 📷 **FIGURA 10** — Pantalla "Egresos Varios a Caja" (Entregue a: JUAN PEREZ, Por concepto de: 1 FALTANTE EN CAJA, La suma de: 10.48, Moneda: 1 BOLIVIANOS, botón Modificar T/C, T. Cambio: 1.000000, Monto ITF: 0.00, Total Egreso: 10.48, No. Caja: 8 ADMINISTRADOR).

a) **Entregué de:** Digite el nombre de la persona que entrega el monto.
b) **Por Concepto de:** Digite el código del concepto del porqué de la entrega del monto o utilice la opción buscar que se tiene al lado derecho.
   - *Nota.- Los conceptos de ingresos deben ser asignados a los usuarios que correspondan; verificar el manual del Módulo Administrador.*
c) **La suma de:** Digite el monto recibido.
d) **Repetir Monto:** Digite el monto recibido.
e) **Moneda:** Elija del combo la moneda con la cual registrará el ingreso.
f) *Nota.- La moneda debe haber sido parametrizada previamente en el Módulo General.*
g) **Glosa:** Digite el detalle por el cual se está realizando el ingreso.

### 3.5 TRASPASOS DE CAJAS

Esta opción le permite realizar traspasos de efectivo entre los cajeros de la misma agencia.

Los datos mandatorios que se deben ingresar en esta opción se detallan en la Figura 11.

> 📷 **FIGURA 11** — Pantalla "Traspasos de Cajas" (Caja Origen: 8 ADMINISTRADOR; Caja Destino: 9 RUDDY VON; Moneda: 1 BOLIVIANOS; Importe: 15000.00 Bs.; Confirmar monto; Tipo de Cambio: 6.860000; No. Documento; Detalle).

a) **No. Trans.:** Este campo es autonumérico y se genera al guardar la transacción.
b) **Caja Origen:** Puede digitar el número de caja o, en su defecto, usar el control de búsqueda al lado izquierdo.
c) **Caja Destino:** Puede digitar el número de caja o, en su defecto, usar el control de búsqueda al lado izquierdo.
d) *Nota.- Los códigos de cajas deben estar activos y asignados a algún usuario (CAJA → Mantenimiento → Mantenimiento de Cajas).*
e) **Importe:** Digite el importe a ser traspasado a la caja destino.
f) **Moneda:** Seleccione el código de la moneda a ser utilizada.
   *Nota.- La moneda debe haber sido parametrizada previamente en el Módulo General.*
g) **Tipo de Cambio:** Este campo se generará automáticamente según la moneda que sea utilizada.
h) **Detalle:** Puede colocar una glosa o detalle de la transacción que está siendo realizada.

### 3.6 INGRESO DE SALDOS DE CAJERO

Esta opción le permite registrar el efectivo con el cual cuentan los cajeros al momento de cerrar su caja.

Los datos mandatorios que se deben ingresar en esta opción se detallan en la Figura 12.

> 📷 **FIGURA 12** — Pantalla "Ingreso de Saldos de Cajero" (Nro. Caja: 8; Descripción: POR DESIGNAR; Cajero: ADM ADMINISTRADOR; Fecha Saldos; Usuario; botón Mostrar Saldo; grilla Moneda / Descripción / Saldo: 1 BOLIVIANOS BS., 2 DOLARES $US.).

a) Los campos aparecerán llenos a excepción de la parte de abajo que dice moneda. Al hacer clic en la moneda de la cual se llenarán los cortes, emergerá una ventana con los cortes respectivos en el cual deberá llenar el campo cantidad, como se muestra en la imagen.
b) Al terminar de registrar el efectivo se deberá hacer clic en el botón de cierre; esto cerrará la ventana.
c) Luego de registrar todo el efectivo hacemos clic en **Guardar**.

### 3.7 CUADRE DE CAJAS

Esta opción le permite al supervisor de agencias o de cajeros verificar si, al momento de realizar el cierre, el usuario ha cuadrado su caja.

Los datos mandatorios que se deben ingresar en esta opción se detallan en la Figura 13.

> 📷 **FIGURA 13** — Pantalla "Cuadre de Cajas" (Nro. Caja: 8; grilla Moneda / Descripción / Saldo Día / Saldo Cajero / Sobrantes(+) Faltantes(-): BOLIVIANOS BS. -35644.88 / 1.80 / 35646.68; DOLARES $US. 23600.00 / 183.00 / -23417.00).

a) Esta opción le permitirá realizar el cuadre de efectivo contra las transacciones realizadas.
b) *Nota.- Para generar este cuadre, deberá primeramente registrar su efectivo en (CAJA → Caja → Reg. Efectivo x Corte).*
c) El efectivo ingresado por su persona aparecerá en la columna **Saldo Cajero**, y el efectivo movido según el sistema aparecerá en la columna **Saldo Día**.

---

## 4. PRÉSTAMOS

En las siguientes opciones el cajero podrá realizar las transacciones de préstamos que se realizan en efectivo, como ser desembolsos y cobros de préstamos.

### 4.1 DESEMBOLSO PRÉSTAMO EN EFECTIVO

En esta opción se permite realizar desembolsos en efectivo directamente en caja de los diferentes préstamos.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 14.

> 📷 **FIGURA 14** — Pantalla "Desembolso Préstamo en Efectivo" (Nro. Trans, Préstamo, Tipo Ptmo., Tipo Doc., Nro. Doc., Nro. Doc., Cliente, Aprobado, T/C: 6.86, Día Pago, Fecha P.Pago, Impt. Capital; grilla Código / Descripción / Monto; TOTAL; Monto a desembolsar).

a) **Nro. Trans:** Al realizar la transacción se generará este código automáticamente; en caso de querer reimprimir algún desembolso realizado por el usuario, haga clic en el botón de búsqueda.
b) **Préstamo:** Digite el número de préstamo del cual se realizará el desembolso; en caso de no conocer el número de préstamo, haga clic en el botón de búsqueda.
c) Los siguientes campos se llenarán automáticamente y visualizará diferentes datos.
d) Luego de llenar los datos obligatorios haga clic en el botón **Guardar**.
e) En caso de desear eliminar algún Tipo de Movimiento haga clic en **Eliminar**; tomar en cuenta que se le pedirá autorización para realizar la eliminación.

### 4.2 DESEMBOLSO PRÉSTAMO EN EFECTIVO

En esta opción se permite realizar desembolsos en efectivo cuya orden se hubiera enviado desde el módulo de préstamos.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 15.

> 📷 **FIGURA 15** — Pantalla "Desembolso Préstamo en caja" (N° transacción, N° Tran. Prest., Entregue a, CI, Importe Capital, Por concepto de: 1 DESEMBOLSO DE PRESTAMO, La suma de, Confirmar, Moneda, N° Caja: 8 ADMINISTRADOR, Detalle).

a) **Nro. Transacción:** Al realizar la transacción se generará este código automáticamente; en caso de querer reimprimir algún desembolso realizado por el usuario, haga clic en el botón de búsqueda.
b) **Nro. Tran. Prest.:** Digite el número de transacción de desembolso enviada desde el módulo de préstamos comerciales.
c) **La suma de:** Deberá digitar el monto de desembolso del préstamo.
d) **Confirmar:** Deberá digitar nuevamente el monto de desembolso del préstamo.
e) **Detalle:** Digitar algún detalle u observación de la transacción.
f) Los siguientes campos se llenarán automáticamente y visualizará diferentes datos.
g) Luego de llenar los datos obligatorios haga clic en el botón **Guardar**.
h) En caso de desear eliminar algún Tipo de Movimiento haga clic en **Eliminar**; tomar en cuenta que se le pedirá autorización para realizar la eliminación.

### 4.3 COBRO PRÉSTAMOS EN EFECTIVO

En esta opción se permite realizar cobros de préstamos directamente en caja.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 16.

> 📷 **FIGURA 16** — Pantalla "Cobro Préstamos en Efectivo" (Nro. Trans., Nro. Pres.: 10027655, Tipo Pres.: 13 DPF OTROS(ANT), Tipo Doc.: 1 CEDULA DE IDENTIDAD, N° de Doc.: 6202723SC, Cliente: OYOLA ROBERT, T/C: 6.86000, Monto: 1275.86 Bs. con enlace "Procesar"; Capital: 902.19; Interés: 360.87; 12 SEGURO-DESGRAVAMEN 12.80; I.T.F: 0.00; TOTAL: 1275.86 Bs.; Monto a Cobrar: 1275.86 Bs.).

a) **Nro. Trans:** Al realizar la transacción se generará este código automáticamente; en caso de querer reimprimir algún desembolso realizado por el usuario, haga clic en el botón de búsqueda.
b) **Nro. Pres.:** Digite el número de préstamo del cual realizará el cobro; en caso de no conocer el número de préstamo podrá hacer clic en el botón de búsqueda.
c) **Monto:** Deberá digitar el monto que el cliente realizará como pago del préstamo; luego deberá hacer clic en el botón **Procesar**.
d) Los siguientes campos se llenarán automáticamente y visualizará diferentes datos.
e) Luego de llenar los datos obligatorios haga clic en el botón **Guardar**.
f) En caso de desear eliminar algún Tipo de Movimiento haga clic en **Eliminar**; tomar en cuenta que se le pedirá autorización para realizar la eliminación.

### 4.4 COBRO PRÉSTAMOS POR CAJA

En esta opción se permite realizar cobros de préstamos que se hubieran generado en el módulo de préstamos.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 17.

> 📷 **FIGURA 17** — Pantalla "Cobro de Préstamos en Caja" (N° transacción, N° Tran. Prest., Recibí de, CI, Por concepto de: 2 COBRO DE PRESTAMOS, La suma de, Confirmar, Moneda, N° Caja: 8 ADMINISTRADOR, Detalle).

a) **Nro. Transacción:** Al realizar la transacción se generará este código automáticamente; en caso de querer reimprimir algún desembolso realizado por el usuario, haga clic en el botón de búsqueda.
b) **Nro. Tran. Prest.:** Digite el número de transacción de desembolso enviada desde el módulo de préstamos comerciales.
c) **La suma de:** Deberá digitar el monto de desembolso del préstamo.
d) **Confirmar:** Deberá digitar nuevamente el monto de desembolso del préstamo.
e) **Detalle:** Digitar algún detalle u observación de la transacción.
f) Los siguientes campos se llenarán automáticamente y visualizará diferentes datos.
g) Luego de llenar los datos obligatorios haga clic en el botón **Guardar**.
h) En caso de desear eliminar algún Tipo de Movimiento haga clic en **Eliminar**; tomar en cuenta que se le pedirá autorización para realizar la eliminación.

---

## 5. GIROS

En las siguientes opciones el cajero podrá realizar las transacciones de giros entre las agencias de la institución o giros internacionales.

### 5.1 COBRO DE GIROS

En esta opción se permite realizar cobro de los giros que serán enviados desde una agencia hacia otra.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 18.

> 📷 **FIGURA 18** — Pantalla "Cobro de Giro por Caja" (Nro. Trans., Nro. de Giro, Remitente, Importe, CAJA: 8 ADMINISTRADOR).

a) **Nro. Trans:** Al realizar la transacción se generará este código automáticamente; en caso de querer reimprimir algún cobro de giro realizado por el usuario, haga clic en el botón de búsqueda.
b) **Nro. De Giro:** Digite el número de giro que se generó previamente en el módulo de giros; en caso de no conocer el número, haga clic en el botón de búsqueda.
c) Los siguientes campos se llenarán automáticamente y visualizará diferentes datos.
d) Luego de llenar los datos obligatorios haga clic en el botón **Guardar**.
e) En caso de desear eliminar algún Tipo de Movimiento haga clic en **Eliminar**; tomar en cuenta que se le pedirá autorización para realizar la eliminación.

### 5.2 PAGO DE GIROS

En esta opción se permite realizar pago de giros al cliente.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 19.

> 📷 **FIGURA 19** — Pantalla "Pago de Giros por Caja" (Nro. Trans., Nro. de Giro, Beneficiario, Importe, CAJA: 8 ADMINISTRADOR).

a) **Nro. Trans:** Al realizar la transacción se generará este código automáticamente; en caso de querer reimprimir algún cobro de giro realizado por el usuario, haga clic en el botón de búsqueda.
b) **Nro. De Giro:** Digite el número de giro que se generó previamente en el módulo de giros; en caso de no conocer el número, haga clic en el botón de búsqueda.
c) Los siguientes campos se llenarán automáticamente y visualizará diferentes datos.
d) Luego de llenar los datos obligatorios haga clic en el botón **Guardar**.
e) En caso de desear eliminar algún Tipo de Movimiento haga clic en **Eliminar**; tomar en cuenta que se le pedirá autorización para realizar la eliminación.

---

## 6. SERVICIO A INSTITUCIONES

En las siguientes opciones el cajero podrá realizar las transacciones de servicios a instituciones que se realizan en efectivo.

### 6.1 COBRO DE SERVICIOS

En esta opción se permite realizar cobro de los diferentes servicios que se brinden dentro de su institución.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 20.

> 📷 **FIGURA 20** — Pantalla "Cobro de Servicio en Efectivo" (Nro. Transacción, Servicio: 1 CUENTAS POR PAGAR POR GIROS LPZ M/E, Usuario: 1 JUAN PEREZ, Nro. Documento, Importe: 100.00, Confirmar Importe: 100.00 DOLARES AMERICANOS, Colillas Cobradas: 1, Detalle, CAJA: 999 ADMINISTRADOR).

a) **Nro. Trans:** Al realizar la transacción se generará este código automáticamente; en caso de querer reimprimir algún cobro de servicio realizado por el usuario, haga clic en el botón de búsqueda.
b) **Servicio:** Digite el número de servicio que se registró en el módulo de servicio a instituciones; en caso de no conocer el código del servicio, haga clic en el botón de búsqueda.
c) **Usuario:** Digite el código del usuario del servicio; en caso de no conocer el código del usuario, haga clic en el botón de búsqueda.
d) **Nro. Documento:** Este número se genera automáticamente dependiendo de qué cuota se cobrará.
e) **Importe:** El sistema automáticamente mostrará el importe que está previamente parametrizado; si el servicio no tiene monto predefinido deberá colocar el monto que se cobrará al cliente.
f) **Confirmar Importe:** Se repetirá el importe que se encuentra en la casilla de arriba.
g) **Colillas Cobradas:** Deberá colocar la cantidad de colillas a ser cobradas.
h) **Detalle:** Puede colocar una glosa de detalle con respecto al cobro.
i) Luego de llenar todos los datos anteriormente indicados haga clic en **Guardar**.

### 6.2 PAGO DE SERVICIOS

En esta opción se permite realizar pago de servicios que maneje la institución.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 21.

> 📷 **FIGURA 21** — Pantalla "Pago de Servicios en Efectivo" (Nro. Trans., Servicio: 200 PAGO RENTA DIGNIDAD, Usuario: 1 WILMA RONCAL, Nro. Doc., Importe: 100.00, Confirmar Importe: 100.00 BOLIVIANO, Detalle, CAJA: 999 ADMINISTRADOR).

a) **Nro. Trans:** Al realizar la transacción se generará este código automáticamente; en caso de querer reimprimir algún pago de servicio realizado por el usuario, haga clic en el botón de búsqueda.
b) **Servicio:** Digite el número de servicio que se registró en el módulo de servicio a instituciones; en caso de no conocer el código del servicio, haga clic en el botón de búsqueda.
c) **Usuario:** Digite el código del usuario del servicio; en caso de no conocer el código del usuario, haga clic en el botón de búsqueda.
d) **Nro. Doc:** Este número se genera automáticamente dependiendo de qué cuota se cobrará.
e) **Importe:** El sistema automáticamente mostrará el importe que está previamente parametrizado; si el servicio no tiene monto predefinido deberá colocar el monto que se cobrará al cliente.
f) **Confirmar Importe:** Se repetirá el importe que se encuentra en la casilla de arriba.
g) **Detalle:** Puede colocar una glosa de detalle con respecto al cobro.
h) Luego de llenar todos los datos anteriormente indicados haga clic en **Guardar**.

---

## 7. CAJA DE AHORRO

En las siguientes opciones el cajero podrá realizar las transacciones de caja de ahorro que se realizan en efectivo.

### 7.1 RETIRO DE FONDOS

En esta opción se permite realizar retiro de fondos de las diferentes cajas de ahorro.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 22.

> 📷 **FIGURA 22** — Pantalla "Retiro de Fondos" (Número Transacción, Número Cuenta, Nro. Libreta (Búsqueda), CI, NIT, Retirado por, Tipo de Cuenta: CAJAS DE AHORRO PERSONAS NATURALES, Manejo: INDIVIDUAL, Moneda: 1 - BOLIVIANOS BS., Importe a Retirar, Repetir Importe a Retirar, T/C, Importe Cuenta: BOLIVIANOS, Comisión con enlace "Verificar Autorización", Retirado Por, Instrucciones: APERTURA CAJA DE AHORRO, CAJA: 8 ADMINISTRADOR).

a) **Número de transacción:** Este es un campo autonumérico, no se debe llenar; si desea recuperar en pantalla alguna transacción previamente realizada, haga clic en el botón de búsqueda.
b) **Número de cuenta:** Digite el número de la cuenta y presione la tecla `<TAB>` o realice la búsqueda de la misma haciendo clic en el botón de búsqueda; si se tuviera habilitada la regla de negocio 28, aparecerá el botón de búsqueda.
c) Toda la información de la cuenta digitada se muestra en los campos siguientes a este:
d) **CI, NIT, Retirado por, Tipo de Cuenta.**
e) **Moneda:** Seleccione la moneda que utilizará para el retiro.
f) *Nota.- La moneda debe haber sido parametrizada previamente en el Módulo General.*
   **Importe:** Digite el importe a retirar y presione `<TAB>`.
g) **Repetir Importe a Retirar:** Repita el monto del Importe.
h) **T/C:** Le aparecerá el Tipo de Cambio calculado desde Bs.
i) **Comisión:** Se debe verificar la autorización en el MÓDULO DE CAJA DE AHORRO.
j) En caso de que su institución utilice libretas de ahorro use el botón **Libreta**.
k) Luego de registrar todos los datos realice clic en **Guardar** para hacer efectiva la transacción.

### 7.2 DEPÓSITO EN EFECTIVO

En esta opción se permite realizar depósito en efectivo en caja de ahorro.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 23.

> 📷 **FIGURA 23** — Pantalla "Depósito de efectivo" (Nro. Depósito, Fecha, No. Cuenta, Nro. Libreta (Búsqueda), Tipo de Cuenta: CAJAS DE AHORRO PERSONAS NATURALES, Moneda: 1 - BOLIVIANOS BS., Importe: 15000.00, Confirmar Importe: 15000.00, T. Cambio: 1.000000, Importe Mov.: 15000.00 BOLIVIANOS, Comisión: 0.00 con enlace "Verificar Autorización", Depósito por, Nro. Doc. con enlace "Rifas", Caja: 8 ADMINISTRADOR).

a) **Nro. Depósito:** Este es un campo autonumérico, no se debe llenar.
b) **Fecha:** Este campo lo tomará de la fecha actual de su sistema.
c) **No. cuenta:** Digite el número de la cuenta y presione la tecla `<TAB>` o realice la búsqueda de la misma haciendo clic en el botón de búsqueda; si se tuviera habilitada la regla de negocio 28, aparecerá el botón de búsqueda.
d) **Moneda:** Seleccione la moneda que utilizará para el retiro.
e) *Nota.- La moneda debe haber sido parametrizada previamente en el Módulo General.*
   **Importe:** Digite el importe a depositar y presione `<TAB>`.
f) **Confirmar Importe:** Repita el monto del Importe.
g) **T. Cambio:** Le devolverá el tipo de cambio de la moneda de su cuenta.
h) **Importe Mov.:** Le devolverá el valor de su depósito en la moneda que corresponde.
i) **Comisión:** Se debe verificar la autorización en el MÓDULO DE CAJA DE AHORRO.
j) **Depósito por:** Deberá llenar este campo con el nombre de la persona o institución que realiza el depósito.
k) **Nro. Doc.:** Se generará automáticamente.
l) Luego de terminar de colocar los datos haga clic en **Guardar**.

### 7.3 DEPÓSITO DE CHEQUES AJENOS BS

En esta opción se permite realizar depósito de cheques ajenos en Bs.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 24.

> 📷 **FIGURA 24** — Pantalla "Depósito Cheques Bancos Locales en MN" (Nro. Trans., Nro. Doc., Fecha, Nro. Cuenta, Depositado por, Tipo de Cambio: 1.00000; Detalle: Banco 010030000 BANCO MERCANTIL SANTA CRUZ S.A, Cuenta, Cheque, Importe: 15000.00, enlaces "Insertar Cheques" y "Limpiar"; grilla Banco / Cuenta / Cheque / Importe / Modificar / Borrar; Total Deposito Mn.; Total Movimiento Bs.).

a) **Nro. Trans:** Se genera un número automáticamente.
b) **Nro. Cuenta:** Digite el número de cuenta a la cual va a realizar su depósito o, en su defecto, realice la búsqueda haciendo clic en el botón de búsqueda.
c) **Depositado por:** Digite el nombre de la persona o institución que realiza el depósito.
d) **Tipo de Cambio:** Se llenará automáticamente con el parámetro que tenga sus tipos de cambio.
e) **Banco:** Realice la búsqueda del banco al que pertenece el cheque haciendo clic en el botón de búsqueda.
f) **Cuenta:** Debe colocar el número de cuenta a la que pertenece el cheque.
g) **Cheque:** Deberá colocar el número del cheque.
h) **Importe:** Debe colocar el importe que se encuentra en el cheque.
i) Luego de terminar de colocar los datos haga clic en **Guardar**.

### 7.4 DEPÓSITO DE CHEQUES AJENOS $us.

En esta opción se permite realizar depósito de cheques ajenos en $us.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 25.

> 📷 **FIGURA 25** — Pantalla "Depósito Cheque Bancos Locales en $US" (Nro. Trans., Nro. Doc., Fecha, Nro. Cuenta, Depositado por, Tipo de Cambio: 6.85000 $us.->Bs. 6.85000; Detalle: Banco 010090000 BANCO BISA S.A., Cuenta: 159487326, Cheque: 12345678, Importe: 14500.00; grilla de cheques; Total Deposito $us.; Total Movimiento Bs.).

a) **Nro. Trans:** Se genera un número automáticamente.
b) **Nro. Cuenta:** Digite el número de cuenta a la cual va a realizar su depósito o, en su defecto, realice la búsqueda haciendo clic en el botón de búsqueda.
c) **Depositado por:** Digite el nombre de la persona o institución que realiza el depósito.
d) **Tipo de Cambio:** Se llenará automáticamente con el parámetro que tenga sus tipos de cambio.
e) **Banco:** Realice la búsqueda del banco al que pertenece el cheque haciendo clic en el botón de búsqueda.
f) **Cuenta:** Debe colocar el número de cuenta a la que pertenece el cheque.
g) **Cheque:** Deberá colocar el número del cheque.
h) **Importe:** Debe colocar el importe que se encuentra en el cheque.
i) Luego de terminar de colocar los datos haga clic en **Guardar**.

### 7.5 DEPÓSITO DE CHEQUES AJENOS Bs. FUERA DE HORA

En esta opción se permite realizar depósito de cheques fuera de hora en Bs.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 26.

> 📷 **FIGURA 26** — Pantalla "Depósito Cheque Bancos Locales (Fuera de Hora MN)" (Nro. Trans., Nro. Doc., Fecha, Nro. Cuenta, Depositado por: JUAN PEREZ, Tipo de Cambio: 1.00000; Detalle: Banco 010030000 BANCO MERCANTIL SANTA CRUZ S.A, Cuenta, Cheque: 159487, Importe: 15000.00; grilla de cheques; Total Deposito Mn.; Total Movimiento Bs.).

a) **Nro. Trans:** Se genera un número automáticamente.
b) **Nro. Cuenta:** Digite el número de cuenta a la cual va a realizar su depósito o, en su defecto, realice la búsqueda haciendo clic en el botón de búsqueda.
c) **Depositado por:** Digite el nombre de la persona o institución que realiza el depósito.
d) **Tipo de Cambio:** Se llenará automáticamente con el parámetro que tenga sus tipos de cambio.
e) **Banco:** Realice la búsqueda del banco al que pertenece el cheque haciendo clic en el botón de búsqueda.
f) **Cuenta:** Debe colocar el número de cuenta a la que pertenece el cheque.
g) **Cheque:** Deberá colocar el número del cheque.
h) **Importe:** Debe colocar el importe que se encuentra en el cheque.
i) Luego de terminar de colocar los datos haga clic en **Guardar**.

### 7.6 DEPÓSITO DE CHEQUES AJENOS $us. FUERA DE HORA

En esta opción se permite realizar depósito de cheques fuera de hora en $us.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 27.

> 📷 **FIGURA 27** — Pantalla "Depósito Cheque Bancos Locales (Fuera de Hora MN)" (misma estructura que la Figura 26).

a) **Nro. Trans:** Se genera un número automáticamente.
b) **Nro. Cuenta:** Digite el número de cuenta a la cual va a realizar su depósito o, en su defecto, realice la búsqueda haciendo clic en el botón de búsqueda.
c) **Depositado por:** Digite el nombre de la persona o institución que realiza el depósito.
d) **Tipo de Cambio:** Se llenará automáticamente con el parámetro que tenga sus tipos de cambio.
e) **Banco:** Realice la búsqueda del banco al que pertenece el cheque haciendo clic en el botón de búsqueda.
f) **Cuenta:** Debe colocar el número de cuenta a la que pertenece el cheque.
g) **Cheque:** Deberá colocar el número del cheque.
h) **Importe:** Debe colocar el importe que se encuentra en el cheque.
i) Luego de terminar de colocar los datos haga clic en **Guardar**.

---

## 8. DEPÓSITO A PLAZO FIJO

En las siguientes opciones el cajero podrá realizar las transacciones de giros entre las agencias de la institución o giros internacionales.

*(Texto tal como figura en el manual original.)*

### 8.1 DEPÓSITO DE EFECTIVO DPF

En esta opción se permite realizar depósitos de efectivo de DPF según lo generado en el módulo de DPF.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 28.

> 📷 **FIGURA 28** — Pantalla "Depósito de efectivo D.P.F." (No. Transacción, Fecha, No. Tran. D.P.F., Recibí de, Moneda, La suma de, Confirmar, Detalle, Tran. Anterior con enlace "Rifas", Caja: 8 ADMINISTRADOR).

a) **Nro. Transacción:** Al realizar la transacción se generará este código automáticamente; en caso de querer reimprimir algún depósito de efectivo de DPF realizado por el usuario, haga clic en el botón de búsqueda.
b) **Nro. Tran DPF:** Digite el número de transacción de DPF generada en el módulo Depósito a Plazo Fijo.
c) **Confirmar:** Deberá colocar el monto del depósito a realizar.
d) Los siguientes campos se llenarán automáticamente y visualizará diferentes datos.
e) Luego de llenar los datos obligatorios haga clic en el botón **Guardar**.

### 8.2 PAGO DE EFECTIVO

En esta opción se permite realizar pago de intereses y cancelación de DPF en efectivo.

Los datos mandatorios que se deben ingresar en esta opción para generar el reporte se detallan en la Figura 29.

> 📷 **FIGURA 29** — Pantalla "Pago de Efectivo" (Nro. de Transacción, Fecha, Nro. Trans. D.P.F., Entregue a, Moneda Transacción, La suma de, Detalle).

a) **Nro. Transacción:** Al realizar la transacción se generará este código automáticamente; en caso de querer reimprimir algún depósito de efectivo de DPF realizado por el usuario, haga clic en el botón de búsqueda.
b) **Nro. Tran DPF:** Digite el número de transacción de DPF generada en el módulo Depósito a Plazo Fijo.
c) **Confirmar:** Deberá colocar el monto del depósito a realizar.
d) Los siguientes campos se llenarán automáticamente y visualizará diferentes datos.
e) Luego de llenar los datos obligatorios haga clic en el botón **Guardar**.

---

## 9. PROCESOS ESPECIALES

En las siguientes opciones podrá realizar aquellos procesos que permiten el cierre y posteo del presente módulo:

### 9.1 CIERRE DIARIO

Esta opción le permite realizar el cierre del día del módulo de cajas.

> 📷 **FIGURA 30** — Pantalla "Cierre Diario Caja". **ADVERTENCIA:** Este proceso bloqueará el módulo... no podrá realizar transacciones.

a) Para realizar el cierre haga clic en el botón **PROCESAR**.

### 9.2 POSTEO CONTABLE

Esta opción le permite realizar el pase de la contabilidad del módulo de cajas.

> 📷 **FIGURA 31** — Pantalla "Posteo Contable - Caja" (Tipo Documento: 9 POSTEOS DEL SF; Nro. Documento; Fecha Inicial; Fecha Final).

a) Para realizar el posteo contable haga clic en el botón **PROCESAR**.

### 9.3 HABILITACIÓN DE MÓDULO

Esta opción le permite realizar la habilitación del módulo de cajas, si por algún motivo se desea seguir realizando transacciones.

> 📷 **FIGURA 32** — Pantalla "Habilitación de Módulo". **ADVERTENCIA:** Este proceso habilitará a los usuarios del Sistema para realizar transacciones de Caja una vez cerrado el Módulo; permitiendo el Cierre Diario. Botón **Habilitar**.

a) Para realizar el posteo contable haga clic en el botón **PROCESAR**.
   *(Texto tal como figura en el manual original.)*

---

## 10. CONSULTAS

En las siguientes opciones podrá realizar consultas de Reversiones y Transacciones.

### 10.1 CONSULTA DE REVERSIONES

Esta opción le permite realizar consultas de las reversiones que se tienen en el módulo.

> 📷 **FIGURA 33** — Pantalla "Consulta de Operaciones Revertidas en caja" (No. Transacción: 353; Tipo Transacción: OP. GIRO ENVIADO - SERVIRED; Monto: 23.00; Moneda: BOLIVIANOS; T. Cambio: 6.86; No. Caja: 31 RODRIGUEZ RAMOS JHENNY; Usuario: RRJ; Agencia: AGENCIA ATOCHA).

a) **No. Transacción:** Busque las diferentes transacciones haciendo clic en el botón de búsqueda; luego le recuperará los datos de la transacción que ha sido revertida.

### 10.2 CONSULTA DE TRANSACCIONES

Esta opción le permite realizar el pase de la contabilidad del módulo de cajas.
*(Texto tal como figura en el manual original.)*

> 📷 **FIGURA 34** — Pantalla "Consulta de Transacciones" (No. Transacción: 200; Tipo Transacción: RETIRO FONDOS CAJA DE AHORRO; Monto: 1000.00; Moneda: BOLIVIANOS; T. Cambio: 6.86; No. Caja: 31; Usuario: RRJ; Agencia: AGENCIA ATOCHA).

a) **No. Transacción:** Busque las diferentes transacciones haciendo clic en el botón de búsqueda; luego le recuperará los datos de la transacción.

---

## 11. REPORTE DE PARÁMETROS

En las siguientes opciones podrá generar el listado de algunos conceptos.

### 11.1 LISTADO DE CONCEPTOS

Esta opción le permite realizar consultas de las reversiones que se tienen en el módulo.
*(Texto tal como figura en el manual original.)*

> 📷 **FIGURA 35** — Pantalla "Listado de Conceptos" (botón **Texto**).

a) Hacer clic en el botón **TEXTO** para generar el listado.

### 11.2 LISTADO DE TIPOS DE MOVIMIENTOS

Esta opción le permite generar los diferentes tipos de movimientos.

> 📷 **FIGURA 36** — Pantalla "Listado de Tipos de Movimiento" (botón **Procesar**).

a) Hacer clic en el botón **PROCESAR** para generar el listado.

---

*© AXON SRL – Octubre 2019 · Realizado por: Dpto. de Operaciones*
