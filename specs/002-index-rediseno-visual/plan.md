# Implementation Plan: Página de Inicio y Rediseño Visual de PresupuestosPro

**Branch**: `002-index-rediseno-visual` | **Date**: 2026-08-20 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-index-rediseno-visual/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Sobre la aplicación ya implementada en la spec 001 (PresupuestosPro v0), se añade una quinta
vista de Inicio como punto de entrada con navegación común a las cuatro secciones existentes, y
se rediseña la identidad visual de toda la app y del PDF para que se vea profesional y sobria,
con estados de cotización (Borrador, Enviada, Aceptada, Rechazada, Vencida) visualmente
distinguibles. Tras la ronda de clarificación posterior al primer plan, el resumen de actividad
de Inicio es **tocable**: cada cifra por estado enlaza al listado de Cotizaciones ya filtrado por
ese estado, y el listado (con o sin filtro) siempre ordena de la más reciente a la más antigua.

**Decisión técnica más importante de este plan**: esto se construye como una **extensión del
mismo patrón ya usado en la spec 001** (una sola página estática, sin backend, sin build step,
funciones puras testeadas con `node --test`), no como una reescritura. En la práctica:

- **Inicio es una quinta vista**, igual que Cotizaciones/Clientes/Catálogo/Perfil: un contenedor
  más en `index.html`, mostrado/ocultado por `js/app.js`, ahora como vista por defecto.
- **El único dato nuevo es un campo aditivo** (`estado` en Cotización, resuelto en la
  clarificación de la spec): no se crea ninguna clave ni entidad nueva en `localStorage`; las
  cotizaciones ya guardadas sin ese campo se tratan como Borrador (FR-009), sin migración.
- **El filtro por estado es un parámetro de navegación efímero, no un dato guardado**: al tocar
  una cifra del resumen (FR-005), Inicio le pide a `js/app.js` que muestre Cotizaciones pasándole
  qué estado filtrar; el listado lo aplica al entrar y lo olvida al salir. No hay URL con rutas ni
  estado global nuevo que mantener.
- **La identidad visual se centraliza en variables CSS** (`:root` en `css/estilos.css`), que la
  spec 001 ya empezó a usar (colores, radios); aquí se completa con una escala tipográfica y de
  espaciado, y con los cinco distintivos de estado — un solo lugar para cambiar un color y que se
  refleje en toda la app (FR-015 a FR-017, SC-011), sin introducir un framework de CSS.
- **El PDF se sigue generando con jsPDF + AutoTable** (spec 001, sin librería nueva), solo se
  ajustan sus llamadas de color/tipografía para que combinen con la paleta de la app; el
  contenido informativo no cambia y **no incluye el estado** (FR-025, decidido en la
  clarificación).
- **Costo de esta simplicidad**: no hay notificaciones ni cambio automático de estado (por
  correo, WhatsApp o un enlace del cliente); el independiente cambia el estado siempre a mano,
  únicamente desde el editor de la cotización (FR-010), consistente con que esta versión no tiene
  backend ni envíos.

## Technical Context

**Language/Version**: JavaScript (ES2022+, módulos nativos del navegador), HTML5, CSS3 — sin
cambios respecto a la spec 001; no se introduce ningún lenguaje ni runtime de servidor.

**Primary Dependencies**: Las mismas de la spec 001 — jsPDF + jsPDF-AutoTable vía CDN, únicamente
para el PDF. No se añade ningún framework de interfaz, librería de CSS, librería de ruteo ni
bundler: el rediseño visual se resuelve con CSS nativo (variables en `:root`) y la navegación con
filtro se resuelve pasando un parámetro simple entre funciones ya existentes de `js/app.js`.

**Storage**: `localStorage`, exactamente las mismas cuatro claves `presupuestospro:*` de la
spec 001. Se añade un campo aditivo `estado` a los objetos de Cotización ya guardados bajo
`presupuestospro:cotizaciones`. No se crea ninguna clave nueva ni se cambia la forma de ninguna
otra entidad. Las cotizaciones guardadas antes de este cambio, sin `estado`, se leen como
Borrador por defecto (FR-009) — sin ejecutar ninguna migración de datos. El filtro por estado del
listado **no se guarda**: es un parámetro de navegación en memoria, se pierde al recargar la
página (comportamiento aceptable: recargar ya recarga toda la app, spec 001).

**Testing**: `node --test`, igual que la spec 001. Se añade `tests/estado.test.js` para la lógica
pura con reglas de negocio no triviales: qué estado se muestra para una cotización dada su estado
guardado y su fecha de validez (FR-011, el caso Vencida), el conteo del resumen de actividad por
estado (FR-003, FR-012), y el filtrado/orden de una lista de cotizaciones por estado visible
(FR-013, FR-014). El resto — navegación, identidad visual, PDF — se verifica a mano con
quickstart.md, igual que en la spec 001 (constitución, principio IV: "Verificable por una persona
no técnica").

**Target Platform**: el mismo navegador web moderno, de escritorio y con prioridad móvil, de la
spec 001. Sin cambios de plataforma ni de requisitos de publicación.

**Project Type**: Aplicación web estática de una sola página (frontend puro, sin backend) — sin
cambios de tipo de proyecto. Se añade una quinta vista (Inicio) al mismo patrón de "una vista
visible a la vez" que ya usa `js/app.js` para las cuatro vistas existentes, extendido con un
parámetro opcional de navegación (el filtro de estado).

**Performance Goals**: sin cambios respecto a la spec 001 (interacciones locales, sin red,
percibidas como instantáneas). El resumen de actividad y el filtrado del listado recorren en
memoria el arreglo de cotizaciones ya cargado desde `localStorage`; a la escala de esta app (un
independiente, cientos de cotizaciones como mucho) esto es instantáneo sin necesidad de índices,
caché ni paginación.

**Constraints**: mobile-first en las cinco vistas (FR-022, SC-007); paleta de colores, escala
tipográfica y escala de espaciado definidas como variables CSS en un único archivo, para que un
cambio se propague a toda la app sin tocar cada pantalla (FR-015 a FR-017, SC-011); contraste
mínimo 4,5:1 en todo texto (FR-021, SC-012); los cinco distintivos de estado deben diferenciarse
sin depender solo del color, también por su texto (FR-020, SC-006); el listado, filtrado o no,
MUST mostrarse siempre ordenado de la cotización más reciente a la más antigua (FR-014).

**Scale/Scope**: la misma de la spec 001 (un independiente por instalación/navegador, cotizaciones
acumuladas a lo largo de los años). Esta funcionalidad no cambia la escala del producto.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Evaluación |
|---|---|
| I. Simplicidad ante todo | **PASA**. No se añade ninguna dependencia nueva (se reutiliza jsPDF), ningún framework de interfaz, de CSS ni de ruteo. El filtro por estado se resuelve con un parámetro de navegación en memoria, no con un store global ni con URLs. El único dato nuevo es un campo aditivo (`estado`, FR-009 a FR-014) con un valor por defecto que evita cualquier migración. |
| II. Idioma y mercado es-CO / COP | **PASA**. La vista de Inicio, los distintivos de estado y el PDF rediseñado están en español de Colombia; los montos del resumen de actividad se muestran en COP sin decimales, reutilizando `formatearMoneda` de la spec 001. |
| III. Cero alcance fantasma | **PASA**. El plan cubre exactamente lo escrito en la spec 002, incluidas las 5 clarificaciones posteriores (PDF sin estado, transiciones libres, cambio solo desde el editor, resumen tocable, orden por defecto). Explícitamente fuera de alcance (y no construido): cambio automático de estado, historial de cambios de estado, envío del PDF por correo/WhatsApp, modo oscuro, filtros combinados o guardados. |
| IV. Verificable por una persona no técnica | **PASA**. Todos los criterios de aceptación de la spec se verifican navegando la app (abrir la raíz, tocar una cifra del resumen, ver el listado filtrado, cambiar el estado de una cotización desde su editor, descargar el PDF). Solo se automatiza la lógica pura de `js/estado.js`, que no es observable a simple vista con la precisión que exigen SC-004 y SC-005. |
| V. Datos del usuario con respeto | **PASA**. No se pide ningún dato nuevo al independiente más allá de elegir el estado de una cotización que ya existe; no hay claves, tokens ni servicios externos involucrados. |

No hay violaciones que justificar → no se completa la tabla de Complexity Tracking.

## Project Structure

### Documentation (this feature)

```text
specs/002-index-rediseno-visual/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

Esta funcionalidad **extiende** el árbol de archivos ya creado por la spec 001 (ver
`specs/001-cotizaciones-pdf-colombia/plan.md`); no se crea ninguna carpeta de infraestructura
nueva.

```text
index.html                  # + <section id="vista-inicio"> y el quinto botón "Inicio" en el menú

css/
└── estilos.css              # Se reorganiza: tokens de diseño en :root (tipografía, paleta,
                             # espaciado), estilos de los cinco distintivos de estado, énfasis
                             # reforzado del Total a pagar

js/
├── app.js                   # + "inicio" en el mapa de vistas; nueva vista por defecto al cargar;
                              # mostrarVista(nombre, opciones) acepta un parámetro opcional
                              # (el filtro de estado) que reenvía al alEntrar() de la vista destino
├── estado.js                 # NUEVO — funciones puras: estadoGuardado, estadoVisible,
                              # contarPorEstado, filtrarPorEstado (sin DOM, testeables con
                              # node --test)
├── almacenamiento.js          # Sin cambios de contrato: guardarCotizacion ya persiste
                              # cualquier campo del objeto, incluido el nuevo `estado`
├── calculos.js                # Sin cambios (el estado no participa en ningún cálculo de dinero)
├── numeracion.js               # Sin cambios
├── pdf.js                     # Se rediseña visualmente (tipografía, color, jerarquía) sobre la
                              # misma llamada a jsPDF + AutoTable; el contenido no cambia y no
                              # incluye el estado (FR-025)
└── vistas/
    ├── inicio.js               # NUEVA — accesos a las 4 secciones + resumen de actividad tocable
                                 # (cada cifra navega a Cotizaciones con el filtro de estado)
    ├── cotizacion.js            # + control de estado manual en el editor (usando js/estado.js),
                                 # distintivo visual en listado y editor, listado siempre ordenado
                                 # de más reciente a más antigua, y soporte para abrir filtrado por
                                 # el estado recibido desde Inicio
    ├── perfil.js                 # Sin cambios de lógica; solo hereda los estilos nuevos
    ├── catalogoServicios.js       # Sin cambios de lógica; solo hereda los estilos nuevos
    └── catalogoClientes.js        # Sin cambios de lógica; solo hereda los estilos nuevos

tests/
├── calculos.test.js           # Existente (spec 001), sin cambios
├── numeracion.test.js          # Existente (spec 001), sin cambios
└── estado.test.js              # NUEVO — estadoVisible, contarPorEstado y filtrarPorEstado
                                # (FR-003, FR-011, FR-012, FR-013, FR-014)
```

**Structure Decision**: se extiende la misma aplicación web estática de una sola página de la
spec 001 (`index.html` + `css/` + `js/`, sin backend ni build step). Se añaden dos módulos: una
vista más (`js/vistas/inicio.js`), siguiendo el mismo patrón de las vistas existentes, y un
módulo de funciones puras más (`js/estado.js`), siguiendo el mismo patrón ya usado por
`calculos.js` y `numeracion.js` (lógica sin DOM, testeada con `node --test`, usada por las vistas
que sí tocan el DOM). El filtro por estado no añade infraestructura de ruteo: viaja como un
argumento simple en la misma llamada de navegación que ya existía en `js/app.js`.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No aplica: el Constitution Check pasa antes del diseño, sin desviaciones que justificar.
