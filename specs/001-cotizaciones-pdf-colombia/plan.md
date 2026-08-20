# Implementation Plan: Cotizaciones en PDF para Freelancers Colombianos (PresupuestosPro v0)

**Branch**: `001-cotizaciones-pdf-colombia` | **Date**: 2026-08-19 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-cotizaciones-pdf-colombia/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Un freelancer colombiano necesita crear cotizaciones con su marca, calcular IVA y retención en
la fuente automáticamente, y descargarlas en PDF, guardando su perfil y catálogos entre sesiones
— sin cuentas, sin nube, un solo usuario por instalación.

**Decisión de negocio más importante de este plan**: como la spec no pide ni cuentas de usuario
ni almacenamiento en la nube (ver "Fuera de Alcance"), esto se construye como una página web que
funciona enteramente en el navegador del independiente, sin servidor propio ni base de datos
detrás. En la práctica esto significa:

- **Publicar la v1 es tan simple como subir un puñado de archivos** a un hosting gratuito de
  páginas estáticas (por ejemplo Netlify o Vercel) — sin contratar ni configurar un servidor,
  sin backend que mantener, sin factura de infraestructura.
- **Menos piezas que se puedan romper**: no hay usuarios, contraseñas ni una base de datos
  compartida que asegurar o respaldar; los datos viven únicamente en el dispositivo del
  independiente, tal como pide la spec.
- **Carga rápida en el celular**: al no depender de un framework pesado ni de llamadas a un
  servidor, la aplicación abre rápido incluso con datos móviles. Una vez abierta, crear una
  cotización y calcular totales no consume red, porque todo ocurre en el propio dispositivo.
- El costo de esta simplicidad: si el independiente cambia de celular o borra los datos del
  navegador, pierde su historial (ya aceptado explícitamente en la spec, sección Assumptions).

## Technical Context

**Language/Version**: JavaScript (ES2022+, módulos nativos del navegador), HTML5, CSS3 — sin
lenguaje de servidor porque no hay servidor.

**Primary Dependencies**: jsPDF + jsPDF-AutoTable (vía CDN) para generar el PDF de la cotización.
Sin framework de interfaz (React/Angular/Vue) ni bundler/build step: HTML/CSS/JS servidos tal
cual. Justificación de negocio: cada dependencia añadida es una pieza más para mantener y
actualizar; esta app no tiene la complejidad de interfaz (rutas, estados globales grandes) que
justifique un framework — son unas pocas pantallas tipo formulario.

**Storage**: `localStorage` del navegador (datos en formato JSON: perfil, catálogo de servicios,
catálogo de clientes, cotizaciones). No hay base de datos ni backend. Es la opción más simple que
cumple el requisito de la spec de conservar los datos entre sesiones en el propio dispositivo
(FR-013), sin la complejidad operativa de una base de datos real.

**Testing**: Pruebas unitarias con el test runner integrado de Node.js (`node --test`, sin
librería adicional) sobre las dos piezas puras donde un error es invisible en pantalla y caro:
el cálculo de dinero (base, IVA, retención, total — SC-002) y la numeración consecutiva
`AAAA-NNN` (SC-004, donde un número repetido o saltado se detecta tarde y mal). El resto de la
funcionalidad se verifica manualmente en el navegador siguiendo los Acceptance Scenarios de la
spec (alineado con el principio de constitución "Verificable por una persona no técnica").

**Target Platform**: Navegador web moderno, de escritorio y — con prioridad — móvil (la mayoría
de freelancers revisan y generan cotizaciones desde el celular). Publicable en cualquier hosting
de archivos estáticos (Netlify, Vercel, GitHub Pages, Cloudflare Pages).

**Project Type**: Aplicación web estática de una sola página (frontend puro, sin backend).

**Performance Goals**: Interacciones (agregar línea, cambiar retención, recalcular total) se
sienten instantáneas porque son cálculos locales sin red, y la app carga rápido al no traer un
framework pesado. Las cifras de referencia internas son <100 ms por interacción y <2 s de carga
en una conexión móvil típica, pero **no son criterios de aceptación**: no hay banco de pruebas
definido para medirlas y la spec no las exige. Lo que sí se verifica es SC-006 (completar el flujo
entero desde el celular sin zoom ni desplazamiento horizontal), comprobable a mano.

**Constraints**: Debe funcionar bien en pantallas pequeñas (mobile-first); el logo (PNG/JPG,
máx. 2 MB) se guarda como imagen embebida (base64) dentro de `localStorage`, dentro del límite
típico de 5-10 MB del navegador para ese dominio.

**Nota sobre el uso sin conexión**: esta versión **requiere conexión para abrir la app**, porque
jsPDF y AutoTable se cargan por CDN (decisión #3 de research.md). Los datos y los cálculos sí son
100 % locales, pero el funcionamiento offline completo no es un requisito de la spec y no se
implementa aquí (no hay service worker ni copia local de la librería): añadirlo sería alcance no
solicitado (constitución, principio III). Queda anotado como propuesta para una versión futura.

**Scale/Scope**: Un único independiente por instalación/navegador; volúmenes de datos pequeños
(1 perfil, decenas de servicios y clientes en catálogo, cotizaciones acumuladas a lo largo de
los años) — muy por debajo de cualquier límite práctico de `localStorage`.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Evaluación |
|---|---|
| I. Simplicidad ante todo | **PASA**. Sin backend, sin base de datos, sin framework ni build step, sin autenticación. Solo se añade una librería (jsPDF) porque generar un PDF desde cero sin ella sería más complejo, no menos. |
| II. Idioma y mercado es-CO / COP | **PASA**. Interfaz, textos y PDF en español de Colombia; montos formateados como COP sin decimales (FR-015); sin infraestructura de multi-idioma ni multi-moneda. |
| III. Cero alcance fantasma | **PASA**. El plan cubre exactamente perfil, catálogo de servicios, catálogo de clientes, cotizaciones y PDF — nada de cuentas, sincronización en la nube, otros impuestos ni envío por WhatsApp/email, todos explícitamente fuera de alcance en la spec. El diseño mobile-first responde a SC-006 de la spec, no a una preferencia del plan; el funcionamiento sin conexión se descartó explícitamente por no estar pedido (ver la nota de *Constraints*). |
| IV. Verificable por una persona no técnica | **PASA**. Todos los escenarios de aceptación se verifican navegando la app (crear cotización, ver el PDF, cerrar y reabrir la app); las únicas pruebas automatizadas son sobre fórmulas de dinero, no sustituyen la verificación manual. |
| V. Datos del usuario con respeto | **PASA**. Solo se piden los campos que la spec exige (FR-001 a FR-003); no hay claves ni tokens en el código porque no existe backend ni API externa que los requiera. |

No hay violaciones que justificar → no se completa la tabla de Complexity Tracking.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
index.html                  # Única página de la app (contenedor de las vistas)
css/
└── estilos.css              # Estilos mobile-first (una sola hoja, sin preprocesador)

js/
├── app.js                   # Arranque y navegación entre vistas
├── almacenamiento.js        # Leer/escribir perfil, catálogos y cotizaciones en localStorage
├── calculos.js               # Funciones puras: base, IVA, retención, total (con redondeo)
├── numeracion.js              # Cálculo del siguiente número AAAA-NNN
├── pdf.js                    # Generación del PDF de una cotización (jsPDF + AutoTable)
└── vistas/
    ├── perfil.js
    ├── catalogoServicios.js
    ├── catalogoClientes.js
    └── cotizacion.js

tests/
├── calculos.test.js          # node --test sobre las fórmulas de dinero (FR-006, FR-007, SC-002)
└── numeracion.test.js        # node --test sobre el consecutivo AAAA-NNN (FR-008, SC-004)

package.json                 # Solo el script `test` (node --test tests/); sin dependencias de
                             # producción — jsPDF entra por CDN
```

**Structure Decision**: Aplicación web estática de una sola página (`index.html` + `css/` + `js/`),
sin backend ni build step: se sirve tal cual desde cualquier hosting de archivos estáticos. Las
vistas (perfil, catálogos, cotización) son módulos JavaScript independientes que leen y escriben
a través de `almacenamiento.js`, para que la lógica de persistencia en `localStorage` viva en un
solo lugar. `calculos.js` y `numeracion.js` son funciones puras sin dependencias del DOM,
justamente para poder probarlas con `node --test` sin necesidad de un navegador.

## Constitution Check (re-evaluación tras el diseño de Fase 1)

Revisado el diseño completo (`research.md`, `data-model.md`, `contracts/`, `quickstart.md`):

- **Simplicidad ante todo**: el diseño final tiene una sola dependencia externa (jsPDF, para
  generar el PDF), cuatro claves de almacenamiento y ningún servicio de servidor. No se introdujo
  ninguna capa, patrón ni herramienta más allá de lo que exige la spec.
- **Cero alcance fantasma**: `data-model.md` no contiene ningún campo ni entidad que no provenga
  de un requisito funcional de la spec.
- **Verificable por una persona no técnica**: `quickstart.md` traduce cada criterio de éxito en
  pasos que se comprueban usando la app, con los resultados esperados en pesos.
- **Datos del usuario con respeto**: solo se piden los campos de FR-001 a FR-003 y no hay claves
  ni tokens en el código, porque no hay ningún servicio externo con el que autenticarse.

**Resultado: PASA sin violaciones.** No se completa la tabla de Complexity Tracking.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No aplica: el Constitution Check pasa antes y después del diseño, sin desviaciones que
justificar.
