# Data Model: Cotizaciones en PDF para Freelancers Colombianos (PresupuestosPro v0)

Todas las entidades se guardan como JSON en `localStorage` (ver [research.md](./research.md) #2).
No hay base de datos relacional: cada entidad de nivel superior es un arreglo o un objeto único
guardado bajo su propia clave.

## Decisión de diseño clave: copiar datos, no referenciarlos

Cuando se crea una cotización, los datos del cliente y de cada línea de servicio se **copian**
dentro de la cotización en el momento de guardarla, en vez de guardar solo un `id` que apunte al
catálogo. Esto es lo que garantiza, en términos de negocio, que **una cotización ya enviada a un
cliente nunca cambie por sí sola** aunque después el independiente edite o borre ese cliente o ese
servicio del catálogo (comportamiento exigido explícitamente por los Edge Cases y por las
Acceptance Scenarios de las historias de usuario 3 y 4). El catálogo de servicios y el catálogo de
clientes son solo "plantillas" que precargan una cotización nueva; una vez guardada, la cotización
es independiente de ellos.

## Perfil del Independiente

Clave: `presupuestospro:perfil` — objeto único (o `null` si aún no se ha configurado).

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| nombreORazonSocial | texto | Sí | — |
| tipoDocumento | `"NIT" \| "CC" \| "CE"` | Sí | Texto libre, sin validar dígito de verificación (Assumptions) |
| numeroDocumento | texto | Sí | Texto libre |
| telefono | texto | No | — |
| correo | texto | No | — |
| logoBase64 | texto (data URL) | No | Solo PNG o JPG, máx. 2 MB (FR-001); si no cumple, se rechaza con aviso al independiente y no se guarda |

## Servicio (catálogo)

Clave: `presupuestospro:servicios` — arreglo de objetos.

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| id | texto (UUID) | Sí | Generado al crear, estable mientras el servicio exista |
| nombre | texto | Sí | — |
| precioPorDefecto | número entero (COP) | Sí | > 0 (FR-002) |

Editar o eliminar un servicio del catálogo no modifica ninguna línea ya copiada dentro de
cotizaciones existentes (ver decisión de diseño arriba).

## Cliente (catálogo)

Clave: `presupuestospro:clientes` — arreglo de objetos.

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| id | texto (UUID) | Sí | Generado al crear |
| nombreORazonSocial | texto | Sí | — |
| tipoPersoneria | `"Persona Jurídica" \| "Persona Natural"` | Sí | Determina si la retención puede aplicar (FR-006, FR-007) |
| telefono | texto | No | — |
| correo | texto | No | — |

Editar un cliente del catálogo no modifica los datos de cliente ya copiados dentro de
cotizaciones existentes.

## Cotización

Clave: `presupuestospro:cotizaciones` — arreglo de objetos.

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| id | texto (UUID) | Sí | Identificador interno, estable, no visible como "número de cotización" |
| numero | texto `AAAA-NNN` | Sí | Asignado automáticamente al crear; no editable (FR-008) |
| fechaEmision | fecha (ISO) | Sí | Fecha de creación de la cotización |
| fechaValidez | fecha (ISO) | Sí | `fechaEmision` + 30 días calendario (FR-009), calculada al crear |
| cliente | objeto (copia de Cliente) | Sí | Snapshot de nombreORazonSocial, tipoPersoneria, telefono, correo en el momento de crear/editar la cotización |
| lineas | arreglo de Línea de Cotización | Sí (≥ 1 para poder descargar el PDF) | Ver abajo |
| retencionActivada | booleano | Sí | Solo tiene efecto si `cliente.tipoPersoneria === "Persona Jurídica"` (FR-006, FR-007) |
| tarifaRetencion | número (porcentaje) | Solo si `retencionActivada` | Valor libre dentro del rango `0 < tarifa ≤ 100` (FR-006); la interfaz sugiere 10, 11, 4 y 6 como atajos (no restringe a esa lista) |
| baseGravable | número entero (COP), calculado | — | Suma de cantidad × precioUnitario de todas las líneas |
| iva | número entero (COP), calculado | — | 19 % de la base, redondeado (FR-006, FR-014) |
| retencion | número entero (COP), calculado | — | 0 si no aplica; si aplica, tarifaRetencion % de la base, redondeada |
| total | número entero (COP), calculado | — | base + iva − retención, redondeado |

Los campos calculados (`baseGravable`, `iva`, `retencion`, `total`) se recalculan cada vez que
cambian las líneas, el cliente, o la configuración de retención, y también se recalculan de nuevo
justo antes de generar el PDF, para que el documento descargado siempre refleje el estado más
reciente (FR-010).

### Línea de Cotización (embebida dentro de Cotización)

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| descripcion | texto | Sí | Copiada del catálogo de servicios o escrita a mano (FR-005) |
| cantidad | número | Sí | > 0; hasta 2 decimales (p. ej. 1,5 horas); no se permite 0 ni negativo (FR-005) |
| precioUnitario | número entero (COP) | Sí | > 0; no se permite 0 ni negativo (FR-005) |
| importe | número entero (COP), calculado | — | cantidad × precioUnitario |

## Numeración automática (AAAA-NNN)

No existe una entidad ni contador separado para la numeración: el siguiente número se calcula en
el momento de crear una cotización nueva, buscando entre las cotizaciones ya guardadas cuyo
`numero` empiece por el año en curso (`AAAA`), tomando el `NNN` más alto encontrado y sumando uno;
si no hay ninguna de ese año, se empieza en `001`. Esta es una decisión deliberada de simplicidad
(ver [research.md](./research.md)): mantener un contador aparte obligaría a mantenerlo siempre
sincronizado con las cotizaciones reales, lo cual es una fuente de errores (por ejemplo, si se
borrara una cotización) que se evita del todo calculando el número a partir de los datos que ya
existen.

## Relaciones

```text
Perfil del Independiente        (único, 0..1)
Servicio (catálogo)             (0..N) ──copiado hacia──▶ Línea de Cotización (dentro de una Cotización)
Cliente (catálogo)              (0..N) ──copiado hacia──▶ Cotización.cliente
Cotización                      (0..N) ── contiene ──▶ Línea de Cotización (1..N, embebidas)
```

No hay claves foráneas activas entre Cotización y los catálogos: la relación existe solo en el
momento de crear/editar la cotización (para precargar datos), no después.
