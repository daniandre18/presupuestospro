# Implementation Plan: Exportar Todas las Cotizaciones en un .zip

**Branch**: `003-exportar-cotizaciones-zip` | **Date**: 2026-08-20 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/003-exportar-cotizaciones-zip/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Un botón "Exportar todo (.zip)" en la sección Cotizaciones descarga, en un solo archivo
comprimido, un PDF por cada cotización existente (idéntico al que ya genera la app
individualmente) más un único archivo de datos con todo lo necesario para restaurar la
aplicación en el futuro (cotizaciones, catálogo de servicios, catálogo de clientes y perfil).

**Decisión técnica más importante de este plan**: se construye, de nuevo, como una extensión del
mismo patrón de la spec 001 (página estática, sin backend, sin build step) — el único cambio real
es añadir **una dependencia más por CDN** (JSZip, para comprimir en el propio navegador) y
**reutilizar exactamente** la lógica de dibujo del PDF ya existente en `js/pdf.js`, en vez de
duplicarla:

- **Nada se sube a ningún servidor**: la exportación arma el .zip enteramente en memoria, en el
  dispositivo del independiente, con los datos que ya tiene guardados, y lo entrega como una
  descarga — el mismo modelo que ya usa la app para el PDF individual (spec 001, research.md #1).
- **Los PDF del .zip son el mismo código, no una copia**: `js/pdf.js` se reorganiza para separar
  "construir el documento" de "guardarlo como descarga"; el export reutiliza la construcción, así
  que un PDF dentro del .zip y el que se descarga a mano para esa cotización **no pueden
  divergir** (FR-003, SC-002) porque salen de la misma función.
- **El archivo de datos no inventa un esquema nuevo**: es un volcado JSON de las cuatro claves que
  `js/almacenamiento.js` ya expone (perfil, servicios, clientes, cotizaciones); nada que traducir
  ni mantener en paralelo.
- **Con 50+ cotizaciones, generar cada PDF es una tarea de CPU que puede tardar**: el bucle de
  generación cede el control al navegador entre cotización y cotización, para que el aviso "se
  está trabajando" (FR-013) se pinte de verdad en vez de quedar congelado detrás de un cálculo
  síncrono largo.
- **Costo de esta simplicidad**: no hay progreso porcentual exacto ni cancelar a medio camino —
  solo un aviso de que el proceso está en curso, suficiente para lo que pide la spec (FR-013) sin
  construir una cola de tareas cancelable que nadie pidió.

## Technical Context

**Language/Version**: JavaScript (ES2022+, módulos nativos del navegador), HTML5, CSS3 — sin
cambios respecto a las specs 001 y 002; no se introduce ningún lenguaje ni runtime de servidor.

**Primary Dependencies**: Las mismas de la spec 001 (jsPDF + jsPDF-AutoTable vía CDN) más **una
dependencia nueva**: JSZip vía CDN, para construir el archivo .zip en el propio navegador. No se
añade ningún framework de interfaz ni bundler.

**Storage**: `localStorage`, exactamente las mismas cuatro claves `presupuestospro:*` de la spec
001. Esta funcionalidad **solo lee**: no crea, modifica ni elimina ninguna clave ni ningún dato
existente (FR-010).

**Testing**: `node --test`, igual que las specs anteriores. Se añade `tests/exportar.test.js`
para la única lógica pura con reglas no triviales de esta funcionalidad: sanitizar un nombre de
cliente para usarlo como nombre de archivo dentro del .zip (FR-005, FR-006), incluyendo el caso
crítico de la barra "/" (que una librería de zip interpretaría como una subcarpeta si no se
reemplaza). El resto —generar el .zip en sí, el archivo de datos, el indicador de progreso— se
verifica a mano con quickstart.md, igual que en las specs 001 y 002 (constitución, principio IV).

**Target Platform**: el mismo navegador web moderno, de escritorio y con prioridad móvil, de las
specs anteriores. Sin cambios de plataforma.

**Project Type**: Aplicación web estática de una sola página (frontend puro, sin backend) — sin
cambios de tipo de proyecto. Se añade un módulo nuevo (`js/exportar.js`) y un botón en la vista de
Cotizaciones ya existente.

**Performance Goals**: generar y comprimir 200 PDF ocurre enteramente en el dispositivo del
independiente; no hay una cifra de tiempo exigida por la spec (solo que se vea que está
trabajando, FR-013/SC-005), así que no se define un umbral de milisegundos por PDF — el
requisito real es que la interfaz nunca parezca congelada, sin importar cuánto tarde el total.

**Constraints**: el nombre del .zip y de cada PDF interno MUST seguir los patrones exactos de
FR-007 y FR-004; los caracteres no válidos en un nombre de archivo (incluida la barra "/") MUST
sanitizarse antes de nombrar un PDF dentro del .zip (FR-005); la exportación MUST ser de solo
lectura (FR-010); MUST funcionar igual con 1 o con 200+ cotizaciones (FR-011).

**Scale/Scope**: la misma de las specs anteriores (un independiente por instalación/navegador).
Esta funcionalidad añade una operación bajo demanda, no cambia la escala de datos del producto.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Evaluación |
|---|---|
| I. Simplicidad ante todo | **PASA**. Se añade una única dependencia nueva (JSZip), justificada porque escribir compresión .zip a mano sería más complejo, no menos; ninguna otra pieza nueva de infraestructura (sin backend, sin build step, sin cola de tareas). |
| II. Idioma y mercado es-CO / COP | **PASA**. El botón, los avisos y los nombres de archivo están en español de Colombia; los PDF dentro del .zip siguen mostrando los importes en COP sin decimales, sin cambios respecto a la spec 001. |
| III. Cero alcance fantasma | **PASA**. El plan cubre exactamente lo pedido: exportar PDF + archivo de datos en un .zip, bajo demanda. Explícitamente fuera de alcance (y no construido): importar/restaurar, exportar a Excel/CSV, copias automáticas o programadas, envío por correo o a la nube. |
| IV. Verificable por una persona no técnica | **PASA**. Todo se comprueba pulsando el botón, descomprimiendo el archivo y abriendo los PDF; solo se automatiza la sanitización de nombres de archivo, que no es observable a simple vista con la precisión que exige FR-005. |
| V. Datos del usuario con respeto | **PASA**. No se pide ningún dato nuevo al independiente; la exportación solo empaqueta lo que ya existe, y es estrictamente de solo lectura (FR-010). |

No hay violaciones que justificar → no se completa la tabla de Complexity Tracking.

## Project Structure

### Documentation (this feature)

```text
specs/003-exportar-cotizaciones-zip/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

Esta funcionalidad **extiende** el árbol de archivos ya creado por las specs 001 y 002 (ver sus
respectivos `plan.md`); no se crea ninguna carpeta de infraestructura nueva.

```text
index.html                  # + botón "Exportar todo (.zip)" e indicador de progreso, en la
                             # sección de listado de Cotizaciones

js/
├── pdf.js                   # Se reorganiza: la construcción del documento (dibujar encabezado,
                             # cliente, líneas, totales) queda en una función reutilizable que
                             # tanto la descarga individual como el export usan por igual; el
                             # contenido no cambia
├── exportar.js               # NUEVO — `nombreArchivoSeguro` (función pura) y la orquestación de
                             # construir el .zip en memoria (JSZip + los PDF de cada cotización +
                             # el archivo de datos) y disparar su descarga
├── almacenamiento.js          # Sin cambios de contrato: exportar.js solo llama a las funciones
                             # de lectura ya existentes (leerPerfil, leerServicios, leerClientes,
                             # leerCotizaciones)
└── vistas/
    └── cotizacion.js          # + botón de exportar y el indicador de "exportando…" en el
                                 # listado, usando js/exportar.js

tests/
├── calculos.test.js           # Existente (spec 001), sin cambios
├── numeracion.test.js          # Existente (spec 001), sin cambios
├── estado.test.js              # Existente (spec 002), sin cambios
└── exportar.test.js            # NUEVO — `nombreArchivoSeguro` (FR-005, FR-006)
```

**Structure Decision**: se extiende la misma aplicación web estática de las specs 001 y 002
(`index.html` + `css/` + `js/`, sin backend ni build step). Se añade un módulo (`js/exportar.js`)
con una función pura testeable (`nombreArchivoSeguro`) y una función de orquestación que depende
del navegador (JSZip, descarga de archivos) — el mismo patrón ya usado por `js/pdf.js`, donde la
lógica pura vive separada de lo que solo se puede probar a mano.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No aplica: el Constitution Check pasa antes del diseño, sin desviaciones que justificar.
