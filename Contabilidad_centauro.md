# Sistema Centauro — Contabilidad

**Cooperativa Catedral R.L.**
Manual de usuario del módulo de Contabilidad
Actualizado: Julio 2024

---

## Contenido

1. [Menú Archivo](#1-menú-archivo)
2. [Menú Comprobantes](#2-menú-comprobantes)
3. [Menú Control](#3-menú-control)
4. [Libros](#4-libros)
5. [Menú Estados Financieros](#5-menú-estados-financieros)
6. [Varios](#6-varios)
7. [Menú Configurar](#7-menú-configurar)
8. [Menú Ver](#8-menú-ver)
9. [Menú Conexión](#9-menú-conexión)
10. [Ventanas Adicionales](#10-ventanas-adicionales)

---

## 1 Menú Archivo

Opciones del menú: **Control Impresora**, **Administración Usuario** y **Salir** (Ctrl+S).

### 1.1 Control Impresora

*Ventana «Configurar impresión»: Impresora (Nombre, Estado, Tipo, Ubicación, Comentario), Papel (Tamaño, Origen), Orientación (Vertical / Horizontal), botones Propiedades, Red, Aceptar y Cancelar.*

Permite elegir la impresora para poder imprimir los reportes.

### 1.2 Administración Usuario

*Ventana «Administración de Usuarios»: lista de usuarios; datos del usuario (Código de Usuario, Nombre, Documento); Acceso al sistema (Clave, Verificación); En caso de cuelgue (Clave, Verificación); Fecha tope de habilitación; Usuario Activo; Perfil; opciones «Debe cambiar claves el siguiente inicio de sesión» y «Habilitar cuenta por clave caducada»; Acceso a equipos (Nombre, IP); Acceso a Agencia-Sucursal (Oficina, Acc., Trab.); «Acceso a Reportes Consolidados». Botones: Guardar Cambios, Eliminar, Nuevo, Habilitar / Deshabilitar Módulos, Perfiles, Imprimir, Cancelar.*

Permite administrar los usuarios para el acceso al sistema.

**Procedimiento: Crear Nuevo Usuario**

1. Elija el botón *Nuevo*.
2. Escriba los datos relacionados al usuario.
3. Elija el perfil para el nuevo usuario.
4. Ingrese el nombre y la dirección IP del equipo donde trabajará el nuevo usuario.
5. Elija el botón *Guardar Cambios*.
6. Elija el botón *Perfiles* para darle acceso a los módulos del sistema.
7. Elija el botón *Asignar Opciones* para darle acceso a los diferentes menús de cada uno de los módulos.

**Procedimiento: Borrar Usuario**

1. Seleccione el usuario a eliminar.
2. Elija el botón *Eliminar*.

#### Ventana Acceso a Módulos

*Lista de módulos con casillas: Certificado de Aportación, Administración Sistemas, Giros y Transferencias, Depósito Plazo Fijo, Caja de Ahorro, Contabilidad, Iniciador, Finalizador, Créditos, Cajero. Botones: Activar Todos, Desactivar Todos, Grabar, Cancelar.*

Permite modificar los accesos a los módulos del sistema para un usuario.

#### Ventana Administración de Perfiles de Usuario

*Lista de perfiles (Administrador, Analista de Créditos, Analista de Créditos (Restringido), Analista de Riesgo de Créditos, Asesor Legal, Asistente de Créditos, Asistente de Riesgos, Asistente de RR. HH. y Operaciones, Asistente de Sistemas, Atención de Plataforma, Auditoría, Auxiliar de Contabilidad, Boveda - Plataforma, entre otros). Casillas del perfil: Asesor u Oficial de Créditos, Autorizar/Anular Crédito, Atención de Plataforma, Modifica Preliquidaciones, Cajero (T.C. Preferenciado), Autoriza Contabilidad, Responsable Bóveda. Botones: Guardar Cambios, Nuevo, Asignar Opciones, Cancelar.*

Permite modificar los accesos a los menús para el perfil elegido para el usuario.

#### Ventana Accesos a Sistemas y Opciones

*Lista de sistemas (Administración Sistema, Auditoría, Cajas de Ahorro, Cajero, Certificados de Aportación, Contabilidad, Créditos, Depósitos Plazo Fijo, Finalizador, Giros y Transferencias, Inicializador, Legal, Operaciones Especiales, Riesgos) y árbol de menús del sistema elegido (por ejemplo, Archivo, Comprobantes, Control). Botones: Actualizar menús del sistema Contabilidad, Grabar, Imprimir, Cancelar.*

Permite modificar los accesos a los menús del módulo elegido para un usuario.

---

## 2 Menú Comprobantes

Opciones: **Nuevo**, **Modificar**, **Generar** (AITB, Actualización UFV, Actualización Patrimonio, Asientos Automáticos), **Control de Correlatividad** y **Comprobantes Anulados**.

### 2.1 Nuevo

*Ventana «Registrar Comprobante».*

Permite registrar comprobantes contables de acuerdo a alguna transacción realizada en el sistema.

**Elementos:**

- **Número Comprobante:** Número único en el sistema que identifica el comprobante.
- **Tipo:** Lista de los tipos de comprobantes posibles a registrar.
- **Fecha:** Fecha contable en la que se está registrando el comprobante.
- **Señores:** Nombre del destinatario del comprobante.
- **Agencia:** Número que identifica a la agencia en la que se está registrando el comprobante.
- **Por lo siguiente:** Texto descriptivo de la transacción que se registra en el comprobante.
- **Cambio Oficial:** Tipo de cambio actual.
- **Temporal:** Casilla que indica si el comprobante es temporal o no.
- **Recalcular Movimientos:** Botón para actualizar los montos de los movimientos del comprobante.
- **Detalle de los Movimientos:** Cuadro donde muestra los movimientos del comprobante (Cuenta, Descripción, Debe, Haber, Debe ME, Haber ME, Glosa).
- **Total Debe:** Monto total de los movimientos en el Debe.
- **Total Haber:** Monto total de los movimientos en el Haber.
- **Total Debe M/E:** Monto total en $us de los movimientos en el Debe.
- **Total Haber M/E:** Monto total en $us de los movimientos en el Haber.
- **Insertar Movimiento:** Botón para insertar un nuevo movimiento.
- **Modificar Movimiento:** Botón para modificar los datos de un movimiento seleccionado.
- **Quitar Movimiento:** Botón para borrar un movimiento seleccionado.
- **Grabar:** Botón para registrar el comprobante.
- **Anular:** Botón para anular el comprobante actual.
- **Numeración:** Botón para cambiar el número de comprobante.
- **Imprimir:** Botón para generar el reporte del comprobante.
- **Salir:** Botón para cancelar la operación a realizar y cerrar la ventana.
- **Compras IVA:** Botón para registrar el IVA en caso de que el comprobante sea de Compras.
- **Ventas IVA:** Botón para registrar el IVA en caso de que el comprobante sea de Ventas.

**Procedimiento:**

1. Seleccione en la lista *Tipo* el tipo de comprobante a registrar.
2. Si es necesario, modifique la fecha del registro del comprobante.
3. Escriba en *Señores* el destinatario del comprobante.
4. Escriba la descripción del comprobante que se está registrando.
5. Si desea que el comprobante sea temporal, es decir que no afecte a los cálculos contables, marque la casilla *Temporal*.
6. Elija el botón *Insertar Movimiento* para registrar un nuevo movimiento (ver [10.1](#101-datos-movimiento)).
7. Repita el paso 6 para cada movimiento que tenga el comprobante.
8. Si desea modificar los datos de un movimiento registrado, elija el botón *Modificar Movimiento* (ver [10.1](#101-datos-movimiento)).
9. Elija el botón *Grabar*.

### 2.2 Modificar

*Ventana «Mantenimiento Comprobante».*

Permite modificar los datos de algún comprobante seleccionado.

**Elementos:**

- **Número Comprobante:** Número único en el sistema que identifica el comprobante.
- **Tipo:** Tipos de comprobante registrado.
- **Fecha:** Fecha contable en la que está registrado el comprobante.
- **Señores:** Nombre del destinatario del comprobante.
- **Agencia:** Número que identifica a la agencia en la que se está registrando el comprobante.
- **Por lo siguiente:** Texto descriptivo de la transacción que se registra en el comprobante.
- **Cambio Oficial:** Tipo de cambio con el que se registró el comprobante.
- **Recalcular Movimientos:** Botón para actualizar los montos de los movimientos del comprobante.
- **Detalle de los Movimientos:** Cuadro donde muestra los movimientos del comprobante.
- **Total Debe / Total Haber:** Monto total de los movimientos en el Debe / en el Haber.
- **Total Debe M/E / Total Haber M/E:** Monto total en $us de los movimientos en el Debe / en el Haber.
- **Insertar Movimiento:** Botón para insertar un nuevo movimiento.
- **Modificar Movimiento:** Botón para modificar los datos de un movimiento seleccionado.
- **Quitar Movimiento:** Botón para borrar un movimiento seleccionado.
- **Grabar:** Botón para registrar el comprobante.
- **Eliminar:** Botón para eliminar el comprobante actual.
- **Numeración:** Botón para cambiar el número de comprobante.
- **Imprimir:** Botón para generar el reporte del comprobante.
- **Salir:** Botón para cancelar la operación a realizar y cerrar la ventana.
- **Compras IVA:** Botón para registrar el IVA en caso de que el comprobante sea de Compras.
- **Ventas IVA:** Botón para registrar el IVA en caso de que el comprobante sea de Ventas.

**Procedimiento:**

1. Busque y elija un comprobante a modificar (ver [10.2](#102-buscar-comprobante)).
2. Si desea, escriba en *Señores* el destinatario del comprobante.
3. Si desea, escriba la descripción del comprobante que se está registrando.
4. Elija el botón *Insertar Movimiento* para registrar un nuevo movimiento (ver [10.1](#101-datos-movimiento)).
5. Repita el paso 4 cada vez que desee aumentar un movimiento al comprobante.
6. Si desea modificar los datos de un movimiento registrado, elija el botón *Modificar Movimiento* (ver [10.1](#101-datos-movimiento)).
7. Si desea modificar el número del comprobante, elija el botón *Numeración*.
8. Si desea generar el reporte del comprobante registrado, elija el botón *Imprimir*.
9. Elija el botón *Grabar*.

### 2.3 Generar

#### 2.3.1 AITB

*Ventana «Generar AITB» (con indicador «Numeración Automática»).*

Permite generar los comprobantes automáticos por concepto del Ajuste e Inflación de Tenencia de Bienes.

**Elementos:**

- **Mes AITB:** Lista de los meses posibles a generar.
- **T.C.:** Tipo de cambio actual.
- **Del... Al...:** Rango de fechas a generar.
- **Aceptar:** Botón para generar los asientos automáticos.
- **Cancelar:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Seleccione el mes a procesar.
2. Seleccione el rango de fechas a generar.
3. Escriba el tipo de cambio con el cual generará los asientos.
4. Elija el botón *Aceptar*.

#### 2.3.2 Actualización UFV

*Ventana «Actualización de la UFV».*

Permite actualizar cuentas que son actualizadas por inflación por la UFV.

**Elementos:**

- **Desde:** Fecha de inicio del cálculo.
- **Hasta:** Fecha final para el cálculo.
- **UFV:** Campo para ingresar el valor de la UFV para la fecha seleccionada.
- **Aceptar:** Botón para actualizar las cuentas por UFV.
- **Cancelar:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Seleccione el rango de fechas a generar.
2. Escriba el valor de la UFV con el cual actualizará los asientos.
3. Elija el botón *Aceptar*.

#### 2.3.3 Actualización Patrimonio

*Ventana «Actualización del Patrimonio».*

Permite generar los comprobantes automáticos por concepto de la actualización del patrimonio de la institución.

**Elementos:**

- **Desde:** Fecha de inicio del cálculo.
- **UFV:** Campo para ingresar el valor de la UFV para la fecha seleccionada.
- **Hasta:** Fecha final para el cálculo.
- **Aceptar:** Botón para generar los asientos automáticos.
- **Cancelar:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Seleccione el rango de fechas a generar.
2. Escriba el valor de la UFV con el cual actualizará los asientos.
3. Elija el botón *Aceptar*.

#### 2.3.4 Asientos Automáticos

*Ventana «Generar Comprobantes» (indica cantidad de registros por procesar y barra de progreso).*

Permite generar los comprobantes automáticos de las transacciones realizadas en los diferentes módulos del sistema.

**Elementos:**

- **Fecha:** Fecha en la que se generarán los asientos automáticos.
- **Control de Proceso:** Barra de progreso donde muestra el porcentaje de avance del proceso de la generación automática.
- **Generar:** Botón para generar los comprobantes.
- **Cancelar:** Botón para cancelar la operación a realizar y cerrar la ventana.

### 2.4 Control de Correlatividad

Permite generar el reporte del control de la correlatividad de los comprobantes en un mes dado.

**Elementos:**

- **Mes de reporte:** Lista para filtrar el reporte por el mes.
- **Aceptar:** Botón para generar el reporte.
- **Salir:** Botón para cancelar la operación a realizar y cerrar la ventana.

### 2.5 Comprobantes Anulados

Permite generar el reporte de los comprobantes anulados en el mes correspondiente.

**Elementos:**

- **Mes del reporte:** Lista para filtrar el reporte por el mes.
- **Aceptar:** Botón para generar el reporte.
- **Salir:** Botón para cancelar la operación a realizar y cerrar la ventana.

---

## 3 Menú Control

Opciones: **Cierre Gestión**, **Plan de Cuentas** y **Reporte Plan de Cuentas**.

### 3.1 Cierre Gestión

*Ventana «Cierre de Gestión».*

Permite registrar el cierre de una gestión contable.

**Elementos:**

- **Gestión:** Gestión que se cerrará.
- **Tipo de Comprobante:** Detalle del tipo de comprobante sobre el que se está operando.
- **Número de Comprobante:** Número de comprobante que será el que registre el cierre de gestión.
- **Porcentaje de Reserva:** Porcentaje que se fija para la Reserva Legal.
- **Cuenta Utilidad:** Número de cuenta donde se registrarán las utilidades de la gestión.
- **Cuenta Reserva Legal:** Número de cuenta donde se registrará la reserva legal.
- **Cuenta Pérdida:** Número de cuenta donde se registrarán las pérdidas de la gestión.
- **Aceptar:** Botón para registrar el cierre de gestión.
- **Cancelar:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Escriba la gestión que se cerrará.
2. Seleccione el tipo de comprobante para el cual se cerrará la gestión.
3. Escriba el porcentaje de reserva legal que se utilizará.
4. Elija una cuenta y presione **F1** para buscar y elegir una cuenta contable (ver [10.5](#105-buscar-cuenta)).
5. Elija el botón *Aceptar*.

### 3.2 Plan de Cuentas

Permite modificar o insertar los datos de un plan de cuentas. Para esto, ver el subtítulo [10.5](#105-buscar-cuenta).

### 3.3 Reporte Plan de Cuentas

Permite generar el reporte del plan de cuentas de la cooperativa.

**Elementos:**

- **Imprimir:** Botón para generar el reporte del plan de cuentas.
- **Cancelar:** Botón para cancelar la operación a realizar y cerrar la ventana.

---

## 4 Libros

Opciones: **Libro Diario**, **Libro Mayor**, **Libro Ventas IVA**, **Libro Compras IVA**, **Libros IVA** y **Otros**.

### 4.1 Libro Diario

Permite generar el reporte del Libro Diario, de acuerdo al tipo de comprobante y al rango de fechas seleccionado.

**Elementos:**

- **Tipo de Comprobante:** Lista para filtrar el reporte por un tipo de comprobante específico.
- **Desde..., Hasta...:** Textos para filtrar el reporte en un rango de fechas determinado.
- **Aceptar:** Botón para generar el reporte.
- **Cancelar:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Seleccione un tipo de comprobante, o en su caso *(Todos)*.
2. Escriba el rango de fechas que mostrará el reporte.
3. Elija el botón *Aceptar*.

### 4.2 Libro Mayor

Permite generar el reporte del Libro Mayor general del rango de cuentas deseado, en un rango de fechas establecido.

**Elementos:**

- **Cuenta Inicial:** Número de cuenta desde donde filtrará el reporte.
- **Cuenta Final:** Número de cuenta hasta donde filtrará el reporte.
- **Desde..., Hasta...:** Textos para filtrar el reporte por un rango de fechas.
- **Expresado en:** Opciones para indicar las monedas que incluirá el reporte.
- **Aceptar:** Botón para generar el reporte.
- **Salir:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Ubique el cursor en *Cuenta Inicial* y presione **F1** para buscar y elegir una cuenta (ver [10.5](#105-buscar-cuenta)).
2. Ubique el cursor en *Cuenta Final* y presione **F1** para buscar y elegir una cuenta (ver [10.5](#105-buscar-cuenta)).
3. Escriba las fechas para filtrar el reporte.
4. Seleccione si desea que el reporte incluya las dos monedas o una sola.
5. Elija el botón *Aceptar*.

### 4.3 Libro Ventas IVA

No opera.

### 4.4 Libro Compras IVA

No opera.

### 4.5 Libros IVA

No opera.

### 4.6 Otros

#### 4.6.1 Retenciones de ITF

Permite generar el reporte de las retenciones por ITF en un rango de fechas establecido.

**Elementos:**

- **Entre las Fechas:** Textos para filtrar el reporte por un rango de fechas.
- **Aceptar:** Botón para generar el reporte.
- **Salir:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Escriba las fechas para filtrar el reporte.
2. Elija el botón *Aceptar*.

---

## 5 Menú Estados Financieros

Opciones: **Balance General**, **Saldos**, **Sumas y Saldos** y **Ejecución Presupuesto**.

### 5.1 Balance General

Permite generar el reporte del Balance General, de Estado de Resultados, Cuentas de Orden, etc.

**Elementos:**

- **Tipo Balance:** Lista para seleccionar el tipo de reporte a generar (Activo, Pasivo, Patrimonio y Orden (Balance General); Activo, Pasivo y Patrimonio; Ingresos y Egresos (Estado de Resultados); Cuentas de Orden; Total).
- **Expresado en:** Lista para seleccionar el tipo de moneda que mostrará el reporte (Bs / $us).
- **Nivel:** Texto para indicar hasta qué nivel mostrará el reporte.
- **Acumulados:** Casilla para indicar si el reporte mostrará los montos acumulados de la gestión o no.
- **Analítico:** Casilla para indicar si el reporte mostrará las cuentas analíticas o no.
- **Desde..., Hasta...:** Textos para filtrar el reporte por un rango de fechas.
- **Imprimir:** Botón para generar el reporte.
- **Salir:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Seleccione el tipo de balance.
2. Seleccione el tipo de moneda en el que mostrará el reporte.
3. Escriba el nivel máximo que mostrará el reporte.
4. Si desea especificar la fecha de inicio del reporte, desmarque la casilla *Acumulados* y escriba la fecha *Desde*.
5. Si desea que el reporte muestre las cuentas analíticas, marque la casilla *Analítico*.
6. Escriba las fechas que incluirá el reporte.
7. Elija el botón *Imprimir*.

### 5.2 Saldos

Permite generar el reporte de los saldos de una cuenta a la fecha actual.

**Elementos:**

- **Cuenta:** Número de cuenta que mostrará el reporte.
- **Aceptar:** Botón para generar el reporte.
- **Salir:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Presione la tecla **F1** para buscar y elegir una cuenta (ver [10.5](#105-buscar-cuenta)).
2. Elija el botón *Aceptar*.

### 5.3 Sumas y Saldos

Permite generar el reporte del Balance de Sumas y Saldos.

**Elementos:**

- **Desde... Hasta...:** Texto para filtrar el reporte por un rango de fechas.
- **Moneda:** Lista para mostrar el reporte por un tipo de moneda específico.
- **Todas las cuentas, Cuenta inicial... Cuenta final...:** Opciones para seleccionar las cuentas que mostrará el reporte.
- **Solo nivel 6:** Casilla para filtrar el reporte por el nivel máximo de las cuentas.
- **Aceptar:** Botón para generar el reporte.
- **Salir:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Escriba el rango de fechas deseado.
2. Elija el símbolo de la moneda que mostrará el reporte.
3. Si desea indicar un rango de cuentas, elija *Cuenta Inicial*, presione **F1** para buscar y elegir una cuenta (ver [10.5](#105-buscar-cuenta)); elija *Cuenta Final* y presione **F1** para buscar y elegir una cuenta.
4. Elija el botón *Aceptar*.

### 5.4 Ejecución Presupuesto

Permite generar el reporte de la Ejecución Presupuestaria.

**Elementos:**

- **Grupo de Cuentas:** Lista para filtrar el reporte por el grupo de cuentas.
- **Desde... Hasta...:** Textos para filtrar el reporte por un rango de fechas.
- **Nivel:** Texto para filtrar el reporte por el nivel máximo de las cuentas.
- **Recalcular Presupuesto:** Casilla para indicar si recalculará o no el presupuesto antes de generar el reporte.
- **Aceptar:** Botón para generar el reporte.
- **Cancelar:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Seleccione el grupo de cuentas.
2. Escriba el rango de fechas deseado.
3. Escriba el nivel máximo que mostrará el reporte.
4. Si desea recalcular el presupuesto antes de generar el reporte, marque la casilla.
5. Elija el botón *Aceptar*.

---

## 6 Varios

Opciones: **Exportar Saldos**, **Importar Saldos**, **Modificar Comprobantes** y **Cruce compensaciones**.

### 6.1 Exportar Saldos

Permite generar el archivo CSV de los saldos de las cuentas contables.

**Elementos:**

- **Sucursal:** Nombre de la sucursal que generará el archivo.
- **Directorio Destino:** Cuadro para seleccionar la ubicación del archivo a generar.
- **Fecha a Exportar:** Opciones para indicar el rango de fechas que se exportará al archivo.
- **Archivo Generado:** Texto para escribir el nombre del archivo a exportar.
- **Extensión del archivo generado:** Texto para escribir la extensión del archivo a exportar.
- **Directorio:** Ruta donde se ubicará el archivo.
- **Aceptar:** Botón para generar el archivo.
- **Salir:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Seleccione la ubicación del archivo que se generará.
2. Si desea indicar un rango de fechas determinado, desmarque la casilla *Saldos Acumulados* y escriba el rango de fechas deseado.
3. Escriba el nombre del archivo a generar.
4. Si es necesario, escriba la extensión del archivo.
5. Elija el botón *Aceptar*.

### 6.2 Importar Saldos

Permite importar los saldos de las cuentas desde un archivo especificado.

**Elementos:**

- **Sucursal:** Lista de los nombres de las sucursales de la cooperativa.
- **Directorio Origen:** Cuadro para buscar el archivo a importar.
- **Tipo:** Extensión del tipo de archivo a importar.
- **Aceptar:** Botón para importar el archivo a la base de datos del sistema.
- **Salir:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Seleccione la sucursal donde se encuentra.
2. Busque el archivo a importar.
3. Seleccione el archivo en el cuadro de la derecha.
4. Elija el botón *Aceptar*.

### 6.3 Modificar Comprobantes

Permite autorizar la modificación de un comprobante a un usuario determinado.

**Elementos:**

- **Número Comprobante:** Texto para buscar por el número de comprobante.
- **Tipo Comprobante:** Lista para buscar por el tipo de comprobante registrado.
- **Mostrar Anulados:** Casilla que indica si la búsqueda incluirá los comprobantes anulados o no.
- **Mostrar solo Pendientes de Cuadre:** Casilla que indica si la búsqueda mostrará solo los que faltan cuadrar o no.
- **Mostrar solo Temporales:** Casilla que indica si la búsqueda mostrará o no solo los comprobantes que están en un estado temporal.
- **Todos:** Casilla que indica si la búsqueda mostrará o no todos los comprobantes.
- **Fecha Comprobante:** Texto para buscar comprobantes por la fecha de registro.
- **Resultado de la Búsqueda:** Cuadro donde muestra el resultado de la búsqueda, de acuerdo al criterio utilizado.
- **Usuario:** Lista para seleccionar el usuario que podrá modificar el comprobante.
- **Comprobante:** Número de comprobante que se puede modificar.
- **Buscar:** Botón para iniciar la búsqueda de los comprobantes.
- **Elegir:** Botón para elegir un comprobante ya seleccionado en el cuadro.
- **Autorizar:** Botón para dar al usuario seleccionado la autorización de modificar el comprobante elegido.
- **Salir:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Busque el comprobante deseado; por ejemplo, escriba el número de comprobante y/o elija el tipo de comprobante y/o escriba la fecha de registro.
2. Si desea filtrar más la búsqueda, marque la casilla deseada.
3. Elija el botón *Buscar*.
4. Seleccione el comprobante deseado en el cuadro donde muestra el resultado de la búsqueda.
5. Elija el botón *Elegir*.
6. Seleccione el usuario que podrá modificar el comprobante.
7. Elija el botón *Autorizar*.

### 6.4 Cruce de compensaciones

Permite realizar el cruce de compensaciones entre oficinas.

**Elementos:**

- **Del fecha al Fecha:** Textos para filtrar el reporte por un rango de fechas.
- **Imprimir:** Botón para imprimir el reporte.
- **Cancelar:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Seleccione las fechas del periodo.
2. Elija el botón *Imprimir*.

---

## 7 Menú Configurar

Opciones: **Preliminares**, **Sucursales**, **Tipos de Comprobante**, **Comprobante por Operación**, **Estructura Cuenta**, **Ponderaciones** e **Inicio Contabilidad**.

### 7.1 Preliminares

*Ventana «Preliminares de Contabilidad» con las fichas Datos Generales, Datos de Comprobantes y Otros Datos.*

Permite configurar los datos necesarios para que el módulo de Contabilidad funcione correctamente.

**Elementos:**

- **Fecha Trabajo:** Fecha en la que el módulo de contabilidad está trabajando.
- **Mes de Trabajo:** Mes en el que el módulo de contabilidad está trabajando.
- **Gestión:** Gestión en la que el módulo de contabilidad está trabajando.
- **Aceptar:** Botón para registrar los cambios realizados en la ventana.
- **Cancelar:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Elementos de la ficha Datos Generales:**

- **Utilidad Gestión:** Número de cuenta donde se registran las utilidades de la gestión.
- **Pérdida Gestión:** Número de cuenta donde se registran las pérdidas de la gestión.
- **Código Control:** Código de control de la cooperativa.
- **RUC:** Número de RUC de la cooperativa.
- **Formulario 300:** Número de formulario 300.
- **Tipo Presupuesto (Anual, Mensual):** Opciones para determinar si el presupuesto se realizará de forma anual o mensual.
- **Modo Consolidación:** Casilla para indicar si los registros se harán en modo consolidación o no.

**Elementos de la ficha Datos de Comprobantes (Método de Numeración):**

- **Tipo Numeración:** Lista para seleccionar la forma en que se realizará la numeración de los comprobantes (Manual / Automático).
- **Tiempo Numeración:** Lista para seleccionar cada cuánto tiempo se reiniciará la numeración de los comprobantes (Mensual / Anual).
- **Último número de comprobante temporal:** Número del último comprobante registrado como temporal.

**Procedimiento:**

1. Si desea, modifique la fecha, mes y gestión de trabajo del módulo de contabilidad.
2. En la ficha *Datos Generales*, si es necesario cambiar el número de cuenta de las utilidades o pérdidas, ubique el cursor en la cuenta deseada y presione **F1** para buscar y elegir una cuenta (ver [10.5](#105-buscar-cuenta)).
3. En la ficha *Datos de Comprobantes*, elija el tipo de numeración de los comprobantes y el tiempo en el que el número de los comprobantes se reiniciará.
4. Elija el botón *Aceptar*.

### 7.2 Sucursales

Permite insertar, modificar o eliminar las sucursales que tiene la cooperativa.

**Elementos:**

- **Código:** Número único que identifica a la sucursal.
- **Sucursal:** Texto que indica el nombre de la sucursal.
- **Tabla saldos sucursal:** Lista que indica la tabla que utilizará la sucursal para registrar los saldos.
- **Columna que ocupará en el reporte:** Número de la columna en que se mostrará en el reporte.
- **|◁ / ◁ / ▷ / ▷|:** Botones para ir al primer, anterior, siguiente y último registro.
- **Modificar:** Botón para registrar los datos modificados de la sucursal.
- **Eliminar:** Botón para eliminar una sucursal.
- **Salir:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento: Insertar un registro**

1. Elija el botón ▷| y luego el botón ▷.
2. En la ventana desplegada con el mensaje «Insertar Registro?» elija la opción *Si*.
3. Escriba el número que identificará a la sucursal.
4. Escriba el nombre de la sucursal.
5. Seleccione la tabla en la que se registrarán los saldos de la sucursal.
6. Escriba el número de columna para la sucursal.
7. Elija el botón *Insertar*.

### 7.3 Tipos de Comprobante

Permite insertar, modificar y eliminar los tipos de comprobantes que utiliza el sistema.

**Elementos:**

- **Código:** Texto que identifica de forma única al tipo de comprobante.
- **Descripción:** Texto descriptivo del tipo de comprobante.
- **Destino:** Texto que indica el destinatario del comprobante.
- **Último número de comprobante:** Número del último comprobante registrado.
- **|◁ / ◁ / ▷ / ▷|:** Botones de navegación entre registros.
- **Modificar:** Botón para registrar los datos modificados.
- **Eliminar:** Botón para eliminar el registro.
- **Cancelar:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento: Insertar un registro**

1. Elija el botón ▷| y luego el botón ▷.
2. En la ventana desplegada con el mensaje «Insertar Registro?» elija la opción *Si*.
3. Escriba el código que identificará al tipo de comprobante.
4. Escriba la descripción del tipo de comprobante.
5. Escriba el destinatario del tipo de comprobante.
6. Elija el botón *Insertar*.

### 7.4 Comprobante por Operación

Permite modificar el tipo de comprobante para cada uno de los comprobantes por operación.

**Elementos:**

- **Código:** Código asignado al comprobante de operación.
- **Descripción:** Descripción del tipo de comprobante de operación.
- **Comprobante:** Lista para seleccionar el tipo de comprobante al cual pertenece el comprobante de operación.
- **|◁ / ◁ / ▷ / ▷|:** Botones de navegación entre registros.
- **Modificar:** Botón para registrar los datos modificados.
- **Cancelar:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Seleccione la operación a modificar; para esto utilice los botones |◁, ◁, ▷, ▷|.
2. Elija el tipo de comprobante al cual pertenece la operación en cuestión.
3. Elija el botón *Modificar*.

### 7.5 Estructura Cuenta

Permite modificar la estructura de las cuentas contables que utiliza el sistema, ya sea para el control de las mismas o para el formato de impresión.

**Elementos:**

- **Longitud Cuenta:** Número de dígitos que utilizará el código de las cuentas.
- **Nº Niveles:** Número de niveles que tiene el código de las cuentas.
- **Nivel, Longitud:** Cuadro donde muestra el número de dígitos para cada nivel del código de las cuentas.
- **Nº niveles impresión:** Número de niveles que mostrará de las cuentas al generar los reportes.
- **Editar longitud del nivel:** Cuadro que permite modificar la longitud de cada uno de los niveles de las cuentas.
- **Carácter de Separación:** Carácter que separa a cada nivel, para poder distinguirlos.
- **Formato Impresión:** Formato en el que se mostrarán las cuentas en los reportes.
- **Aceptar:** Botón para registrar los cambios realizados.
- **Cancelar:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Si es necesario, modifique la longitud de la cuenta.
2. Si es necesario, escriba el número de niveles para el registro de las cuentas y para el formato de impresión.
3. Si es necesario, modifique el carácter que separa a los niveles de las cuentas.
4. Si desea modificar la longitud de algún nivel de la cuenta, elija el nivel en el cuadro que corresponda, escriba la nueva longitud para ese nivel y elija el botón *<<Aceptar*.
5. Elija el botón *Aceptar*.

### 7.6 Ponderaciones

Permite insertar, modificar y eliminar las ponderaciones posibles que se pueden dar a las cuentas.

**Elementos:**

- **Código:** Número único que identifica al tipo de ponderación.
- **Factor:** Número, en tantos por cien, para el tipo de ponderación.
- **|◁ / ◁ / ▷ / ▷|:** Botones de navegación entre registros.
- **Modificar:** Botón para registrar los datos modificados.
- **Eliminar:** Botón para eliminar el registro.
- **Cancelar:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento: Insertar un registro**

1. Elija el botón ▷| y luego el botón ▷.
2. En la ventana desplegada con el mensaje «Insertar Registro?» elija la opción *Si*.
3. Escriba el código que identificará a la ponderación.
4. Escriba el factor de la ponderación, en tantos por cien.
5. Elija el botón *Insertar*.

### 7.7 Inicio Contabilidad

Permite modificar la gestión y el mes en el que contabilidad trabajará.

**Elementos:**

- **Gestión:** Gestión en la que trabajará el módulo de contabilidad.
- **Mes:** Lista para determinar el mes en el que trabajará el módulo de contabilidad.
- **Aceptar:** Botón para registrar los cambios realizados.
- **Cancelar:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Escriba la gestión en la que trabajará contabilidad.
2. Seleccione el mes en el que trabajará contabilidad.
3. Elija el botón *Aceptar*.

---

## 8 Menú Ver

Opciones: **Barra de Herramientas**, **Acerca...** y **Calculadora** (Ctrl+K).

### 8.1 Barra de Herramientas

Permite mostrar u ocultar la barra de herramientas.

### 8.2 Acerca...

Muestra una ventana de información del sistema.

*Ventana «Acerca de Contabilidad»: Centauro 2003 de 32 Bits para Entidades Financieras Fiscalizadas, módulo Contabilidad, versión 3.4.1, autorizado para Coop. Catedral R.L. (Oficina Central). Sistema Financiero Informático desarrollado en Cochabamba-Bolivia por el Grupo Centauro, en colaboración y cumplimiento de requerimientos de Entidades Financieras Fiscalizadas por la Superintendencia de Bancos y Entidades Financieras. Software protegido por la Dirección de Derechos de Autor dependiente del Gobierno de Bolivia (Resolución Administrativa Nro. 6-001-035/2000) y por el contrato privado suscrito por la Entidad que usa la licencia.*

### 8.3 Calculadora

Muestra una calculadora para realizar cualquier operación complementaria. Esta ventana puede ser mostrada en cualquier momento, y mientras se esté realizando cualquier operación, simplemente presionando las teclas **[CONTROL][K]**.

---

## 9 Menú Conexión

### 9.1 Ver Datos de Conexión Actual

Muestra una ventana con información general de la conexión al sistema Centauro (usuario, oficina, servidor, base de datos).

### 9.2 Cambiar Conexión Actual

Permite cambiar la conexión actual a otra conexión (Código Usuario, Clave Usuario, Servidor, Base de Datos).

---

## 10 Ventanas Adicionales

### 10.1 Datos Movimiento

Permite modificar los datos de un movimiento del comprobante.

**Elementos:**

- **Cuenta:** Número de cuenta del movimiento (**F1** = Elegir cuenta).
- **Debe:** Monto en bolivianos del Debe.
- **Haber:** Monto en bolivianos del Haber.
- **Debe M/E:** Monto en moneda extranjera del Debe.
- **Haber M/E:** Monto en moneda extranjera del Haber.
- **Referencia:** Código de referencia del movimiento.
- **Glosa:** Texto descriptivo del movimiento en cuestión.
- **Grabar:** Botón para registrar cambios hechos en el movimiento.
- **Cancelar:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Busque y elija una cuenta para el movimiento; para esto presione **F1** y proceda (ver [10.5](#105-buscar-cuenta)).
2. Escriba el monto en el Debe o el Haber; automáticamente se mostrará su equivalente en moneda extranjera.
3. Si es necesario, escriba la referencia del movimiento.
4. Escriba la descripción del movimiento.
5. Elija el botón *Grabar*.

### 10.2 Buscar Comprobante

Permite buscar y elegir un comprobante de acuerdo al criterio de búsqueda utilizado, para luego realizar alguna operación con éste.

**Elementos:**

- **Número Comprobante:** Texto para buscar por el número del comprobante.
- **Tipo Comprobante:** Lista para buscar por el tipo de comprobante.
- **Fecha:** Texto para buscar el comprobante por la fecha de registro.
- **Mostrar Anulados:** Casilla que indica si la búsqueda incluirá o no los comprobantes anulados.
- **Mostrar solo Pendientes de Cuadre:** Casilla que indica si la búsqueda incluirá o no los comprobantes que faltan cuadrar.
- **Mostrar solo Temporales:** Casilla que indica si la búsqueda mostrará o no solo los comprobantes registrados como temporales.
- **Todos:** Casilla que indica si se mostrarán todos los comprobantes o no.
- **Resultado de la Búsqueda:** Cuadro donde muestra el resultado de la búsqueda (Fecha, Cód., Número, Tipo, Confirmado por, Validado por, Glosa).
- **Buscar:** Botón para iniciar la búsqueda de los comprobantes.
- **Elegir:** Botón para elegir un comprobante ya seleccionado en el cuadro.
- **Salir:** Botón para cancelar la operación a realizar y cerrar la ventana.

**Procedimiento:**

1. Busque el comprobante deseado; para esto, escriba el número de comprobante y/o elija el tipo de comprobante y/o escriba la fecha de registro.
2. Si desea filtrar más la búsqueda, marque la casilla deseada.
3. Elija el botón *Buscar*.
4. Seleccione el comprobante deseado en el cuadro.
5. Elija el botón *Elegir*.

### 10.3 Buscar Caja de Ahorro

Permite buscar una cuenta de caja de ahorro y elegirla, de acuerdo al criterio de búsqueda deseado.

**Elementos:**

- **Persona Natural, Persona Jurídica:** Opción para buscar cuentas de personas naturales o jurídicas.
- **Nº Socio:** Texto para buscar a un socio por su número.
- **Cuenta:** Texto para buscar por la cuenta de caja de ahorro.
- **Documento:** Texto para buscar por el número de documento del socio (p. ej., CI).
- **Producto:** Lista para buscar cuentas por los productos de ahorro existentes.
- **Tipo de Cuenta:** Lista para buscar por los tipos de cuentas que existen.
- **Estado:** Lista para buscar cuentas por los estados que pueden tener las cuentas.
- **Apellido Paterno / Apellido Materno / Nombre:** Textos para buscar cuentas por los datos del socio.
- **Resultado de la Búsqueda:** Cuadro donde muestra el resultado de la búsqueda.
- **Buscar:** Botón para buscar cuentas de caja de ahorro según el criterio de búsqueda aplicado.
- **Elegir:** Botón para elegir y hacer alguna operación con la cuenta seleccionada en el cuadro.
- **Cancelar:** Botón para cancelar la búsqueda y salir de la ventana.

**Procedimiento:**

1. Seleccione si la búsqueda se realizará para personas naturales o jurídicas.
2. Escriba o seleccione una opción de búsqueda en cualquiera de los elementos de la ventana; por ejemplo, escriba el apellido del socio y/o seleccione el producto.
3. Elija el botón *Buscar*.
4. En el cuadro se mostrará el resultado de la búsqueda; si son varias cuentas, seleccione con el mouse la cuenta deseada. En la parte izquierda del cuadro se mostrará ▷ indicando la cuenta seleccionada.
5. Elija el botón *Elegir* para confirmar la elección.

### 10.4 Buscar Persona

Permite buscar una persona y elegirla, modificar los datos, insertar una nueva persona e imprimir los datos de la persona que está registrada en la cooperativa.

**Elementos:**

- **Tipo de Persona:** Lista para seleccionar la búsqueda de personas naturales o jurídicas.
- **Número de socio:** Texto para buscar a la persona por su número de socio.
- **Documento:** Texto para buscar por su número de documento personal.
- **RUC:** Texto para buscar por su número de RUC.
- **Apellido Paterno / Apellido Materno:** Textos para buscar a la persona por sus apellidos.
- **Primer Nombre / Segundo Nombre:** Textos para buscar a la persona por sus nombres.
- **Resultado de la Búsqueda:** Cuadro donde muestra el resultado de la búsqueda realizada, según los criterios utilizados.
- **Buscar:** Botón para buscar a la(s) persona(s) que cumplan con el criterio de búsqueda.
- **Elegir:** Botón para elegir a la persona seleccionada y realizar alguna operación con ella.
- **Modificar:** Botón para realizar modificaciones a los datos de la persona.
- **Insertar:** Botón para registrar una nueva persona dentro de la cooperativa.
- **Imprimir:** Botón para imprimir todos los datos de la persona seleccionada.
- **Salir:** Botón para cancelar la búsqueda y cerrar la ventana.

**Procedimiento: Elegir persona**

1. Seleccione el tipo de persona y escriba el texto con el criterio de búsqueda a realizar (p. ej., en Número de socio, Apellido paterno, etc.).
2. Elija el botón *Buscar*.
3. En el cuadro *Resultado de la Búsqueda* se mostrará la lista de las personas que cumplen con las condiciones; elija con el mouse la persona deseada. En la parte izquierda del cuadro se mostrará ▷ indicando la selección.
4. Elija el botón *Elegir*.

**Procedimiento: Modificar datos de una persona**

1. Seleccione el tipo de persona y escriba el texto con el criterio de búsqueda a realizar.
2. Elija el botón *Buscar*.
3. En el cuadro *Resultado de la Búsqueda* elija con el mouse la persona deseada (aparecerá ▷ a la izquierda).
4. Elija el botón *Modificar*.
5. Escriba los datos correspondientes en la ventana *Modificar Datos Persona* (descrita a continuación).
6. Elija el botón *Guardar Datos*.

**Ventana «Modificar Datos Persona»**

*Ficha «Datos principales»: Código, Nº Socio, Tipo documento, Documento, Complemento SEGIP, Fecha Exp. Doc., NIT, Dígito verificador; apellidos y nombres; país y lugar de nacimiento; fecha de nacimiento; sexo; estado civil; Nº hijos; Nº hijos dependientes; PEP's; país, lugar y tipo de residencia; cónyuge; dirección de domicilio, teléfono, celular, zona; casillas Trabaja, Func. Cooperativa, Directivo Cooperat., Func. Público; tipo de trabajo; e-mail; grado de discapacidad; dependientes discapacitados; profesión y detalle; tipo de casa; egreso mensual en Bs.; casillas Empleado, Propietario, Estudiante, Ama de casa, Otro; ocupación primaria y secundaria (institución, teléfono, celular, zona, dirección, inicio, ingreso mensual, CAEDEC, actividad); Asignar Items; Comunicado respecto a esta persona.*

*Ficha «Datos secundarios»: Datos del Cónyuge; Datos del representante legal (para menores de edad, apoderados, etc.); monto mensual de transacciones (Bs.); motivo de la relación comercial (Caja Ahorro, DPF, Crédito, Otro); origen de los fondos (Salario, Herencia, Ahorro, Actividad independiente, Otro); relación con otras entidades; propietario del dinero a transar y datos del beneficiario; ¿Es PEP? / ¿Tiene relación con algún PEP?; referencias personales / comerciales.*

*Botones: Guardar Datos, Imprimir, Firma y Foto, Salir.*

**Procedimiento: Insertar una nueva persona**

1. Elija el botón *Insertar*.
2. Se mostrará la ventana *Insertar Datos Persona* (la misma descrita arriba); escriba todos los datos referentes a la persona.
3. Elija el botón *Guardar Datos*.

### 10.5 Buscar Cuenta

Permite buscar, modificar e insertar cuentas contables al sistema, en función al plan de cuentas vigente para la cooperativa.

**Elementos:**

- **Cuenta:** Código de la cuenta contable a buscar.
- **Nivel:** Número de nivel de la cuenta a buscar.
- **Descripción:** Texto descriptivo del nombre de la cuenta a buscar.
- **Tipo cuenta:** Lista para buscar la cuenta por su tipo (Título / Movimiento).
- **Grupo:** Lista para buscar la cuenta por el grupo al que pertenece.
- **Resultado de la Búsqueda:** Cuadro donde se muestra el resultado de la búsqueda realizada (Cuenta, Descripción, Tipo, Nivel, Moneda Cuenta, etc.).
- **Buscar:** Botón para iniciar la búsqueda de la o las cuentas.
- **Elegir:** Botón para confirmar la elección de la cuenta.
- **Modificar:** Botón para modificar los datos de la cuenta seleccionada.
- **Insertar:** Botón para insertar una nueva cuenta contable.
- **Salir:** Botón para salir de la ventana.

**Procedimiento: Elegir cuenta**

1. Escriba el código de la cuenta, y/o el número de nivel, y/o el nombre de la cuenta, y/o seleccione el tipo de cuenta, y/o seleccione el grupo al que pertenece.
2. Elija el botón *Buscar*.
3. En el cuadro *Resultado de la Búsqueda* elija con el mouse la cuenta deseada (aparecerá ▷ a la izquierda).
4. Elija el botón *Elegir*.

**Procedimiento: Modificar una cuenta**

1. Escriba el código de la cuenta, y/o el número de nivel, y/o el nombre de la cuenta, y/o seleccione el tipo de cuenta, y/o el grupo.
2. Elija el botón *Buscar*.
3. En el cuadro *Resultado de la Búsqueda* elija con el mouse la cuenta deseada.
4. Elija el botón *Modificar*.
5. Escriba los datos correspondientes de la cuenta en la ventana *Plan de Cuentas* (descrita a continuación).
6. Elija el botón *Grabar*.

**Ventana «Plan de Cuentas»**

*Ficha «Datos Generales»: Cuenta, Descripción, Nivel, Tipo cuenta (Título / Movimiento), Moneda (Bs / $us), Activo Fijo, Grupo (Activo, Pasivo, Patrimonio, Gastos, Ingresos, Contingentes Deudoras, …), Cuenta Mayor, Cuenta AITB, Cuenta Debe, Cuenta Haber, Código FOL, Ponderaciones, Código de Sector, Código Crédito, Entidad Finan. Ficha «Presupuesto». Botones: Grabar, Eliminar, Cancelar.*

**Procedimiento: Insertar una nueva cuenta**

1. Elija el botón *Insertar*.
2. Se mostrará la ventana *Plan de Cuentas* (descrita arriba); escriba todos los datos referentes a la cuenta.
3. Elija el botón *Grabar*.

---

*Cooperativa Catedral R.L. — Sistema Centauro — Contabilidad — Actualizado: Julio 2024*
