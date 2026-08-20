---

description: "Task list for Exportar Todas las Cotizaciones en un .zip"
---

# Tasks: Exportar Todas las Cotizaciones en un .zip

**Input**: Design documents from `/specs/003-exportar-cotizaciones-zip/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Base**: esta funcionalidad **extiende** la app ya implementada de las specs 001 y 002
(`index.html`, `css/estilos.css`, `js/*.js`, `js/vistas/*.js`, `tests/*.test.js`) — no crea un
proyecto nuevo.

**Tests**: se incluyen pruebas automatizadas **únicamente** sobre `nombreArchivoSeguro` (la única
pieza nueva con una regla no trivial: la barra "/" rompería la estructura del .zip si no se
sanitiza), siguiendo el mismo criterio que las specs anteriores. El resto se verifica a mano con
[quickstart.md](./quickstart.md).

**Organization**: tareas agrupadas por historia de usuario para poder implementar, probar y
demostrar cada una por separado.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: puede ejecutarse en paralelo (archivo distinto, sin dependencias pendientes)
- **[Story]**: historia de usuario a la que pertenece (US1, US2, US3)
- Cada tarea indica la ruta exacta del archivo

## Path Conventions

Misma app web estática en la raíz del repositorio que las specs anteriores: `index.html`, `css/`,
`js/`, `js/vistas/`, `tests/`. Ver "Structure Decision" en [plan.md](./plan.md).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: cargar la dependencia nueva que toda la funcionalidad necesita.

- [X] T001 Añadir a `index.html` la etiqueta `<script>` de JSZip por CDN (junto a las de jsPDF ya
  existentes), según research.md decisión #1

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: separar "construir el PDF" de "descargarlo" en `js/pdf.js`, para que el export y la
descarga individual compartan literalmente el mismo código de dibujo (research.md #2).

**⚠️ CRITICAL**: ninguna historia de usuario puede empezar hasta terminar esta fase.

- [X] T002 Refactorizar `js/pdf.js`: extraer a una función exportada
  `construirDocumentoPdf(cotizacion, perfil)` la parte que recalcula los totales y dibuja el
  documento (encabezado, cliente, líneas, totales) devolviendo el objeto `doc` sin guardarlo;
  `generarPdf` (la descarga individual ya existente) conserva sus validaciones (sin cotización,
  sin líneas, sin `jsPDF` cargado) y pasa a llamar a `construirDocumentoPdf` y luego `doc.save(...)`,
  sin cambiar su comportamiento observable (FR-003)

**Checkpoint**: la descarga individual de un PDF sigue funcionando exactamente igual que antes;
`construirDocumentoPdf` queda lista para que el export la reutilice.

---

## Phase 3: User Story 1 - Descargar todas las cotizaciones en PDF de una sola vez (Priority: P1) 🎯 MVP

**Goal**: un botón en Cotizaciones descarga un único .zip con un PDF por cada cotización
existente, idéntico al que ya se descarga de forma individual.

**Independent Test**: crear tres cotizaciones, pulsar "Exportar todo (.zip)", descomprimir el
archivo y comprobar que contiene tres PDF nombrados "número - cliente", cada uno igual al que se
descarga individualmente para esa cotización. Ver escenarios 1-2 de
[quickstart.md](./quickstart.md).

### Implementation for User Story 1

- [X] T003 [US1] Crear `js/exportar.js` con `exportarTodo()`: leer `leerCotizaciones()`
  (`js/almacenamiento.js`, sin cambios de contrato); si no hay ninguna, mostrar un aviso ("no hay
  nada que exportar") y terminar sin generar ningún archivo (FR-012)
- [X] T004 [US1] En `exportarTodo()`, por cada cotización con al menos una línea, construir su PDF
  con `construirDocumentoPdf` (T002) y añadirlo a un `JSZip` con nombre
  `"{numero} - {cliente.nombreORazonSocial}.pdf"` (formato básico; la sanitización de caracteres
  conflictivos llega en la Historia 3) (FR-002, FR-003, FR-004)
- [X] T005 [US1] Generar el archivo .zip final con JSZip y descargarlo con el nombre
  `"presupuestospro-copia-{AAAA-MM-DD}.zip"`, usando la fecha del día en curso (FR-007)
- [X] T006 [US1] Añadir en `index.html`, dentro del listado de Cotizaciones, el botón "Exportar
  todo (.zip)" junto a "Nueva cotización" (FR-001)
- [X] T007 [US1] Conectar ese botón en `js/vistas/cotizacion.js` para que llame a
  `exportarTodo()` (`js/exportar.js`)
- [X] T008 [P] [US1] Ajustar `css/estilos.css` para el nuevo botón, mobile-first, reutilizando los
  tokens de diseño ya existentes (spec 002), sin romper el layout del listado de Cotizaciones

**Checkpoint**: la Historia 1 está completa — exportar todas las cotizaciones en un .zip con sus
PDF ya es demostrable de forma independiente. **Esto ya es publicable como incremento.**

---

## Phase 4: User Story 2 - Guardar también los datos para poder restaurarlos más adelante (Priority: P2)

**Goal**: el mismo .zip incluye, además de los PDF, un archivo de datos con todo lo necesario para
restaurar la aplicación en el futuro.

**Independent Test**: configurar perfil (con logo), catálogo de servicios y de clientes; exportar;
comprobar que el .zip incluye un archivo de datos con esa información completa. Ver escenario 3 de
[quickstart.md](./quickstart.md).

### Implementation for User Story 2

- [X] T009 [US2] Extender `exportarTodo()` en `js/exportar.js` para leer también `leerPerfil()`,
  `leerServicios()` y `leerClientes()`, y añadir al .zip un único archivo de datos JSON con
  `{ perfil, servicios, clientes, cotizaciones }`, tal como se leyeron — sin transformar ni
  validar nada (FR-008, FR-009)

**Checkpoint**: el .zip exportado ya sirve como copia de seguridad completa (PDF + datos), no solo
como archivo de PDFs sueltos.

---

## Phase 5: User Story 3 - Exportar sin sorpresas, con muchas cotizaciones o nombres difíciles (Priority: P3)

**Goal**: un nombre de cliente con caracteres conflictivos no rompe el .zip, y exportar muchas
cotizaciones muestra que el proceso está en curso en vez de parecer congelado.

**Independent Test**: crear una cotización para "Diseño/Web S.A.S." y exportar sin errores; crear
50+ cotizaciones y comprobar que aparece una indicación de progreso mientras se genera el .zip.
Ver escenarios 4-5 de [quickstart.md](./quickstart.md).

### Tests for User Story 3 ⚠️

> **NOTA: escribir estas pruebas PRIMERO y comprobar que fallan antes de implementar.**

- [X] T010 [P] [US3] Escribir en `tests/exportar.test.js` las pruebas de `nombreArchivoSeguro` con
  los casos de referencia obligatorios de
  [data-model.md](./data-model.md#nombrearchivoseguro-regla-derivada-no-almacenada): nombre normal
  sin cambios; "Diseño/Web S.A.S." → "Diseño-Web S.A.S."; vacío o solo espacios → "Sin cliente";
  una cadena con varios caracteres conflictivos (`/ \ : * ? " < > |`) → todos reemplazados por un
  guion

### Implementation for User Story 3

- [X] T011 [US3] Implementar `nombreArchivoSeguro(texto)` en `js/exportar.js` según
  [contracts/exportar.md](./contracts/exportar.md), hasta que T010 pase; usarla en `exportarTodo()`
  (T004) en lugar del formato básico de nombre de archivo (FR-005, FR-006)
- [X] T012 [US3] Añadir en `index.html` un indicador "Exportando…" (oculto por defecto) cerca del
  botón de exportar, y mostrarlo/ocultarlo en `js/vistas/cotizacion.js` al empezar y terminar
  `exportarTodo()` (FR-013)
- [X] T013 [US3] En `exportarTodo()` (`js/exportar.js`), ceder el control al navegador entre la
  construcción de un PDF y el siguiente (research.md decisión #4), para que el indicador
  "Exportando…" se pinte de verdad con volúmenes grandes de cotizaciones (FR-013)
- [X] T014 [P] [US3] Ajustar `css/estilos.css` para el indicador "Exportando…", mobile-first

**Checkpoint**: las tres historias funcionan de forma independiente y en conjunto — exportar es
robusto ante nombres difíciles y volúmenes grandes.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T015 [P] Ejecutar el recorrido completo de [quickstart.md](./quickstart.md) (6 escenarios,
  incluida la prueba con 50+ cotizaciones y la de "exportar no cambia nada", FR-010) en un
  navegador real
- [X] T016 Ejecutar `npm test` y confirmar que las pruebas de `calculos`, `numeracion`, `estado` y
  `exportar` siguen en verde
- [X] T017 [P] Actualizar `README.md` para mencionar el botón "Exportar todo (.zip)"
- [X] T018 Actualizar `CLAUDE.md` con las decisiones de diseño y convenciones nuevas de esta
  feature: una línea por decisión, bajo la sección que corresponda, referenciando la spec
  ("[003] ..."). Solo información transversal y relevante para el proyecto que puedan aprovechar
  futuras features — sin líneas de relleno ni detalle de implementación efímero de esta spec
  (añadida tras el cierre de la spec 003, ver tasks-template.md)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias — primero.
- **Foundational (Phase 2)**: depende de Setup. **Bloquea todas las historias** (el export
  necesita `construirDocumentoPdf`).
- **User Story 1 (Phase 3)**: depende de Foundational. No depende de ninguna otra historia.
- **User Story 2 (Phase 4)**: depende de Foundational y de que `exportarTodo()` ya exista
  (US1, T003-T005) — extiende esa misma función, no la reemplaza.
- **User Story 3 (Phase 5)**: depende de Foundational y de US1 (extiende `exportarTodo()` y el
  nombrado de archivo de T004).
- **Polish (Phase 6)**: después de las historias que se quieran publicar.

### Story Independence

US1 entrega el valor central por sí sola (todos los PDF en un .zip). US2 y US3 **extienden la
misma función** (`exportarTodo()`) en vez de crear un camino paralelo — es la forma más simple de
añadir el archivo de datos y la robustez sin duplicar la orquestación del .zip. Aun así, cada una
se puede probar y demostrar por separado, sin necesitar que la siguiente esté lista.

### Within Each User Story

- US1: el botón (T006-T007) depende de que `exportarTodo()` exista (T003-T005).
- US3: las pruebas de `nombreArchivoSeguro` (T010) se escriben antes de implementarla (T011) y
  deben fallar primero.

### Parallel Opportunities

- US1: T008 (CSS) en paralelo con T003-T007.
- US3: T010 (pruebas) en paralelo con T014 (CSS); T011-T013 dependen de T010.
- Polish: T015 y T017 en paralelo; T016 depende de que T011 (con sus pruebas T010) esté completo.

---

## Parallel Example: User Story 1

```bash
# El ajuste de CSS puede ir en paralelo con el resto de la implementación:
Task: "Ajustar css/estilos.css para el botón de exportar"
```

---

## Implementation Strategy

### MVP First (solo User Story 1)

1. Completar Phase 1: Setup
2. Completar Phase 2: Foundational (bloquea todo lo demás)
3. Completar Phase 3: User Story 1
4. **PARAR Y VALIDAR**: recorrer los escenarios 1-2 de quickstart.md
5. Ya es una mejora útil y demostrable: todas las cotizaciones en PDF, en un solo .zip

### Incremental Delivery

1. Setup + Foundational → base lista (`construirDocumentoPdf` reutilizable)
2. US1 → validar → exportar todos los PDF (MVP de esta spec)
3. US2 → validar → el .zip ya sirve como copia de seguridad completa
4. US3 → validar → robusto ante nombres difíciles y volúmenes grandes
5. Phase 6 → recorrido completo de quickstart.md y verificación final

---

## Notes

- `[P]` = archivos distintos, sin dependencias pendientes.
- Las pruebas automáticas cubren solo `nombreArchivoSeguro`; el resto se valida a mano con
  quickstart.md, igual que en las specs anteriores.
- La única dependencia nueva es JSZip (por CDN); no hay build step ni backend.
- Nada fuera de la spec (constitución, principio III): importar/restaurar, exportar a Excel/CSV,
  copias automáticas o programadas, y envío por correo o a la nube quedan fuera, tal como dice la
  spec.
