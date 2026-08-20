# Data Model: Exportar Todas las Cotizaciones en un .zip

Esta funcionalidad **no crea entidades nuevas** ni claves nuevas de `localStorage`. Es de solo
lectura: empaqueta una copia de las entidades ya definidas en
[specs/001-cotizaciones-pdf-colombia/data-model.md](../001-cotizaciones-pdf-colombia/data-model.md)
(Perfil del Independiente, Servicio, Cliente, Cotización) sin modificarlas.

## Archivo de exportación (.zip) — artefacto generado, no almacenado

No es una entidad persistida: se construye en memoria cada vez que el independiente pulsa
"Exportar todo (.zip)" y se descarga de inmediato. Su contenido:

| Contenido | Origen | Regla |
|---|---|---|
| Un PDF por cotización **con al menos una línea** | `js/pdf.js` (misma construcción que la descarga individual) | Nombre de archivo: `{numero} - {nombreArchivoSeguro(cliente)}.pdf` (FR-004, FR-005, FR-006). Una cotización sin líneas no genera PDF (FR-002, igual que FR-011 de la spec 001), pero sí queda en el archivo de datos. |
| Un archivo de datos | `js/almacenamiento.js` (lectura de las 4 claves) | Formato JSON, ver abajo (FR-008, FR-009). Incluye **todas** las cotizaciones, tengan o no líneas. |

Nombre del propio archivo .zip: `presupuestospro-copia-{AAAA-MM-DD}.zip`, con la fecha del día de
la exportación (FR-007).

## Archivo de datos (dentro del .zip)

Objeto JSON con una copia exacta de lo que hay guardado en el momento de exportar — mismas cuatro
claves que `localStorage`, sin transformar ni resumir nada:

```text
{
  "perfil": <Perfil del Independiente, o null si no está configurado>,
  "servicios": <arreglo de Servicio, [] si el catálogo está vacío>,
  "clientes": <arreglo de Cliente, [] si el catálogo está vacío>,
  "cotizaciones": <arreglo de Cotización>
}
```

Cada campo usa exactamente la forma definida en
[specs/001-cotizaciones-pdf-colombia/data-model.md](../001-cotizaciones-pdf-colombia/data-model.md)
(incluido el campo aditivo `estado` de la spec 002, si una cotización lo tiene). No se valida ni
se transforma nada al exportar: es una copia fiel de lo que ya existe (FR-009).

## `nombreArchivoSeguro` (regla derivada, no almacenada)

El nombre de archivo de cada PDF dentro del .zip se deriva del nombre o razón social del cliente,
pero **nunca se guarda** — es puramente de presentación dentro del .zip:

```text
nombreArchivoSeguro(texto):
  si texto está vacío o solo espacios → "Sin cliente"
  reemplazar cada carácter de / \ : * ? " < > | por "-"
  devolver el resultado
```

### Casos de referencia obligatorios

| Entrada | Salida |
|---|---|
| "Estudio García" | "Estudio García" (sin cambios) |
| "Diseño/Web S.A.S." | "Diseño-Web S.A.S." |
| "" (vacío) | "Sin cliente" |
| "  " (solo espacios) | "Sin cliente" |
| "A/B\\C:D*E?F\"G<H>I\|J" | "A-B-C-D-E-F-G-H-I-J" |

## Relaciones

```text
Perfil del Independiente (0..1)  ──┐
Servicio (catálogo, 0..N)          ├─ copiados tal cual ──▶ Archivo de datos (dentro del .zip)
Cliente (catálogo, 0..N)           ┤
Cotización (0..N)                 ──┘
     └─ cada una ──▶ un PDF dentro del .zip, nombrado con nombreArchivoSeguro(cliente.numero)
```

No hay relaciones nuevas entre entidades: el .zip es una copia de lectura de lo que ya existe, en
el momento exacto en que se genera.
