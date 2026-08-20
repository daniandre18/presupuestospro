# Contrato: Módulo de cálculos (`js/calculos.js`)

Este es el único punto del producto donde un error se traduce en dinero mal cobrado, por eso se
especifica su comportamiento con precisión y es el único módulo con pruebas automatizadas.

Todas las funciones son **puras**: reciben datos, devuelven un resultado, no leen ni escriben en
pantalla ni en `localStorage`. Esto es lo que permite probarlas sin abrir un navegador.

## `calcularImporteLinea(linea) → número entero (COP)`

- Entrada: `{ cantidad, precioUnitario }`, ambos > 0. `cantidad` admite hasta 2 decimales
  (FR-005); `precioUnitario` es un entero en pesos.
- Salida: `cantidad × precioUnitario`, redondeado al peso entero. Este redondeo es la razón por la
  que la cantidad puede ser decimal sin arrastrar centavos al resto del cálculo: la base gravable
  suma importes ya redondeados.

## `calcularTotales(cotizacion) → { baseGravable, iva, retencion, total }`

Entrada: una cotización con `lineas`, `cliente.tipoPersoneria`, `retencionActivada`,
`tarifaRetencion`.

Reglas, en este orden:

1. `baseGravable` = suma de los importes de todas las líneas. Si no hay líneas, es 0.
2. `iva` = 19 % de `baseGravable`, redondeado al peso entero (FR-006b, FR-014). El 19 % se aplica
   siempre, sin interruptor de régimen.
3. `retencion`:
   - Si `cliente.tipoPersoneria` es `"Persona Natural"` → **0**, aunque `retencionActivada` sea
     `true` (FR-007: el tipo de cliente manda sobre el interruptor).
   - Si es `"Persona Jurídica"` y `retencionActivada` es `false` → 0.
   - Si es `"Persona Jurídica"` y `retencionActivada` es `true` → `tarifaRetencion` % de
     `baseGravable`, redondeado al peso entero. `tarifaRetencion` válida cumple
     `0 < tarifa ≤ 100` (FR-006); la interfaz impide activar la retención con un valor fuera de
     ese rango, y si aun así llegara uno inválido, `calcularTotales` devuelve `retencion` = 0 en
     lugar de producir un total negativo.
4. `total` = `baseGravable + iva − retencion`, redondeado al peso entero.

**Redondeo**: matemático estándar (0,5 hacia arriba) al peso entero, aplicado por separado a cada
uno de los tres importes calculados (FR-015 y Assumptions de la spec).

### Casos de referencia obligatorios (SC-002)

Base de referencia: líneas de $1.500.000 y $500.000, cantidad 1 cada una → `baseGravable` =
$2.000.000, `iva` = $380.000.

| Cliente | Retención | Tarifa | retencion | total esperado |
|---|---|---|---|---|
| Persona Jurídica | activada | 10 % | $200.000 | **$2.180.000** |
| Persona Jurídica | activada | 11 % | $220.000 | **$2.160.000** |
| Persona Jurídica | desactivada | — | $0 | **$2.380.000** |
| Persona Natural | activada (por error) | 10 % | $0 | **$2.380.000** |

## Contrato: Módulo de numeración (`js/numeracion.js`)

### `siguienteNumero(cotizacionesExistentes, fechaActual) → texto "AAAA-NNN"`

- Filtra las cotizaciones cuyo `numero` empieza por el año de `fechaActual`.
- Devuelve ese año seguido del mayor `NNN` encontrado + 1, con tres dígitos y ceros a la
  izquierda.
- Si no hay ninguna cotización de ese año, devuelve `AAAA-001` (FR-008: el contador se reinicia
  cada año calendario).
- El número resultante no es editable por el independiente en ninguna parte de la interfaz.

## Contrato: Formato de presentación

- Montos: `Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })`
  → siempre sin decimales (FR-015).
- Fechas: formato es-CO, tanto en pantalla como en el PDF.
