---
trigger: always_on
---

## **Reglas Frontend: Vue 3 \+ Quasar (Senior Level)**

### **1\. Arquitectura y Estructura de Archivos**

- **Modularización por Dominio:** Al igual que en el backend, la lógica no debe estar dispersa.
  - `src/modules/[dominio]/components`: Componentes exclusivos del módulo.
  - `src/modules/[dominio]/services`: Llamadas a la API (Axios).
  - `src/modules/[dominio]/views`: Páginas o contenedores principales.
  - `src/modules/[dominio]/composables`: Lógica de estado y funciones reutilizables.
- **Separación de Preocupaciones (SoC):**
  - **Templates:** Solo para estructura y directivas simples (`v-if`, `v-for`). Prohibido meter lógica compleja de JS dentro del HTML.
  - **Patrón View-Composable:** Cada vista principal (`XxxView.vue`) debe estar acompañada de un composable exclusivo (`useXxxView.ts`) que contenga TODA la lógica de presentación, control de diálogos, paginación y referencias. La vista (`.vue`) debe quedar como un layout limpio.
  - **Composables:** Toda la lógica de negocio, validaciones y llamadas a API debe residir en funciones `use...()`.
- **Layering en Frontend:** \* **UI Layer (Quasar):** Solo componentes visuales.
  - **Data Layer (Services):** Clases o funciones que mapean la respuesta del backend a interfaces de TypeScript.

### **2\. Desarrollo con Vue 3 & Script Setup**

- **Uso estricto de `<script setup>`:** No se permite la Options API (`data()`, `methods`).
- **Reactividad:** \* Usar `ref()` para valores primitivos (strings, booleans, numbers).
  - Usar `reactive()` solo para objetos complejos o estados de formularios.
- **Props y Emits:** Deben definirse usando macros con tipos de TypeScript:  
  const props \= defineProps\<{ id: string; active: boolean }\>();  
  const emit \= defineEmits\<{ (e: 'update', value: number): void }\>();

### **3\. Estándares de Quasar Framework**

- **Uso de Layouts:** Centralizar la navegación, sidebars y footers en `src/layouts/`. Las vistas solo deben preocuparse por su contenido.
- **Componentización Atómica:** Si un componente de Quasar (ej. `q-table,` `q-dialog o cualquier otro componente`) supera las 20 líneas de configuración, debe extraerse a un componente personalizado.
- **Plugins de Quasar:** Usar siempre los plugins oficiales (`Notify`, `Loading`, `Dialog`) para mantener la consistencia visual, en lugar de librerías externas.
- **Estilo:** Tratar siempre de usar estilos oficiales de quasar para el diseño de interfaces.

### **4\. Gestión de Estado y Persistencia**

- **Pinia Store:** Usar Pinia para estado global (Auth, Preferencias del Usuario).
  - Cada store debe seguir el patrón **Setup Store** (usando refs y computed en lugar de state/getters).
- **Manejo de API (Axios):** \* Crear una instancia de Axios centralizada con interceptores para inyectar el **JWT** y manejar errores 401/403 de forma global.
  - Cada endpoint debe tener su propia **Interface** de TypeScript que coincida con los DTOs del backend.
  - Se debe tener una clase base para los endpoint básicos de un CRUD.

### **5\. Tipado y Validación (TypeScript)**

- **Strict Typing:** Prohibido el uso de `any`. Se deben tipar todas las variables, retornos de funciones y respuestas de API.
- **Validación de Formularios:** Usar las reglas internas de Quasar (`:rules="[...]"`). Para formularios muy complejos, integrar **Vuelidate** o **VeeValidate**.
- **Interfaces Compartidas:** Mantener una carpeta `src/models` o `src/interfaces` para los modelos de datos que reflejen las entidades del backend (BaseEntity, User, etc.).

### **6\. UX y Feedback del Sistema**

- **Skeleton Screens:** Usar `q-skeleton` mientras se cargan datos de la API para mejorar la percepción de velocidad.
- **Manejo de Errores UI:** Cada error del backend (NotFoundException, etc.) debe disparar un `q-notify` con el color `negative` y un mensaje legible para el usuario.
- **Soft Delete Awareness:** En las tablas o listas, filtrar siempre por `deleted_at == null` a menos que la vista sea de "Papelera" o "Auditoría".

## **7\. Patrón de Comunicación y Flujo de Datos**

Se debe garantizar un flujo de datos claro, predecible y desacoplado entre componentes.

- Se prohíbe el uso de _prop drilling_ (paso de props a través de múltiples niveles de componentes).
- Se limita el uso de eventos (`emit`) a una profundidad máxima de dos niveles.
- Para compartir estado o lógica entre múltiples componentes, se debe utilizar:
  - Composables reutilizables (`useXxx`)
  - Stores globales mediante Pinia

Esto asegura una arquitectura mantenible y escalable.

## **8\. Manejo de Permisos y Seguridad en el Frontend**

La validación de permisos debe ser centralizada y desacoplada de la vista.

- Se debe implementar un composable global, por ejemplo: `usePermissions()`.
- Se prohíbe realizar validaciones de permisos directamente en templates complejos.
- Las validaciones deben ejecutarse en:
  - Composables
  - Helpers
- Opcionalmente, se pueden implementar directivas personalizadas para permisos.
- **Control Granular de UI (`v-can`):** Todo botón de acción en tablas o vistas (incluso acciones de visualización como "Ver Detalles") debe estar rigurosamente protegido por la directiva `v-can`.
- **Consistencia de Nomenclatura:** Los strings de los permisos (ej. `modulo:view`, `modulo:manage`) deben coincidir exactamente con los sufijos almacenados en la base de datos para evitar errores de autorización (403 Forbidden).

Esto permite mantener consistencia y facilita auditorías de seguridad.

## **9\. Manejo de Formularios Complejos**

Los formularios deben estructurarse de forma modular y reutilizable.

- Cada formulario complejo debe encapsularse en su propio composable:
  - `useVentaForm()`, `useClienteForm()`, etc.
- Se debe separar claramente:
  - Estado del formulario
  - Validaciones
  - Lógica de envío (submit)
- **Referencias Globales:** Todo formulario (`q-form`) debe vincularse usando `const formRef = ref<QForm | null>(null);` devuelto desde el composable para ejecutar la validación global (`formRef.value?.validate()`).
  - Para evitar falsos positivos del linter cuando el ref solo se consume en el template, se debe usar la directiva: `// eslint-disable-next-line @typescript-eslint/no-unused-vars`.
- El componente visual solo debe consumir el composable.

Esto mejora la mantenibilidad y facilita testing.

## **10\. Estrategia de Carga de Datos (Data Fetching)**

Las llamadas a la API deben ser controladas y optimizadas.

- Se prohíbe realizar llamadas directas a la API sin control dentro de `onMounted`.
- Se deben definir funciones explícitas de carga, por ejemplo: `loadData()`.
- Se recomienda implementar mecanismos simples de cache en composables.
- La paginación debe ser gestionada desde el backend (_server-side pagination_).

Esto optimiza el rendimiento y reduce cargas innecesarias.

## **11\. Manejo Escalable de Tablas**

Las tablas deben ser reutilizables y estandarizadas.

- Se prohíbe el uso directo de `q-table` en vistas complejas.
- Se deben crear componentes base o wrappers:
  - `BaseTable`
  - `CrudTable`
- Estos componentes deben incluir:
  - Paginación
  - Filtros
  - Estado de carga
  - Manejo de errores

Esto garantiza consistencia visual y funcional.

## **12\. Estrategia de Loading**

El manejo de estados de carga debe ser consistente.

- Se debe implementar un composable global (`useLoading`).
- Se diferencian dos tipos de loading:
  - Global: para operaciones críticas o bloqueantes
  - Local: para tablas o formularios

Esto mejora la experiencia de usuario.

## **13\. Manejo Centralizado de Errores**

El tratamiento de errores debe ser uniforme en toda la aplicación.

- Se debe implementar un helper central (`handleError`).
- Este debe:
  - Interpretar errores HTTP
  - Mapearlos a mensajes comprensibles
  - Mostrar notificaciones mediante Quasar (`Notify`)
- Se deben definir mensajes fallback para errores inesperados.

Esto mejora la robustez del sistema y la experiencia del usuario.

## **14\. Normalización de Datos (Mapper Layer)**

Los datos provenientes del backend deben ser transformados antes de ser utilizados.

- Se prohíbe el uso directo de DTOs del backend en la UI.
- Se deben implementar funciones de mapeo (`mappers`).
- Estas funciones deben:
  - Convertir tipos de datos
  - Adaptar estructuras
  - Asegurar consistencia con los modelos frontend

Esto desacopla el frontend del backend.

## **15\. Convenciones de Nomenclatura**

Se deben seguir convenciones estrictas para garantizar uniformidad.

- Componentes: `PascalCase`
- Composables: `useXxx`
- Servicios: `xxx.service.ts`
- Stores: `xxx.store.ts`

Esto facilita la lectura y mantenimiento del código.

---

## **16\. Reutilización de Componentes**

Se debe fomentar la creación de componentes base reutilizables.

- Crear una carpeta común: `src/components/base`
- Ejemplos:
  - BaseInput
  - BaseSelect
  - BaseDialog
  - BaseTable
- Todos los componentes base deben tener una API consistente.
- **Evitar Propiedades Redundantes:** Al implementar estos componentes, se prohíbe pasar propiedades repetitivas (como `dense`, `size="sm"` generalizados, etc.) en las vistas. El componente base debe encapsular estos estilos por defecto para mantener los templates limpios.

Esto reduce duplicación y mejora la escalabilidad.

## **17\. Performance y Optimización**

Se deben aplicar buenas prácticas para optimizar el rendimiento.

- Implementar _lazy loading_ en vistas y módulos.
- Evitar watchers innecesarios o lógica compleja reactiva.
- Utilizar `shallowRef` para estructuras de datos grandes.

Esto mejora la eficiencia de la aplicación.

## **18\. Control de Efectos Secundarios**

La lógica reactiva debe ser controlada y predecible.

- Se prohíbe lógica compleja en templates o watchers.
- Se recomienda:
  - Uso de `watchEffect`
  - Uso de funciones explícitas para efectos secundarios

Esto evita comportamientos inesperados.

## **20\. Logs y Debugging**

El manejo de logs debe ser controlado.

- Se debe implementar un helper (`useLogger`).
- Se prohíbe el uso de `console.log` en producción.
- Los logs deben limitarse a entornos de desarrollo.

Esto mejora la seguridad y limpieza del código.

## **21\. Configuración por Entorno**

La configuración debe centralizarse y adaptarse al entorno.

- Crear una carpeta: `src/config`
- Utilizar variables de entorno (`import.meta.env`)
- Evitar valores hardcodeados en el código

Esto permite despliegues flexibles.

## **22\. Estandarización de Operaciones CRUD**

Se debe definir un patrón común para operaciones CRUD.

- Implementar una clase base (`BaseService<T>`)
- Métodos estándar:
  - `getAll`
  - `getById`
  - `create`
  - `update`
  - `delete`
- Cada servicio específico debe extender esta base

Esto mejora la consistencia y reutilización.

### **Consistencia con Backend (DDD)**

El frontend debe reflejar la estructura del backend:

- Cada módulo frontend debe corresponder a un módulo backend
- Ejemplo:
  - Backend: `ventas`
  - Frontend: `modules/ventas`

Esto facilita la alineación entre equipos y reduce errores.
