# Contrato: Módulo de estado (`js/estado.js`)

Es el único punto donde se decide qué estado se muestra para una cotización, cómo se cuentan y
cómo se filtran las cotizaciones por estado. Lo usan tanto el listado de Cotizaciones como la
página de Inicio, para que sus cifras coincidan siempre (FR-012, SC-004). Igual que
`js/calculos.js` y `js/numeracion.js` de la spec 001, todas las funciones son **puras**: reciben
datos, devuelven un resultado, no tocan el DOM ni `localStorage`.

## `ESTADOS`

Arreglo/constante con los cinco estados posibles en el orden en que deben mostrarse:
`["Borrador", "Enviada", "Aceptada", "Rechazada", "Vencida"]`. Ninguna otra parte del código
declara esta lista por su cuenta: vistas, resumen y estilos leen de aquí (o, en CSS, usan una
clase por estado que coincide con este nombre).

## `estadoGuardado(cotizacion) → "Borrador" | "Enviada" | "Aceptada" | "Rechazada"`

- Devuelve `cotizacion.estado` si existe.
- Si no existe (cotización creada antes de este rediseño), devuelve `"Borrador"` (FR-009).
- Nunca devuelve `"Vencida"`: ese valor no se guarda, solo se calcula en `estadoVisible`.

## `estadoVisible(cotizacion, fechaActual) → uno de los cinco estados`

Reglas, en este orden (FR-011):

1. Si `estadoGuardado(cotizacion)` es `"Aceptada"` o `"Rechazada"` → se devuelve tal cual. Son
   resultados finales: una cotización vencida que ya fue aceptada o rechazada no vuelve a
   mostrarse como Vencida.
2. Si `fechaActual` es posterior a `cotizacion.fechaValidez` → se devuelve `"Vencida"`.
3. En cualquier otro caso → se devuelve `estadoGuardado(cotizacion)` (Borrador o Enviada).

### Casos de referencia obligatorios

| estado guardado | fechaValidez vs. hoy | estadoVisible esperado |
|---|---|---|
| (sin campo) | futura | Borrador |
| Borrador | pasada | **Vencida** |
| Enviada | pasada | **Vencida** |
| Aceptada | pasada | Aceptada |
| Rechazada | pasada | Rechazada |
| Enviada | futura | Enviada |

## `contarPorEstado(cotizaciones, fechaActual) → { Borrador, Enviada, Aceptada, Rechazada, Vencida, total }`

- Aplica `estadoVisible` a cada cotización y cuenta cuántas caen en cada uno de los cinco estados.
- `total` es siempre la suma de las cinco cifras, y siempre igual a `cotizaciones.length`.
- Con un arreglo vacío, devuelve las cinco cifras en 0 y `total: 0` (FR-004: la vista de Inicio
  interpreta ese caso como "invitar a crear la primera cotización", no como un error).

## `filtrarPorEstado(cotizaciones, estado, fechaActual) → arreglo de Cotización`

- Devuelve solo las cotizaciones cuyo `estadoVisible(cotizacion, fechaActual)` sea igual a
  `estado` (FR-013).
- Con un `estado` sin ninguna cotización, devuelve un arreglo vacío — nunca un error; la vista de
  Cotizaciones interpreta un arreglo vacío igual que "no hay cotizaciones", mostrando el mismo
  mensaje que ya usa la sección (Edge Case de la spec).
- No ordena el resultado: el orden (más reciente a más antigua, FR-014) lo aplica quien pinta el
  listado, igual con o sin filtro — es la misma lógica de orden que ya existía en
  `js/vistas/cotizacion.js` desde la spec 001, sin cambios.
- El filtro es un parámetro de navegación, no un dato guardado (ver
  [../data-model.md](../data-model.md), sección "Filtro del listado"): esta función no lee ni
  escribe ningún estado de interfaz, solo recibe el `estado` a filtrar como argumento.

## Cambiar el estado guardado (acción manual)

No es responsabilidad de este módulo escribir en `localStorage` — eso lo sigue haciendo
`js/almacenamiento.js` (`guardarCotizacion`, sin cambios de contrato, spec 001). La vista de
Cotización simplemente asigna `cotizacion.estado = "Enviada"` (o el estado elegido) y llama a
`guardarCotizacion`, igual que ya hace con cualquier otro campo, siempre desde el editor de la
cotización (FR-010). Este módulo no valida el valor asignado por la interfaz: la interfaz solo
ofrece los cuatro estados guardables como opciones, por lo que un valor fuera de esa lista no
puede llegar aquí en uso normal.
