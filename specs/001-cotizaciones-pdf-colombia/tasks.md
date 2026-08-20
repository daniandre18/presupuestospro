---

description: "Task list for PresupuestosPro v0 — cotizaciones en PDF para freelancers colombianos"
---

# Tasks: Cotizaciones en PDF para Freelancers Colombianos (PresupuestosPro v0)

**Input**: Design documents from `/specs/001-cotizaciones-pdf-colombia/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)

**Tests**: Se incluyen pruebas automatizadas **únicamente** sobre las fórmulas de dinero y la
numeración (`js/calculos.js`, `js/numeracion.js`), según decide el plan: es el único punto donde un
error cuesta plata real (SC-002). Todo lo demás se verifica a mano siguiendo
[quickstart.md](./quickstart.md), conforme al principio de constitución "Verificable por una
persona no técnica".

**Organization**: Tareas agrupadas por historia de usuario para poder implementar, probar y
publicar cada una por separado.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede ejecutarse en paralelo (archivo distinto, sin dependencias pendientes)
- Los IDs con sufijo (`T006a`, `T018a`, …) son tareas añadidas tras el análisis de consistencia; se numeran así para no romper las referencias a las tareas ya existentes
- **[Story]**: Historia de usuario a la que pertenece (US1, US2, US3, US4)
- Cada tarea indica la ruta exacta del archivo

## Path Conventions

App web estática en la raíz del repositorio (sin backend, sin paso de compilación):
`index.html`, `css/`, `js/`, `js/vistas/`, `tests/`. Ver "Structure Decision" en
[plan.md](./plan.md).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Dejar el esqueleto de la app estática listo para trabajar.

- [X] T001 Crear la estructura de carpetas del proyecto (`css/`, `js/`, `js/vistas/`, `tests/`) según la sección "Source Code" de plan.md
- [X] T002 Crear `index.html` con el esqueleto de la página única: `<meta name="viewport">` para móvil, `lang="es-CO"`, contenedores vacíos para las vistas (perfil, catálogo de servicios, catálogo de clientes, cotización) y la carga de `js/app.js` como módulo ES
- [X] T003 [P] Añadir las etiquetas `<script>` de jsPDF y jsPDF-AutoTable por CDN en `index.html`, según la decisión #3 de research.md
- [X] T004 [P] Crear `css/estilos.css` con la base mobile-first: una columna, campos y botones grandes para el dedo, tipografía legible, y `@media` query que amplía el layout en pantallas grandes (SC-006)
- [X] T005 [P] Crear `package.json` mínimo en la raíz con el script `test` que ejecuta `node --test tests/` (sin dependencias de producción; jsPDF entra por CDN)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Piezas compartidas que toda historia necesita: guardar datos, navegar entre pantallas y mostrar montos en pesos.

**⚠️ CRITICAL**: Ninguna historia de usuario puede empezar hasta terminar esta fase.

- [X] T006 Implementar `js/almacenamiento.js` con las cuatro claves `presupuestospro:*` y las operaciones de lectura/escritura de perfil, servicios, clientes y cotizaciones, según [contracts/almacenamiento.md](./contracts/almacenamiento.md); las lecturas de claves inexistentes devuelven `null` (perfil) o arreglo vacío (listas), nunca un error
- [X] T006a Añadir en `js/almacenamiento.js` el manejo de fallo de escritura (`QuotaExceededError` y cualquier rechazo del navegador): la operación devuelve un resultado de error en vez de lanzar una excepción sin capturar (FR-013, [contracts/almacenamiento.md](./contracts/almacenamiento.md))
- [X] T006b Mostrar en la interfaz el aviso de guardado fallido — "este cambio no quedó guardado" — cada vez que una operación de `js/almacenamiento.js` devuelva error, para que nadie crea guardada una cotización que no lo está (FR-013)
- [X] T007 [P] Implementar en `js/calculos.js` las funciones de formato de presentación: montos con `Intl.NumberFormat('es-CO', {style:'currency', currency:'COP', maximumFractionDigits:0})` y fechas en formato es-CO, según la sección "Contrato: Formato de presentación" de [contracts/calculos.md](./contracts/calculos.md)
- [X] T008 Implementar `js/app.js`: arranque de la aplicación y navegación entre las cuatro vistas (cotización, perfil, catálogo de servicios, catálogo de clientes) mostrando/ocultando contenedores de `index.html`, sin recargar la página
- [X] T009 [P] Añadir en `css/estilos.css` los estilos compartidos de formularios, tablas de líneas (con desplazamiento horizontal contenido en móvil), botones y mensajes de alerta

**Checkpoint**: la app abre, navega entre pantallas vacías y sabe leer/escribir en el almacenamiento local.

---

## Phase 3: User Story 1 - Crear una cotización y descargarla en PDF con los cálculos correctos (Priority: P1) 🎯 MVP

**Goal**: Un independiente sin perfil ni catálogos puede escribir un cliente y dos líneas a mano, ver base gravable, IVA, retención y total calculados al instante, y descargar el PDF.

**Independent Test**: Abrir la app recién publicada, sin configurar nada, crear la cotización de referencia (líneas de $1.500.000 y $500.000, cliente Persona Jurídica, retención 10 %) y comprobar que el total es $2.180.000 y que el PDF descargado trae el desglose completo. Ver escenarios 1-5 de [quickstart.md](./quickstart.md).

### Tests for User Story 1 ⚠️

> **NOTA: escribir estas pruebas PRIMERO y comprobar que fallan antes de implementar.**

- [X] T010 [P] [US1] Escribir en `tests/calculos.test.js` las pruebas de los cuatro casos de referencia obligatorios de [contracts/calculos.md](./contracts/calculos.md): $2.180.000 (Persona Jurídica, 10 %), $2.160.000 (11 %), $2.380.000 (sin retención) y $2.380.000 (Persona Natural con retención activada por error)
- [X] T011 [P] [US1] Añadir en `tests/calculos.test.js` las pruebas de redondeo al peso entero (0,5 hacia arriba) aplicado por separado a IVA, retención y total, el caso de cotización sin líneas (base 0), los casos de tarifa de retención inválida (0, negativa y > 100) —`calcularTotales` devuelve `retencion` = 0 y nunca un total negativo (FR-006)— y el importe de una línea con cantidad decimal (p. ej. 1,5 × $200.000 = $300.000), redondeado al peso entero (FR-005)
- [X] T012 [P] [US1] Escribir en `tests/numeracion.test.js` las pruebas de `siguienteNumero`: primera cotización del año → `AAAA-001`; con `2026-001` existente → `2026-002`; cambio de año calendario → reinicio a `001`; cotizaciones de años anteriores ignoradas

### Implementation for User Story 1

- [X] T013 [P] [US1] Implementar `calcularImporteLinea` y `calcularTotales` en `js/calculos.js` siguiendo el orden de reglas de [contracts/calculos.md](./contracts/calculos.md): base gravable, IVA 19 % siempre, retención solo si el cliente es Persona Jurídica y está activada (FR-007: el tipo de cliente manda sobre el interruptor), total = base + IVA − retención, cada importe redondeado al peso entero
- [X] T014 [P] [US1] Implementar `siguienteNumero(cotizacionesExistentes, fechaActual)` en `js/numeracion.js`, calculando el consecutivo `AAAA-NNN` a partir de las cotizaciones ya guardadas del año en curso (sin contador aparte), según data-model.md
- [X] T015 [US1] Verificar que T010-T012 pasan ejecutando `node --test tests/`; corregir `js/calculos.js` y `js/numeracion.js` hasta que los totales de referencia coincidan exactamente
- [X] T016 [US1] Implementar en `js/vistas/cotizacion.js` el formulario de datos del cliente escrito a mano (nombre o razón social, tipo de personería obligatorio, teléfono y correo opcionales), guardándolo como copia dentro de la cotización según data-model.md
- [X] T017 [US1] Implementar en `js/vistas/cotizacion.js` la gestión de líneas escritas a mano: añadir, editar descripción/cantidad/precio y eliminar, rechazando cantidad o precio menor o igual a cero con un aviso en pantalla; la cantidad acepta hasta 2 decimales (1,5 horas) y el precio unitario solo pesos enteros (FR-005)
- [X] T018 [US1] Implementar en `js/vistas/cotizacion.js` el control de retención en la fuente: interruptor de activación y campo de porcentaje libre, con 10 %, 11 %, 4 % y 6 % como atajos sugeridos; el control se deshabilita o se ignora cuando el cliente es Persona Natural (FR-006, FR-007)
- [X] T018a [US1] Validar en `js/vistas/cotizacion.js` la tarifa de retención: solo se acepta un valor mayor que cero y no mayor que 100 %; fuera de ese rango se muestra un aviso en pantalla y no se activa la retención (FR-006)
- [X] T019 [US1] Conectar en `js/vistas/cotizacion.js` el recálculo automático: cualquier cambio en líneas, cliente o retención actualiza al instante el desglose en pantalla (base, IVA, retención, total) usando `js/calculos.js`, sin recargar la página
- [X] T020 [US1] Implementar en `js/vistas/cotizacion.js` la creación de una cotización nueva: asignar `numero` con `js/numeracion.js`, `fechaEmision` de hoy y `fechaValidez` a 30 días calendario, y guardarla con `js/almacenamiento.js`; el número se muestra pero no es editable (FR-008, FR-009)
- [X] T021 [US1] Implementar `js/pdf.js` con `generarPdf(cotizacion, perfil)` usando jsPDF + AutoTable, incluyendo todo el contenido obligatorio de [contracts/pdf.md](./contracts/pdf.md): encabezado, datos del independiente y del cliente, número, fecha de emisión y validez, tabla de líneas y desglose de totales, con nombre de archivo `Cotizacion-AAAA-NNN.pdf`
- [X] T021a [US1] Implementar en `js/pdf.js` el caso **sin perfil configurado** (`perfil` es `null`, el estado normal en el MVP antes de US2): encabezar el documento con "Cotización" y su número y omitir por completo el bloque de datos del emisor, sin campos vacíos ni error (FR-017, [contracts/pdf.md](./contracts/pdf.md) puntos 1-2)
- [X] T022 [US1] Añadir en `js/pdf.js` el bloqueo de descarga cuando la cotización no tiene líneas: no se genera archivo y se muestra una alerta pidiendo añadir al menos una línea (FR-011)
- [X] T023 [US1] Añadir en `js/pdf.js` el recálculo de totales justo antes de generar el documento, para que un PDF descargado tras editar refleje los cambios conservando el mismo número de cotización (FR-010)
- [X] T024 [US1] Implementar en `js/vistas/cotizacion.js` la edición de una cotización ya guardada (líneas, cliente, retención) reemplazándola en el almacenamiento sin cambiar su `id` ni su `numero` (FR-010)
- [X] T024a [US1] Implementar en `js/vistas/cotizacion.js` el listado de cotizaciones guardadas, para abrir una anterior, editarla y volver a descargar su PDF — es la única vía de interfaz para llegar a una cotización ya emitida, de la que dependen el escenario 6 de US1, FR-010, FR-013, SC-003 y SC-004 (antes T041, en la fase de pulido)
- [X] T025 [US1] Ajustar en `css/estilos.css` la pantalla de cotización para móvil: tabla de líneas legible sin desplazamiento horizontal de la página y desglose de totales visible sin hacer zoom

**Checkpoint**: la historia P1 está completa — se puede crear y descargar una cotización correcta sin perfil ni catálogos, reabrir una cotización anterior desde el listado y volver a descargar su PDF con el mismo número. **Esto ya es publicable como MVP.**

---

## Phase 4: User Story 2 - Configurar el perfil de marca del independiente (Priority: P2)

**Goal**: El independiente guarda su nombre, documento, contacto y logo una sola vez y aparecen automáticamente en todos sus PDF.

**Independent Test**: Completar el perfil, crear una cotización nueva y comprobar que el PDF sale con esos datos y el logo sin volver a escribirlos; borrar el logo y comprobar que el PDF se genera igual con el nombre en el encabezado. Ver escenario 6 de [quickstart.md](./quickstart.md).

### Implementation for User Story 2

- [X] T026 [US2] Implementar en `js/vistas/perfil.js` el formulario de perfil: nombre o razón social, tipo de documento (NIT, CC o CE), número de documento, teléfono y correo opcionales, guardando con `js/almacenamiento.js` (FR-001)
- [X] T027 [US2] Implementar en `js/vistas/perfil.js` la subida del logo: convertir a base64, validar que sea PNG o JPG de máximo 2 MB, y rechazar con un aviso claro si no cumple (FR-001)
- [X] T028 [US2] Añadir en `js/almacenamiento.js` la validación defensiva del logo (formato y tamaño) antes de guardar el perfil, según [contracts/almacenamiento.md](./contracts/almacenamiento.md)
- [X] T029 [US2] Conectar `js/pdf.js` con el perfil guardado: mostrar el logo en el encabezado y los datos del independiente en el documento (FR-012)
- [X] T030 [US2] Añadir en `js/pdf.js` el respaldo cuando no hay logo: mostrar el nombre o razón social en el encabezado, sin espacio en blanco ni error (FR-016)
- [X] T031 [P] [US2] Ajustar en `css/estilos.css` la pantalla de perfil para móvil, incluyendo la vista previa del logo cargado

**Checkpoint**: US1 y US2 funcionan de forma independiente; los PDF ya salen con la marca del independiente.

---

## Phase 5: User Story 3 - Reutilizar un catálogo de servicios (Priority: P3)

**Goal**: El independiente mantiene sus servicios con precio por defecto y los añade a una cotización sin reescribirlos.

**Independent Test**: Dar de alta dos servicios, comprobar que aparecen para añadir a una cotización nueva con su precio precargado, y que editarlos o borrarlos después no altera cotizaciones ya creadas. Ver escenario 7 de [quickstart.md](./quickstart.md).

### Implementation for User Story 3

- [X] T032 [US3] Implementar en `js/vistas/catalogoServicios.js` el alta, edición y eliminación de servicios (nombre obligatorio y precio por defecto mayor que cero, rechazando con aviso en pantalla el precio en cero o negativo), persistiendo con `js/almacenamiento.js` (FR-002)
- [X] T033 [US3] Añadir en `js/vistas/cotizacion.js` la opción de añadir una línea desde el catálogo de servicios, **copiando** descripción y precio dentro de la cotización y dejándolos editables en esa línea (FR-005, decisión de copia de data-model.md)
- [X] T034 [US3] Verificar y ajustar que `eliminarServicio` en `js/almacenamiento.js` solo toca el catálogo, dejando intactas las líneas ya copiadas en cotizaciones existentes
- [X] T035 [P] [US3] Ajustar en `css/estilos.css` la pantalla de catálogo de servicios para móvil (lista táctil con acciones de editar y eliminar)

**Checkpoint**: US1, US2 y US3 funcionan de forma independiente.

---

## Phase 6: User Story 4 - Reutilizar un catálogo de clientes (Priority: P3)

**Goal**: El independiente elige clientes ya usados de una lista, en vez de reescribir sus datos.

**Independent Test**: Crear una cotización para un cliente nuevo, comprobar que queda disponible para seleccionar en la siguiente, y que editarlo después no cambia las cotizaciones ya emitidas. Ver escenario 7 de [quickstart.md](./quickstart.md).

### Implementation for User Story 4

- [X] T036 [US4] Implementar en `js/vistas/catalogoClientes.js` el alta, edición y eliminación de clientes (nombre o razón social, tipo de personería, teléfono y correo opcionales), persistiendo con `js/almacenamiento.js` (FR-003)
- [X] T037 [US4] Añadir en `js/vistas/cotizacion.js` el selector de cliente existente del catálogo, que **copia** sus datos dentro de la cotización, manteniendo la opción de registrar uno nuevo a mano (FR-004)
- [X] T038 [US4] Guardar automáticamente en el catálogo de clientes los clientes registrados a mano al crear una cotización, para que estén disponibles en la siguiente (US4 escenario 1)
- [X] T039 [US4] Verificar que editar o eliminar un cliente del catálogo no modifica los datos de cliente ya copiados en cotizaciones existentes
- [X] T040 [P] [US4] Ajustar en `css/estilos.css` la pantalla de catálogo de clientes para móvil

**Checkpoint**: las cuatro historias funcionan de forma independiente.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T042 [P] Revisar que toda la interfaz y el PDF estén en español de Colombia y que todos los montos se muestren en COP sin decimales (FR-015, constitución principio II)
- [ ] T043 [P] Ejecutar el recorrido completo de [quickstart.md](./quickstart.md) (escenarios 1 a 9, incluido el 2b de validación de tarifa) en un navegador de escritorio y en un celular real, dejando constancia del resultado de cada escenario; el escenario 9 es la verificación de SC-006 (flujo completo en celular sin zoom ni desplazamiento horizontal)
- [ ] T044 Publicar la app en un hosting estático (Netlify, Vercel, Cloudflare Pages o GitHub Pages) con comando de build vacío y directorio de publicación en la raíz, y verificar en el celular que la URL con HTTPS funciona y conserva los datos entre sesiones
- [X] T045 [P] Crear `README.md` en la raíz con las instrucciones de ejecución local y de publicación resumidas de [quickstart.md](./quickstart.md)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias — primero.
- **Foundational (Phase 2)**: depende de Setup. **Bloquea todas las historias.**
- **User Story 1 (Phase 3)**: depende de Foundational. No depende de ninguna otra historia.
- **User Story 2 (Phase 4)**: depende de Foundational. Toca `js/pdf.js`, creado en US1 — si se trabaja en paralelo con US1, coordinar ese archivo.
- **User Story 3 (Phase 5)**: depende de Foundational. Toca `js/vistas/cotizacion.js`, creado en US1.
- **User Story 4 (Phase 6)**: depende de Foundational. Toca `js/vistas/cotizacion.js`, creado en US1.
- **Polish (Phase 7)**: después de las historias que se quieran publicar.

### Story Independence

Cada historia se puede **probar y publicar por separado**: US1 entrega valor sin perfil ni catálogos; US2, US3 y US4 añaden ahorro de tiempo e imagen sin romper lo anterior. La dependencia de archivo (US2/US3/US4 extienden archivos creados en US1) es de secuencia de trabajo, no de funcionalidad.

### Within Each User Story

- Las pruebas de US1 (T010-T012) se escriben **antes** de implementar `js/calculos.js` y `js/numeracion.js` y deben fallar primero.
- Funciones de cálculo antes que las vistas que las usan.
- Vista de cotización antes que la generación del PDF.
- T024a (listado de cotizaciones) va después de T024 (edición) y antes del checkpoint del MVP: sin listado no hay forma de comprobar el escenario 6 de US1 ni SC-003/SC-004.

### Parallel Opportunities

- Setup: T003, T004 y T005 en paralelo tras T002.
- Foundational: T007 y T009 en paralelo con T006/T008.
- US1: las tres tareas de prueba (T010-T012) en paralelo; luego T013 y T014 en paralelo (archivos distintos).
- Tras la fase Foundational, US2, US3 y US4 pueden repartirse entre personas distintas si US1 ya creó `js/pdf.js` y `js/vistas/cotizacion.js`.
- Los ajustes de estilos por pantalla (T031, T035, T040) son paralelizables entre sí.

---

## Parallel Example: User Story 1

```bash
# Primero, las tres tareas de prueba juntas:
Task: "Pruebas de los cuatro casos de referencia en tests/calculos.test.js"
Task: "Pruebas de redondeo y cotización vacía en tests/calculos.test.js"
Task: "Pruebas de numeración AAAA-NNN en tests/numeracion.test.js"

# Después, las dos implementaciones puras en paralelo:
Task: "Implementar calcularTotales en js/calculos.js"
Task: "Implementar siguienteNumero en js/numeracion.js"
```

---

## Implementation Strategy

### MVP First (solo User Story 1)

1. Completar Phase 1: Setup
2. Completar Phase 2: Foundational (bloquea todo lo demás)
3. Completar Phase 3: User Story 1
4. **PARAR Y VALIDAR**: recorrer los escenarios 1-5 de quickstart.md
5. Publicar (T044) — ya es una herramienta útil: cotización correcta en PDF, en minutos

### Incremental Delivery

1. Setup + Foundational → base lista
2. US1 → validar → **publicar (MVP)**
3. US2 (marca en el PDF) → validar → publicar
4. US3 y US4 (catálogos, ahorro de tiempo) → validar → publicar
5. Phase 7 → pulido y verificación completa en móvil

---

## Notes

- `[P]` = archivos distintos, sin dependencias pendientes.
- Las pruebas automáticas cubren solo dinero y numeración; el resto se valida a mano con quickstart.md.
- No hay backend, base de datos ni claves: publicar es subir archivos estáticos.
- Nada fuera de la spec (constitución, principio III): las ideas nuevas se anotan como propuesta, no se construyen.
