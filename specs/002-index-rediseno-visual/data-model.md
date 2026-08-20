# Data Model: Página de Inicio y Rediseño Visual de PresupuestosPro

Esta funcionalidad **no crea entidades nuevas** ni claves nuevas de `localStorage`. Extiende de
forma aditiva la entidad **Cotización** ya definida en
[specs/001-cotizaciones-pdf-colombia/data-model.md](../001-cotizaciones-pdf-colombia/data-model.md)
con un único campo nuevo. El resto de entidades (Perfil del Independiente, Servicio, Cliente,
Línea de Cotización) no cambian en absoluto.

## Cotización — campo añadido

Clave: `presupuestospro:cotizaciones` (sin cambios de clave ni de forma general del objeto).

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| estado | `"Borrador" \| "Enviada" \| "Aceptada" \| "Rechazada"` | No (aditivo) | Elegido manualmente por el independiente, sin restricción de transición, siempre desde el editor de la cotización (FR-010). Si el campo no existe —cotizaciones creadas antes de este rediseño—, se trata como `"Borrador"` (FR-009). Nunca contiene `"Vencida"`: ese estado no se guarda (ver abajo). |

Todos los demás campos de Cotización (`id`, `numero`, `fechaEmision`, `fechaValidez`, `cliente`,
`lineas`, `retencionActivada`, `tarifaRetencion`, `baseGravable`, `iva`, `retencion`, `total`) se
mantienen exactamente como los definió la spec 001, sin cambios de tipo, de reglas ni de
significado (FR-028).

## Estado visible (concepto derivado, no almacenado)

"Estado visible" es el estado que se muestra en pantalla —nunca en el PDF, ver FR-025— para una
cotización dada; no es un campo guardado, es el resultado de una regla aplicada sobre `estado` y
`fechaValidez` en el momento de mostrarla:

```text
estadoVisible(cotizacion, fechaActual):
  guardado = cotizacion.estado ?? "Borrador"          # FR-009
  si guardado es "Aceptada" o "Rechazada":
    devolver guardado                                  # resultados finales, nunca se sobrescriben
  si fechaActual > cotizacion.fechaValidez:
    devolver "Vencida"                                  # FR-011, solo si guardado era Borrador/Enviada
  si no:
    devolver guardado
```

Esta regla vive en un único lugar (`js/estado.js`, ver
[contracts/estado.md](./contracts/estado.md)) y la usan tanto el listado de Cotizaciones como el
resumen de actividad de Inicio, para que sus cifras coincidan siempre entre sí (FR-012, SC-004).

## Resumen de actividad (vista derivada, no almacenada)

El resumen de la página de Inicio no es una entidad guardada: se calcula recorriendo
`leerCotizaciones()` (spec 001) y agrupando por `estadoVisible` de cada una.

```text
contarPorEstado(cotizaciones, fechaActual) → {
  Borrador: número,
  Enviada: número,
  Aceptada: número,
  Rechazada: número,
  Vencida: número,
  total: número
}
```

Cada una de las cinco cifras del resultado es, en la interfaz, un enlace que navega al listado de
Cotizaciones filtrado por ese estado (FR-005): ver "Filtro del listado" abajo.

## Filtro del listado (estado de interfaz efímero, no almacenado)

El filtro por estado del listado de Cotizaciones **no es un dato del negocio**: es un parámetro
de navegación que vive solo mientras el independiente está viendo esa pantalla, igual de efímero
que "qué vista está abierta ahora". No se guarda en `localStorage` ni en ningún campo de
Cotización.

```text
filtrarPorEstado(cotizaciones, estado, fechaActual) →
  cotizaciones.filter(c => estadoVisible(c, fechaActual) === estado)
```

- Se activa al llegar desde un enlace del resumen de actividad de Inicio (FR-005, FR-013).
- Se pierde al navegar a cualquier otra vista o al crear/abrir una cotización — no persiste entre
  visitas ni se combina con otros filtros (fuera de alcance).
- Un estado con cero cotizaciones produce un listado filtrado vacío, con el mismo mensaje de
  "sin cotizaciones" que ya usa la sección, nunca un error (Edge Case de la spec).

## Orden del listado (regla de presentación, no almacenada)

Con o sin filtro de estado activo, el listado de Cotizaciones se ordena siempre de la más
reciente a la más antigua por `numero` (FR-014) — el mismo criterio de orden descendente que ya
implementa `js/vistas/cotizacion.js` desde la spec 001; esta spec solo lo formaliza como
requisito explícito.

## Relaciones

```text
Cotización (0..N)
  ├─ estado (nuevo, opcional, guardado)         → uno de Borrador/Enviada/Aceptada/Rechazada
  └─ estadoVisible (derivado, no guardado)        → estado guardado, o "Vencida" si aplica (FR-011)

Resumen de actividad (derivado, no guardado)
  └─ contarPorEstado(todas las Cotizaciones)      → alimenta la página de Inicio (FR-003, FR-012)
       └─ cada cifra es un enlace                  → filtrarPorEstado() en el listado (FR-005, FR-013)

Listado de Cotizaciones (vista)
  ├─ sin filtro → todas las cotizaciones, ordenadas de más reciente a más antigua (FR-014)
  └─ con filtro (efímero, no guardado) → filtrarPorEstado(), mismo orden (FR-013, FR-014)
```

No hay claves foráneas nuevas ni relaciones nuevas entre entidades: el resumen, el estado visible
y el filtro son puramente de lectura y de navegación sobre datos que ya existían o que se añaden
de forma aditiva.
