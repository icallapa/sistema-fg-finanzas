# NETBANK 6.0.1 — Manual de Usuario

## Módulo Administrador

**AXON — Soluciones de Tecnología de Información (Software Inteligente)**
Santa Cruz, Bolivia

*Sistema de procesamiento transaccional que responde a las necesidades dinámicas de la industria bancaria y financiera.*

- **Versión:** 6.0.1
- **Sistema:** Sistema Financiero
- **© AXON SRL, Octubre 2018**
- **Realizado por:** Dpto. de Operaciones

---

## Introducción

**Administración de Usuarios.** Este módulo es el encargado de la administración de la seguridad del sistema. En él se definen los usuarios, los límites de autorización de montos en las transacciones, los permisos y asignaciones de acceso a las opciones del sistema en forma individual o a través de la conformación de grupos de usuarios.

Gestiona las autorizaciones de las transacciones de acuerdo a los límites de autonomía de cada usuario. Implementa controles de seguridad en los accesos y políticas de manejo para las claves de los usuarios del sistema. También lleva bitácoras de ingresos y salidas de usuarios y eventos relacionados.

---

## Contenido

1. [Control de Accesos](#1-control-de-accesos)
   - 1.1 Mantenimiento de usuarios
   - 1.2 Cambio clave de acceso
   - 1.3 Asignación de cajas
   - 1.4 Asignación de Agencia
   - 1.5 Asignación de accesos
   - 1.6 Asignación de agencias por usuario
   - 1.7 Cambio password login
   - 1.8 Borrar clave de usuarios
   - 1.9 Desactivar usuario
   - 1.10 Activar usuario
2. [Reportes](#2-reportes)
   - 2.1 Opciones del Menú
   - 2.2 Usuarios
   - 2.3 Cajeros
   - 2.4 Accesos
   - 2.5 Agencias
   - 2.6 Diccionario de datos
   - 2.7 Usuarios Bloqueados
   - 2.8 Cambio de Estado Usuario
   - 2.9 Usuarios – Montos Autorizados
   - 2.10 Reporte Log
3. [Autorizaciones](#3-autorizaciones)
   - 3.1 Autorización Transacción
   - 3.2 Autorización modificación tasas DPF
   - 3.3 Det. Autorizadas por Usuario
   - 3.4 Det. Autorizaciones por Módulo
   - 3.5 Det. Autoriz. Tipo de Cambio
   - 3.6 Detalle de Autorizaciones Pendientes
   - 3.7 Asig. Tipo Mov. Caja
   - 3.8 Asig. Tipo Mov. Ahorro
   - 3.9 Aut. Cambio de Autorizadores
4. [Procesos Especiales](#4-procesos-especiales)
   - 4.1 Consulta Módulos Cerrados
5. [Parámetros](#5-parámetros)
   - 5.1 Reglas de seguridad
   - 5.2 Reglas de negocio
   - 5.3 Parametrización de envío de mail

---

# MÓDULO ADMINISTRADOR

## 1. Control de Accesos

### 1.1 Mantenimiento de usuarios

Esta opción del sistema permite registrar a las personas como usuarios del sistema.

*FIGURA 1 — Pantalla «Mantenimiento de Usuario» (botones: Nuevo, Guardar, Eliminar, Cerrar).*

- **a) Código:** Campo alfanumérico de hasta tres dígitos. Digite el código del usuario que desea crear. Si el usuario ya fue registrado en el sistema y necesita ver sus datos, digite el código requerido y los datos serán desplegados en pantalla. De lo contrario, el cursor se desplazará al siguiente campo, donde debe digitar el nombre y apellido del usuario asociado al código introducido.
- **b) Nombre:** Digite el nombre completo del usuario.
- **c) Fecha Nacimiento:** Digite la fecha de nacimiento del usuario.
- **d) Dirección:** Digite la dirección del usuario.
- **e) Teléfono:** Digite el teléfono del usuario.
- **f) Número Interno:** Si el usuario tuviera teléfono interno dentro de su institución, digite dicho número.
- **g) Número Caja:** Si el usuario a crear manejará efectivo, se le debe colocar qué caja ocupará.
- **h) Límite Depósitos:** Digite el número límite con el cual podrá realizar los ingresos. Tomar en cuenta que este valor está en dólares americanos.
- **i) Límite Retiros:** Digite el número límite con el cual podrá realizar los egresos. Tomar en cuenta que este valor está en dólares americanos.
- **j) Correo electrónico:** Digite el correo electrónico del usuario.
- **k) Correo de mensajes:** Digite la casilla donde se le pueden enviar mensajes al usuario.
- **l) Agencia:** Seleccione la agencia a la que pertenecerá el usuario.
- **m) Tipo de usuario:** Seleccione el tipo de usuario.
- **n) Cód. de Cliente:** Coloque el código del cliente que el usuario tiene en el sistema o búsquelo con el control que tiene a la derecha.

### 1.2 Cambio clave de acceso

Esta opción del sistema permite el cambio de la clave de acceso para cada usuario.

*FIGURA 2 — Pantalla «Cambio de Clave» (botones: Guardar, Cerrar).*

- **a) Usuario:** Este campo se generará automáticamente con el usuario.
- **b) Clave Actual:** Digite su clave actual del sistema.
- **c) Clave nueva:** Digite la nueva clave.
- **d) Repetir Clave:** Repita la nueva clave.

### 1.3 Asignación de cajas

Esta opción permite asignar número de caja a un usuario y los límites de depósito y retiro.

*FIGURA 3 — Pantalla «Asignación de caja activa» (botones: Nuevo, Guardar, Cerrar).*

- **a) Código:** Digite el código del usuario al que se le asignará la caja.
- **b) Agencia:** Este campo se llenará automáticamente al digitar el código de usuario.
- **c) Número de caja:** Digite el número de caja que se le asignará al usuario.
- **d) Límite Depósitos:** Digite el monto límite de ingresos de dicha caja.
- **e) Límite Retiros:** Digite el monto límite de egresos de dicha caja.

### 1.4 Asignación de Agencia

Esta opción del sistema permite vincular un usuario en particular con una determinada agencia.

*FIGURA 4 — Pantalla «Asignación Agencia Principal» (botones: Nuevo, Guardar, Cerrar).*

- **a) Usuario:** Digite el código del usuario al que se le asignará la agencia.
- **b) Agencia:** Digite el código de la agencia a asignarle al usuario.

### 1.5 Asignación de accesos

Esta opción del sistema permite configurar los accesos de cada usuario a los diferentes módulos del sistema.

*FIGURA 5 — Pantalla «Asignación de Accesos» (botones: Nuevo, Guardar, Eliminar, Cerrar). Muestra el «Menú Principal» con submódulos como Caja, Préstamos, Bancos Comunales, Giros, Servicios a Instituciones, Caja de Ahorro, Depósitos a Plazo Fijo, Mantenimiento, Procesos Especiales y Reportes, y una columna de «Opciones».*

- **a) Usuario:** Digite el usuario al cual se le asignarán los accesos.
- **b) Módulo:** Digite el código del módulo para asignar los accesos; automáticamente se desplegarán las opciones, a las cuales puede ir marcando según sea necesario.
- **c) Menú Principal:** En esta columna se mostrarán todos los submódulos del módulo que se digitó anteriormente. Si desea asignarle todo el submódulo, marque la casilla que está a la izquierda de la descripción del submódulo.
- **d) Opciones:** Úselas en caso de que quiera asignar solo algunas opciones del módulo elegido. Haga clic en el nombre del submódulo (por ejemplo, **Caja**); esto abrirá las opciones como se ve en la Figura 6, donde debe marcar cada una de las opciones que desea agregar a un usuario o perfil.

*FIGURA 6 — Opciones del submódulo «Caja»: Compra/Venta de Divisas, Ingresos Varios, Ingresos - Facturables, Egresos Varios, Traspaso entre cajas, Reg. Efectivo X Corte, Efectivo Vs Saldo Caja, Cobro de Cuentas x Cobrar.*

### 1.6 Asignación de agencias por usuario

Esta opción permite asignarle al usuario que pueda consultar reportes de otras agencias, de ser necesario.

*FIGURA 7 — Pantalla «Mantenimiento Agencia por Usuario»: lista de agencias con casilla de selección.*

- **a) Usuario:** Digite el código del usuario, luego marque las agencias a las cuales el usuario puede realizar consulta de los diferentes reportes.

### 1.7 Cambio password login

Esta opción permite cambiar el password del login del sistema operativo asignado a su usuario.

*FIGURA 8 — Pantalla «Cambio password login».*

**NOTA:**
- La clave nueva debe ser mayor a 8 caracteres.
- La clave nueva no debe ser parecida a la actual.
- La clave nueva debe ser alfanumérica.

Campos:

- **a) Usuario:** Aquí se mostrará el usuario con el cual está logueado.
- **b) Clave Actual:** Debe digitar la clave con la que cuenta actualmente en su login.
- **c) Clave Nueva:** Debe digitar la clave nueva que le colocará a su login; tomar en cuenta la NOTA para colocar su clave.
- **d) Confirmar:** Debe confirmar la clave que colocó en el campo anterior.

### 1.8 Borrar clave de usuarios

Con esta opción puede realizar la limpieza de la clave del usuario.

*FIGURA 9 — Pantalla «Limpieza de Clave» (botones: Limpiar, Cerrar).*

- **a) Código:** Coloque o busque el código del usuario al cual le limpiará la clave. Luego de realizada dicha operación, haga clic en **Limpiar**.

### 1.9 Desactivar usuario

Esta opción permite realizar el bloqueo de un usuario.

*FIGURA 10 — Pantalla «Desactivar Usuario» (filtros: Nombre, Caja, Tipo, Agencia; lista con enlace «Desactivar»).*

Haga clic en el botón de búsqueda en la parte superior, luego ubique el usuario a ser bloqueado y haga clic en el enlace **Desactivar** (el manual lo denomina «bloquear») al lado derecho del nombre del usuario.

### 1.10 Activar usuario

Esta opción permite realizar la habilitación de un usuario.

*FIGURA 11 — Pantalla «Activación de Usuario» (filtros: Nombre, Caja, Tipo, Agencia; lista con enlace «Activar»).*

Haga clic en el botón de búsqueda en la parte superior, luego ubique el usuario a ser habilitado y haga clic en el enlace **Activar** (el manual lo denomina «habilitar») al lado derecho del nombre del usuario.

---

## 2. Reportes

### 2.1 Opciones del Menú

Este reporte generará todas las opciones que tiene su entidad.

*FIGURA 12 — Pantalla «Opciones del Menú» (botones: Nuevo, Procesar, Cerrar).*

- **a) Módulo:** Seleccione el módulo o rango de módulos para el que desea generar las opciones (Inicial / Final).

### 2.2 Usuarios

Esta opción permite generar un reporte de los usuarios por agencia y por tipo de usuario.

*FIGURA 13 — Pantalla «Listado de Usuarios».*

- **a) Tipo de Usuario:** Seleccione el tipo de usuario del cual generará el reporte.
- **b) Agencia Inicial:** Seleccione la agencia inicial de las cuales generará el reporte.
- **c) Agencia Final:** Seleccione la agencia final de las cuales generará el reporte.

### 2.3 Cajeros

Esta opción permite sacar el reporte de los cajeros que tenga actualmente en su institución.

*FIGURA 14 — Pantalla «Usuarios Cajeros» (botones: Nuevo, Procesar, Preview, Imprimir, Exportar, Cerrar).*

Para generar el reporte debe hacer clic en el botón **Procesar**.

### 2.4 Accesos

Esta opción permite generar un reporte de los accesos que tenga cada usuario. Puede generar el reporte por cada usuario o un reporte completo de todos los usuarios.

*FIGURA 15 — Pantalla «Listado de Accesos» (rango Inicial / Final de Usuarios y Módulo).*

- **a) Usuarios:** Debe digitar el rango de usuarios, tomando en cuenta que el usuario inicial debe tener un valor menor que el final. Puede seleccionar el mismo usuario en Usuario Inicial y Usuario Final.
- **b) Módulo:** En los combos debe seleccionar de qué módulo desea generar los accesos.
- **c)** Luego de haber llenado los filtros, haga clic en **Procesar**.

### 2.5 Agencias

Esta opción permite sacar un reporte de las agencias.

*FIGURA 16 — Pantalla «Agencias».*

Para generar el reporte de las agencias con las que cuenta, presione el botón **Procesar**.

### 2.6 Diccionario de datos

Esta opción permite generar el diccionario de los datos de los diferentes módulos.

*FIGURA 17 — Pantalla «Diccionario de Datos» (botones: Texto, Pdf).*

- **a) Módulo:** Digite el módulo del cual generará el diccionario de datos. Luego puede elegir entre generarlo en formato texto o en PDF.

### 2.7 Usuarios Bloqueados

Esta opción permite sacar un reporte de los usuarios dados de baja.

*FIGURA 18 — Pantalla «Usuarios dados de baja» (botones: Texto, Pdf).*

- **a)** Este reporte puede ser generado tanto en formato texto como en PDF presionando cualquiera de los botones **Texto** o **Pdf**.

### 2.8 Cambio de Estado Usuario

Esta opción permite generar un reporte con los cambios de estado de los usuarios.

*FIGURA 19 — Pantalla «Cambios Estados Usuario».*

- **a) Usuario I.:** Usuario desde el cual se requiere sacar el reporte; debe ser menor que el colocado en Usuario F.
- **b) Usuario F.:** Usuario hasta el cual se requiere sacar el reporte; debe ser mayor que el colocado en Usuario I.
- **c) Fecha I:** Fecha desde la que se requiere sacar el reporte; debe ser menor que la fecha colocada en Fecha F.
- **d) Fecha F:** Fecha hasta la que se requiere sacar el reporte; debe ser mayor que la fecha colocada en Fecha I.

### 2.9 Usuarios – Montos Autorizados

Esta opción generará el reporte con los usuarios y sus respectivos montos de autorización.

*FIGURA 20 — Pantalla «Usuarios y Monto Autorización» (botones: Texto, Pdf).*

- **a)** Para generar este reporte se debe presionar el botón del formato en el que se desea generar el reporte (**Texto** o **Pdf**).

### 2.10 Reporte Log

Esta opción generará los logs de las diferentes actividades de los usuarios dentro del sistema.

*FIGURA 21 — Pantalla «Reporte de Log» (botones: Nuevo, Procesar, Cerrar).*

- **a) Usuario:** Digite el rango de usuarios de los cuales generará los logs.
- **b) Tipo Log:** Digite el rango de tipos de log que requiere.
- **c) Fecha:** Digite el rango de fechas que requiere.

---

## 3. Autorizaciones

### 3.1 Autorización Transacción

Esta opción permite dar autorizaciones a los diferentes módulos según sea requerido. Tomar en cuenta que para usar esta opción debe estar registrado como **tipo supervisor** en el sistema.

*FIGURA 22 — Pantalla «Autorización de Transacciones» con secciones General (Título, Módulo, Glosa, Tipo Movimiento), Solicitante (Usuario, Agencia, Fecha, Hora) y Datos Importantes (Nro. Operación, Cliente, Moneda, Importe, Tipo cambio); botones Autorizar / Rechazar.*

- **a) Usuario Supervisor:** Digite el código del usuario supervisor.
- **b) Clave:** Digite la clave del usuario supervisor.
- **c) Nro. Autorización:** Digite el número de autorización que será generado previamente por el usuario.
- **d)** Los datos de General, Solicitante y Datos Importantes se llenarán automáticamente. Luego de haber colocado los datos correctos, se debe hacer clic en el botón **Autorizar** o **Rechazar** según sea la decisión del supervisor. En caso de autorizar, el programa generará un número para la autorización respectiva.

### 3.2 Autorización modificación tasas DPF

Muestra la lista de usuarios con el límite de variación que pueden llegar a aplicar a las tasas de depósitos a plazo fijo.

*FIGURA 23 — Pantalla «Autorización de Usuarios para Modificar Tasas DPF».*

- **a)** Para modificar los campos que se detallan a continuación, se debe hacer clic en el enlace **Modificar** a la derecha de cada usuario.
- **b) Usuario:** Muestra el código del usuario que tiene acceso a las tasas de DPF.
- **c) Rango Inicial:** Digite el monto del rango inicial de DPF que permitirá modificar la tasa.
- **d) Rango Final:** Digite el monto del rango final de DPF que permitirá modificar la tasa.
- **e) Variación:** Digite el valor de variación de la tasa dentro del rango predefinido.
- **f) Autorizado:** Haga clic en la casilla para habilitar o deshabilitar el cambio de tasa.

### 3.3 Det. Autorizadas por Usuario

Esta opción permite generar reportes de las transacciones autorizadas por un supervisor.

*FIGURA 24 — Pantalla «Detalle Trans. Autorizadas».*

- **a) Usuar. Autor.:** Colocar el usuario supervisor del cual se requiere generar el reporte.
- **b) Fecha Inicial:** Colocar la fecha inicial desde la cual se requiere generar el reporte.
- **c) Fecha Final:** Colocar la fecha final hasta la cual se requiere generar el reporte.

### 3.4 Det. Autorizaciones por Módulo

Este reporte permite visualizar todos los retiros autorizados por un supervisor.

*FIGURA 25 — Pantalla «Detalle Retiros Autorizados» (botones: Imprimir, Previsualizar, Texto, Pdf).*

- **a) Usuario:** Colocar el usuario del supervisor del cual se requiere el reporte.
- **b) Fecha I:, Fecha F:** Colocar el rango de fechas del cual se generará el reporte.
- **c)** Luego de llenar los datos correspondientes, presionar el botón **Texto** o **Pdf**, dependiendo del formato requerido.

### 3.5 Det. Autoriz. Tipo de Cambio

Este reporte sirve para generar el reporte de la variación del tipo de cambio.

*FIGURA 25 (sic) — Pantalla «Variación Tipo de Cambio» (botón: Texto).*

- **a)** Para generar el reporte de variación de tipo de cambio se debe colocar el rango de fechas y luego presionar el botón **Texto**.

### 3.6 Detalle de Autorizaciones Pendientes

Este reporte mostrará las transacciones que están pendientes de autorización por cada módulo.

*FIGURA 26 — Pantalla «Detalle Trans. Autorizadas» (botones: Texto, Pdf).*

- **a) Módulo:** Colocar el módulo del cual se requiere generar el reporte.
- **b) Fecha I:, Fecha F:** Colocar el rango de fechas del cual se requiere generar el reporte.
- **c)** Luego de colocar los datos requeridos, presionar el botón **Texto** o **Pdf** según el formato que requiera el reporte.

### 3.7 Asig. Tipo Mov. Caja

Esta opción permite realizar la asignación por tipo de movimiento para los usuarios que cuentan con caja asignada.

*FIGURA 27 — Pantalla «Asignación Tipo Movimiento» (botones: Nuevo, Guardar, Cerrar), con la lista de Código, Descripción Concepto y Estado (Habilitado / Bloqueado).*

- **a) Usuario:** Digitar o buscar el usuario al cual se le asignará el tipo de movimiento de caja.
- **b) Tipo Movimiento:** En el combo debe seleccionar si desea agregar al usuario **1 Ingresos**, **2 Egresos** o **40 Débito con emisión de facturas**, según corresponda.
- **c)** Luego de elegir el tipo de movimiento del inciso (b), aparecerán los datos de Código, Descripción Concepto y Estado. Para habilitar o deshabilitar un tipo de movimiento se debe marcar o desmarcar la opción que se desee.

### 3.8 Asig. Tipo Mov. Ahorro

Esta opción permite realizar la asignación por tipo de movimiento de caja de ahorro para aquellos usuarios que usan débitos y créditos en caja de ahorro.

*FIGURA 28 — Pantalla «Asignación Tipo Movimiento» (caja de ahorro).*

- **a) Usuario:** Digitar o buscar el usuario al cual se le asignará el tipo de movimiento.
- **b) Tipo Movimiento:** En el combo debe seleccionar **1 Débitos**, **2 Créditos** o **40 Facturables**, según corresponda.
- **c)** Luego de elegir el tipo de movimiento del inciso (b), aparecerán los datos de Código, Descripción Concepto y Estado. Para habilitar o deshabilitar un tipo de movimiento se debe marcar o desmarcar la opción que se desee.

### 3.9 Aut. Cambio de Autorizadores

Esta opción permite realizar el cambio de autorizador del responsable de préstamos.

*FIGURA 29 — Pantalla «Cambio de Autorizador» (botón: Cargar Operaciones; columnas: Operación, Solicitante, Tipo Préstamo, Monto, Fecha, Estado, Oficial).*

- **a) Autorizador Actual:** Colocar o buscar el usuario autorizador al cual se desea cambiar.
- **b) Fecha Inicial, Fecha Final:** Colocar el rango de fechas del cual se desea realizar el filtro.
- **c) Solicitante:** Colocar el código del usuario solicitante del cambio de autorizador.
- **d) Operación:** Colocar el código de la operación a la que se desea cambiar el autorizador.
- **e) Módulo:** Seleccionar a qué módulo pertenece la operación.

---

## 4. Procesos Especiales

### 4.1 Consulta Módulos Cerrados

Esta opción mostrará los módulos que aún no han sido cerrados en el sistema.

*FIGURA 30 — Pantalla «Consulta de Cierres» (botones: Actualizar, Cerrar). Módulos listados: Cuentas Corrientes, Caja de Ahorros, Cajas, Depósitos a Plazo Fijo, Servicio a Instituciones, Boletas de Garantía, Líneas de Créditos, Avales Bancarios, Líneas Externas, Cobranzas Bancarias, Giros, Cartas de Créditos, Cheques de Gerencia, Documentos Descontados, Préstamos Comerciales, Préstamos de Consumo y Certif. de Aportación.*

Si el módulo indica:

1. **ABIERTO:** el módulo aún no ha sido cerrado.
2. **CERRADO:** el módulo ha sido cerrado para la fecha en curso.
3. **\*\*NO DISPONIBLE\*\*:** su institución no tiene habilitado dicho módulo para su uso.

---

## 5. Parámetros

### 5.1 Reglas de seguridad

En esta opción del sistema se definen las reglas de seguridad a aplicar a las transacciones dentro del módulo.

*FIGURA 31 — Pantalla «Reglas de Seguridad» (botones: Guardar, Cerrar).*

| Nro. Regla | Descripción | Valor (ejemplo en pantalla) |
|:---:|---|---|
| 100 | Expiración de claves | 30 días |
| 101 | Longitud mínima de clave | 8 caracteres |
| 102 | Clave compleja (números y letras) | — |
| 103 | Clave diferente a usuario | — |
| 104 | No permite claves repetidas | 4 veces |
| 105 | Expira sesión por inactividad | 5 minutos |
| 106 | Bloquear usuario por intentos fallidos | 6 intentos |

- **a) No. Regla:** Corresponde al número de registro de la regla de seguridad.
- **b) Valor:** Corresponde al valor que representa cada regla de seguridad.
- **c) Descripción:** Describe cada regla de seguridad del sistema.
- **d) Expiración de claves:** Número de días como valor límite de permanencia de la clave dentro del sistema; después de este tiempo expira la clave de acceso.
- **e) Longitud mínima de clave:** Número mínimo de caracteres que debe tener la clave de acceso.
- **f) Clave compleja (Números y letras):** El sistema exigirá el registro de claves de acceso con números y letras.
- **g) Clave diferente a usuario:** El sistema exigirá que la clave sea distinta al usuario.
- **h) No permite claves repetidas:** Número máximo de veces que el usuario puede repetir la clave.
- **i) Expira sesión por inactividad:** El sistema cerrará la sesión de un usuario que no hubiera tenido actividad dentro del tiempo indicado en el parámetro.
- **j) Bloquear usuario por intentos fallidos:** Número máximo de intentos fallidos al digitar la clave de acceso. Si el usuario falla más veces de lo permitido, el sistema bloquea al usuario.
- **k)** Para la presente versión todas las reglas de seguridad están habilitadas, por lo cual lo que se puede administrar son los campos que se encuentran habilitados.

### 5.2 Reglas de negocio

Esta opción permite definir las reglas de negocio o políticas que se deben seguir en las transacciones.

*FIGURA 32 — Pantalla «Reglas de Negocio» (botones: Nuevo, Guardar, Eliminar, Cerrar). Ejemplo: regla 13 «No hay desembolsos para garantes de préstamos vencidos», opción Préstamos Comerciales / Banca Comunal, módulo origen y módulo aplica 17 (Préstamos Comerciales).*

- **a) Opción:** Especifique en qué opción se debe aplicar la regla.
- **b) Módulo origen:** Digite el número del módulo origen en donde se procesan los parámetros de la regla.
- **c) Definir:** (el manual la referencia junto al módulo origen).
- **d) Módulo aplica:** Digite el número del módulo en donde se aplica la regla de negocio.
- **e) Aplica:** Marque el checkbox `<S>` si la regla se debe aplicar a las transacciones y presione Enter.
- **f) Cant.:** Digite la cantidad de unidades a aplicar según la regla de negocio.
- **g) Unidad:** Digite el código de unidad en el que se representa.
- **h) Base:** Digite el código de base o condición en el que se aplica la regla de negocio.
- **i) Observación:** Digite alguna descripción u observaciones que complementen la regla.

### 5.3 Parametrización de envío de mail

Esta opción permite parametrizar el manejo de envío de mail dentro del sistema.

*FIGURA 33 — Pantalla «Mantenimiento de Parámetros para Envío de Mail» (botones: Guardar, Cerrar). Nota en pantalla: usualmente `tls` → puerto 587, `ssl` → puerto 465, sin seguridad → puerto 25.*

- **a) Servidor SMTP:** Debe colocar el servidor SMTP que use su institución.
- **b) Seguridad Puerto:** Colocar el puerto de seguridad que esté usando.
- **c) Puerto SMTP:** Colocar el puerto de salida SMTP.
- **d) Usuario SMTP:** Colocar el usuario SMTP de la cuenta de salida de su servidor de correo.
- **e) Password SMTP:** Colocar el password SMTP de la cuenta de salida de su servidor de correo.
- **f) Email de envío (DE):** Colocar desde qué correo saldrá su email a los demás usuarios.

---

*© AXON SRL, Octubre 2018 — Realizado por: Dpto. de Operaciones*
