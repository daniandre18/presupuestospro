---

description: "Task list for Página de Inicio y Rediseño Visual de PresupuestosPro"
---

# Tasks: Página de Inicio y Rediseño Visual de PresupuestosPro

**Input**: Design documents from `/specs/002-index-rediseno-visual/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Base**: esta funcionalidad **extiende** la app ya implementada de la spec 001
(`index.html`, `css/estilos.css`, `js/*.js`, `js/vistas/*.js`, `tests/*.test.js`) — no crea un
proyecto nuevo. Las tareas de Setup y Foundational modifican archivos existentes, no los crean
desde cero.

**Tests**: se incluyen pruebas automatizadas **únicamente** sobre `js/estado.js` (la única pieza
nueva con reglas de negocio no triviales: Vencida no sobrescribe Aceptada/Rechazada), siguiendo
el mismo criterio que la spec 001 (constitución, principio IV: "Verificable por una persona no
técnica"). El resto se verifica a mano con [quickstart.md](./quickstart.md).

**Organization**: tareas agrupadas por historia de usuario para poder implementar, probar y
demostrar cada una por separado.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: puede ejecutarse en paralelo (archivo distinto, sin dependencias pendientes)
- Los IDs con sufijo (`T019a`, `T021a`) se numeran así para no romper las referencias a las
  tareas ya existentes; se añadieron tras el análisis de consistencia (`/speckit-analyze`)
- **[Story]**: historia de usuario a la que pertenece (US1, US2, US3, US4)
- Cada tarea indica la ruta exacta del archivo

## Path Conventions

Misma app web estática en la raíz del repositorio que la spec 001: `index.html`, `css/`, `js/`,
`js/vistas/`, `tests/`. Ver "Structure Decision" en [plan.md](./plan.md).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: preparar el sistema de diseño (tokens CSS) que toda la app va a consumir.

- [X] T001 Extender `:root` en `css/estilos.css` con la escala tipográfica (2-3 tamaños), la
  escala de espaciado (`--espacio-xs`, `--espacio-sm`, `--espacio-md`, `--espacio-lg`, en
  reemplazo de la única `--espacio` de la spec 001) y los cinco pares de color de estado
  (`--color-estado-{borrador,enviada,aceptada,rechazada,vencida}-fondo` / `-texto`), según
  [contracts/diseno.md](./contracts/diseno.md); no se aplican todavía a ningún componente

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: la quinta vista (Inicio) y la navegación con parámetro de filtro que todas las
historias necesitan.

**⚠️ CRITICAL**: ninguna historia de usuario puede empezar hasta terminar esta fase.

- [X] T002 [P] Añadir a `index.html` el contenedor `<section id="vista-inicio" hidden>` (vacío,
  con sus títulos de bloque para accesos y resumen) y el botón "Inicio" en el menú común,
  **como primer botón**, antes de "Cotizaciones" (FR-001, FR-002)
- [X] T003 [P] Crear `js/vistas/inicio.js` como módulo vacío que exporta `iniciar()` y
  `alEntrar(opciones)` sin cuerpo, para que `js/app.js` pueda importarlo sin romper la app antes
  de que la Historia 1 lo complete
- [X] T004 Extender `js/app.js`: importar `./vistas/inicio.js`, registrar `"inicio"` en el mapa
  `VISTAS`, cambiar la vista inicial de `"cotizacion"` a `"inicio"` en `iniciar()`, y extender
  `mostrarVista(nombre, opciones)` para reenviar `opciones` al `alEntrar(opciones)` de la vista
  destino si la función lo acepta (research.md decisión #7, FR-001)

**Checkpoint**: la app carga mostrando una pantalla de Inicio vacía, con el menú de 5 botones
funcionando; ninguna historia de usuario tiene todavía contenido real.

---

## Phase 3: User Story 1 - Entrar a la aplicación y saber dónde está todo (Priority: P1) 🎯 MVP

**Goal**: al abrir la raíz, el independiente ve Inicio con accesos a las cuatro secciones y un
resumen de actividad por estado cuyas cifras son tocables y filtran el listado de Cotizaciones.

**Independent Test**: abrir la app sin ninguna cotización (mensaje de invitación), crear varias
cotizaciones en distintos estados, volver a Inicio y comprobar que el resumen coincide con el
listado; tocar la cifra de un estado y comprobar que el listado se abre filtrado a ese estado,
ordenado de la más reciente a la más antigua. Ver escenarios 1-5 de [quickstart.md](./quickstart.md).

### Tests for User Story 1 ⚠️

> **NOTA: escribir estas pruebas PRIMERO y comprobar que fallan antes de implementar.**

- [X] T005 [P] [US1] Escribir en `tests/estado.test.js` las pruebas de `estadoVisible` con los
  casos de referencia obligatorios de [contracts/estado.md](./contracts/estado.md): sin campo
  `estado` → Borrador; Borrador vencida → Vencida; Enviada vencida → Vencida; Aceptada vencida →
  Aceptada (no se sobrescribe); Rechazada vencida → Rechazada (no se sobrescribe); Enviada
  vigente → Enviada
- [X] T006 [P] [US1] Añadir en `tests/estado.test.js` las pruebas de `contarPorEstado` (conteo
  correcto por los cinco estados, `total` siempre igual a `cotizaciones.length`, arreglo vacío →
  las cinco cifras en 0) y de `filtrarPorEstado` (devuelve solo las cotizaciones del estado
  pedido; un estado sin resultados devuelve un arreglo vacío, nunca un error)

### Implementation for User Story 1

- [X] T007 [US1] Implementar en `js/estado.js` `ESTADOS`, `estadoGuardado`, `estadoVisible`,
  `contarPorEstado` y `filtrarPorEstado` según [contracts/estado.md](./contracts/estado.md),
  hasta que T005-T006 pasen (funciones puras, sin DOM ni `localStorage`)
- [X] T008 [US1] Implementar en `js/vistas/cotizacion.js` el control de estado del editor: un
  selector con las cuatro opciones guardables (Borrador, Enviada, Aceptada, Rechazada), sin
  restricciones de transición, que asigna `cotizacion.estado` y persiste con `guardarCotizacion`
  (FR-009, FR-010)
- [X] T009 [US1] Mostrar en el listado de `js/vistas/cotizacion.js` el `estadoVisible` de cada
  cotización como texto simple (el distintivo visual con color llega en la Historia 3) (FR-012)
- [X] T010 [US1] Implementar en `js/vistas/cotizacion.js` el soporte de filtro: `alEntrar(opciones)`
  lee `opciones.filtroEstado`, aplica `filtrarPorEstado` al pintar el listado, muestra qué filtro
  está activo con una opción para "Ver todas", y lo descarta al crear/abrir una cotización o al
  salir de la vista — el filtro nunca se guarda (FR-013, [data-model.md](./data-model.md) sección
  "Filtro del listado")
- [X] T011 [US1] Verificar que `pintarListado` en `js/vistas/cotizacion.js` sigue ordenando de la
  cotización más reciente a la más antigua, con y sin filtro activo (FR-014; ya implementado en
  la spec 001 — solo confirmar, sin tocar el código si ya cumple)
- [X] T012 [US1] Implementar en `js/vistas/inicio.js` los accesos directos a Cotizaciones,
  Clientes, Catálogo y Perfil, cada uno alcanzable con una sola acción (FR-002)
- [X] T013 [US1] Implementar en `js/vistas/inicio.js` el resumen de actividad: leer las
  cotizaciones guardadas, calcular `contarPorEstado`, pintar las cinco cifras y el total, y
  mostrar el mensaje que invita a crear la primera cotización cuando no hay ninguna (FR-003,
  FR-004)
- [X] T014 [US1] Hacer tocable cada cifra del resumen en `js/vistas/inicio.js`: al tocar una,
  llamar `mostrarVista('cotizacion', { filtroEstado: estado })` (FR-005)
- [X] T015 [P] [US1] Ajustar `css/estilos.css` para la vista de Inicio (accesos y resumen,
  mobile-first) y para el indicador de filtro activo en el listado de Cotizaciones

**Checkpoint**: la Historia 1 está completa — abrir la raíz lleva a Inicio, el resumen coincide
con el listado, tocar una cifra filtra el listado y el orden es siempre de más reciente a más
antigua. **Esto ya es demostrable como MVP.**

---

## Phase 4: User Story 2 - Moverse entre secciones sin usar el botón atrás (Priority: P1)

**Goal**: una navegación común, visible en las cinco pantallas, que señale la sección activa y
nunca pierda datos ya guardados.

**Independent Test**: entrar en cada una de las cinco pantallas y comprobar que desde todas se
alcanza cualquier otra usando solo el menú visible, sin el botón atrás del navegador, y que los
datos escritos en una cotización sobreviven a navegar y volver. Ver escenario 6 de
[quickstart.md](./quickstart.md).

### Implementation for User Story 2

- [X] T016 [US2] Verificar que las cinco vistas están accesibles desde el menú común de
  `index.html`/`js/app.js` en todo momento, con la sección activa señalada mediante
  `aria-current` (ya construido en la Fase 2 + spec 001; sin cambios de código si la
  verificación pasa) (FR-006, FR-007)
- [X] T017 [US2] Verificar en `js/vistas/cotizacion.js` que escribir datos en una cotización y
  navegar a otra sección y volver conserva la información (el guardado ya es automático en cada
  cambio, spec 001; sin cambios de código si la verificación pasa) (FR-008)
- [X] T018 [P] [US2] Ajustar `css/estilos.css` para que el menú de 5 botones (antes probado solo
  con 4) siga sin desplazamiento horizontal en una pantalla de 360 px de ancho

**Checkpoint**: las Historias 1 y 2 funcionan juntas — moverse entre las cinco pantallas sin
botón atrás, sin perder datos.

---

## Phase 5: User Story 3 - Ver una aplicación con imagen profesional y sobria (Priority: P2)

**Goal**: tipografía, paleta, espaciado y jerarquía consistentes en toda la app, con el Total a
pagar destacado y los cinco estados distinguibles sin depender solo del color.

**Independent Test**: recorrer las cinco pantallas y comprobar que comparten tipografía, colores
y espaciado; abrir una cotización y comprobar que el Total a pagar se distingue del resto del
desglose; revisar una lista con cotizaciones en varios estados e identificarlos por su
distintivo, incluso en blanco y negro. Ver escenarios 7-8 de [quickstart.md](./quickstart.md).

### Implementation for User Story 3

- [X] T019 [US3] Aplicar en `css/estilos.css` la escala tipográfica y de espaciado de T001 a
  títulos, formularios, tablas y botones de las cinco vistas, reemplazando los valores sueltos
  que quedaban de la spec 001 (FR-015, FR-017, FR-018)
- [X] T019a [P] [US3] Verificar que ninguna vista define un color, tamaño de fuente o espaciado
  fuera de las variables de `:root` (T001); ajustar cualquier valor suelto que quede, incluida
  la paleta (FR-016, SC-011)
- [X] T020 [US3] Reforzar en `css/estilos.css` el énfasis visual de `.totales__fila--total`
  (Total a pagar) por encima de Base Gravable, IVA y retención (FR-019)
- [X] T021 [US3] Implementar en `css/estilos.css` las clases de distintivo de estado
  (`.estado--borrador`, `.estado--enviada`, `.estado--aceptada`, `.estado--rechazada`,
  `.estado--vencida`) con contraste mínimo 4,5:1, y aplicarlas en `js/vistas/cotizacion.js`
  (listado y editor) en lugar del texto simple de T009 (FR-020, FR-021)
- [X] T021a [US3] Verificar que todo el texto de las cinco pantallas (títulos, formularios,
  tablas — no solo los distintivos de estado) alcanza un contraste mínimo de 4,5:1 frente a su
  fondo (FR-021, SC-012)
- [X] T022 [P] [US3] Revisar los textos de las cinco vistas y confirmar español de Colombia y
  montos en COP sin decimales (FR-023; ya cumplido desde la spec 001 — verificación)

**Checkpoint**: la app entera comparte identidad visual y los distintivos de estado son
accesibles (texto + color, contraste suficiente).

---

## Phase 6: User Story 4 - Entregar al cliente un PDF con la misma imagen profesional (Priority: P2)

**Goal**: el PDF descargado combina con la identidad visual de la app, sin cambiar su contenido
informativo y sin mostrar el estado de la cotización.

**Independent Test**: descargar el PDF de una cotización existente y comprobar que su
tipografía y colores combinan con los de la app, que el Total a pagar se identifica de un
vistazo, que cambiar el estado de la cotización no lo hace aparecer en el documento, y que el
contenido (importes, fechas, número) es idéntico al de antes del rediseño. Ver escenario 10 de
[quickstart.md](./quickstart.md).

### Implementation for User Story 4

- [X] T023 [US4] Ajustar en `js/pdf.js` los parámetros de color y tipografía (`setTextColor`,
  `setFont`, estilos de `autoTable`) para usar los mismos valores de la paleta definida en T001,
  sin tocar el contenido informativo (FR-024, FR-025)
- [X] T024 [US4] Reforzar en `js/pdf.js` el énfasis visual del Total a pagar sobre el resto del
  desglose, con el mismo criterio que en pantalla (FR-019)
- [X] T025 [US4] Confirmar en `js/pdf.js` que el estado de la cotización NO se dibuja en el
  documento (`js/pdf.js` no importa `js/estado.js`) y que el resto del contenido informativo es
  idéntico al de la spec 001 (FR-025)
- [X] T026 [P] [US4] Verificar que el PDF rediseñado sigue siendo legible impreso en blanco y
  negro (FR-026)

**Checkpoint**: las cuatro historias funcionan de forma independiente y en conjunto.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T027 [P] Ejecutar el recorrido completo de [quickstart.md](./quickstart.md) (11 escenarios)
  en un navegador de escritorio y en un celular real, dejando constancia del resultado de cada
  uno
- [X] T028 Ejecutar `npm test` y confirmar que las pruebas de `calculos`/`numeracion` (spec 001)
  y `estado` (spec 002) siguen en verde
- [X] T029 [P] Actualizar `README.md` para mencionar la página de Inicio y la navegación común

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias — primero.
- **Foundational (Phase 2)**: depende de Setup. **Bloquea todas las historias.**
- **User Story 1 (Phase 3)**: depende de Foundational. No depende de ninguna otra historia.
- **User Story 2 (Phase 4)**: depende de Foundational. Verifica infraestructura que Foundational
  ya construyó; no depende de que US1 esté terminada, pero se prueba mejor con contenido real
  (US1) ya presente.
- **User Story 3 (Phase 5)**: depende de Foundational. Toca `css/estilos.css` (creado/extendido
  en Setup) y `js/vistas/cotizacion.js` (creado en US1 spec 001, extendido en US1 de esta spec)
  — si se trabaja en paralelo con US1, coordinar esos archivos.
- **User Story 4 (Phase 6)**: depende de Foundational (para los tokens de color de T001). No
  depende de US1/US2/US3, aunque reutiliza los mismos valores de paleta.
- **Polish (Phase 7)**: después de las historias que se quieran publicar.

### Story Independence

Cada historia se puede **probar por separado**: US1 entrega valor por sí sola (Inicio + resumen
+ filtro); US2 confirma la navegación compartida; US3 y US4 aplican la misma mejora de imagen a
dos superficies distintas (app y PDF) sin depender la una de la otra.

### Within Each User Story

- Las pruebas de US1 (T005-T006) se escriben **antes** de implementar `js/estado.js` y deben
  fallar primero.
- `js/estado.js` (T007) antes que cualquier vista que lo use (T008-T014).
- El control de estado del editor (T008) antes que el listado lo muestre (T009) y lo filtre
  (T010).
- Dentro de US3, los tokens de T001 (Setup) deben existir antes de aplicarlos (T019-T021).

### Parallel Opportunities

- Foundational: T002 y T003 en paralelo (archivos distintos); T004 depende de que T003 exista.
- US1: T005 y T006 en paralelo (mismo archivo de pruebas, pero casos independientes); T015 en
  paralelo con el resto de la implementación de US1 (archivo CSS distinto).
- US2: T018 en paralelo con T016-T017 (verificaciones, sin cambios de código).
- US3: T019a en paralelo con T020-T021 (verificación independiente de la paleta); T022 en
  paralelo con T019-T021a.
- US4: T026 en paralelo con T023-T025.
- Tras Foundational, US1, US2, US3 y US4 pueden repartirse entre personas distintas, coordinando
  `css/estilos.css` y `js/vistas/cotizacion.js` (tocados por más de una historia).

---

## Parallel Example: User Story 1

```bash
# Primero, las pruebas de estado.js juntas:
Task: "Pruebas de estadoVisible (casos de referencia) en tests/estado.test.js"
Task: "Pruebas de contarPorEstado y filtrarPorEstado en tests/estado.test.js"

# El ajuste de CSS de Inicio puede ir en paralelo con el resto de la implementación:
Task: "Ajustar css/estilos.css para la vista de Inicio y el indicador de filtro"
```

---

## Implementation Strategy

### MVP First (solo User Story 1)

1. Completar Phase 1: Setup
2. Completar Phase 2: Foundational (bloquea todo lo demás)
3. Completar Phase 3: User Story 1
4. **PARAR Y VALIDAR**: recorrer los escenarios 1-5 de quickstart.md
5. Ya es una mejora útil y demostrable: Inicio con resumen tocable y filtro

### Incremental Delivery

1. Setup + Foundational → base lista (Inicio vacío, navegación de 5 botones)
2. US1 → validar → Inicio funcional (MVP de esta spec)
3. US2 → validar → navegación confirmada entre las 5 pantallas
4. US3 → validar → identidad visual consistente en toda la app
5. US4 → validar → PDF con la misma imagen profesional
6. Phase 7 → recorrido completo de quickstart.md y verificación final

---

## Notes

- `[P]` = archivos distintos (o casos independientes en el mismo archivo de pruebas), sin
  dependencias pendientes.
- Las pruebas automáticas cubren solo `js/estado.js`; el resto se valida a mano con
  quickstart.md, igual que en la spec 001.
- No hay dependencias nuevas ni cambios de esquema de datos más allá del campo aditivo `estado`
  (spec, sección Clarifications).
- Nada fuera de la spec (constitución, principio III): cambio automático de estado, historial de
  cambios, envío del PDF por correo/WhatsApp y modo oscuro quedan fuera, tal como dice la spec.
