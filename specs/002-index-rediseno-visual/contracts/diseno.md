# Contrato: Identidad visual (`css/estilos.css` y `js/pdf.js`)

Define en un único lugar la paleta, la tipografía y el espaciado que debe usar **toda** la app y
el PDF (FR-015 a FR-021), de modo que cambiar un valor aquí se refleje en todas las pantallas
sin tocarlas una por una (FR-016, SC-011).

## Tokens de diseño (`:root` en `css/estilos.css`)

Ningún archivo CSS, ni ninguna vista, define un color, tamaño de fuente o espaciado por su
cuenta: todos leen estas variables (o las clases de estado derivadas de ellas).

| Grupo | Variables | Uso |
|---|---|---|
| Color | `--color-texto`, `--color-apagado`, `--color-fondo`, `--color-fondo-suave`, `--color-borde`, `--color-principal` | Texto, fondos y acento de toda la app |
| Color de estado | `--color-estado-borrador`, `--color-estado-enviada`, `--color-estado-aceptada`, `--color-estado-rechazada`, `--color-estado-vencida` (cada una con su variante `-fondo` y `-texto`) | Distintivo visual de cada uno de los cinco estados (FR-020) |
| Tipografía | una única `font-family`; escala de 3 tamaños (texto normal, subtítulo, título) | Consistencia entre títulos, tablas y formularios (FR-015, FR-018) |
| Espaciado | escala de espaciado en múltiplos de una unidad base (`--espacio-xs`, `--espacio-sm`, `--espacio-md`, `--espacio-lg`) | Márgenes y separaciones iguales entre elementos equivalentes (FR-017) |

## Distintivo de estado (badge)

Cada uno de los cinco estados se muestra como una etiqueta con:

- **Texto**: el nombre del estado (Borrador, Enviada, Aceptada, Rechazada, Vencida) — nunca solo
  un color o un ícono, para que se distinga en blanco y negro o sin percepción de color (FR-020).
- **Color de fondo + color de texto propios**, tomados de las variables de estado de arriba, con
  una relación de contraste mínima de **4,5:1** entre el texto y su fondo (FR-021, SC-012).
- Aparece en el listado de Cotizaciones, en el editor de una cotización y en el resumen de
  actividad de Inicio, siempre con el mismo color y texto para el mismo estado (una sola fuente
  de verdad: los nombres de `js/estado.js` → las clases CSS `.estado--borrador`,
  `.estado--enviada`, etc.).

## Jerarquía visual

- **Títulos de sección** > **subtítulos/etiquetas de bloque** > **texto de tabla/formulario**,
  usando siempre la misma escala tipográfica (FR-018).
- **Total a pagar**: dentro del bloque de totales, se destaca con mayor tamaño y/o peso de fuente
  que Base Gravable, IVA y retención, tanto en la app como en el PDF (FR-019).

## Paridad con el PDF (`js/pdf.js`)

El PDF no puede leer variables CSS (jsPDF dibuja directamente), así que sus llamadas de color y
fuente usan **los mismos valores hexadecimales/RGB** que las variables de `:root`, mantenidos
como constantes en `js/pdf.js` junto a la referencia de qué variable CSS representan (para que un
cambio de paleta se aplique también ahí, aunque sea una segunda edición manual — la única
excepción a "un solo lugar", inevitable porque jsPDF no consume CSS).

- Mismo color de acento (`--color-principal`) para encabezados de tabla y títulos.
- Mismo criterio de énfasis del Total a pagar (mayor tamaño/peso) que en pantalla (FR-019).
- El documento debe seguir siendo legible impreso en blanco y negro (FR-026): ningún dato del
  desglose depende solo del color para entenderse.

## Contenido del PDF (sin cambios)

Este contrato **no modifica** el contenido informativo definido en
[specs/001-cotizaciones-pdf-colombia/contracts/pdf.md](../001-cotizaciones-pdf-colombia/contracts/pdf.md):
mismo encabezado, mismos datos del emisor/cliente, mismo número de cotización, mismas fechas,
misma tabla de líneas y mismo desglose de totales (FR-025). Solo cambian los parámetros visuales
(`setTextColor`, `setFont`, estilos de `autoTable`) descritos arriba.

**El distintivo de estado (badge) de arriba NO se dibuja en el PDF.** Es exclusivo de la
aplicación (FR-020); el estado de la cotización es un dato de uso interno del independiente, no
algo dirigido al cliente que recibe el documento (FR-025, decidido explícitamente en la
clarificación de la spec). `js/pdf.js` no importa ni consulta `js/estado.js`.
