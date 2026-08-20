# Contrato: Módulo de almacenamiento (`js/almacenamiento.js`)

Toda lectura y escritura de datos del producto pasa por este módulo — ningún otro archivo toca
`localStorage` directamente. La razón de negocio: si mañana hiciera falta cambiar dónde se guardan
los datos, se cambia en un solo lugar, sin tocar las pantallas.

## Claves usadas

| Clave en `localStorage` | Contenido |
|---|---|
| `presupuestospro:perfil` | Objeto Perfil del Independiente (o ausente si no se ha configurado) |
| `presupuestospro:servicios` | Arreglo de Servicios del catálogo |
| `presupuestospro:clientes` | Arreglo de Clientes del catálogo |
| `presupuestospro:cotizaciones` | Arreglo de Cotizaciones |

Ver la estructura de cada entidad en [data-model.md](../data-model.md).

## Operaciones

| Función | Comportamiento |
|---|---|
| `leerPerfil()` / `guardarPerfil(perfil)` | Perfil único por instalación; guardar sobrescribe el anterior |
| `leerServicios()` / `guardarServicio(s)` / `eliminarServicio(id)` | CRUD del catálogo de servicios (FR-002) |
| `leerClientes()` / `guardarCliente(c)` / `eliminarCliente(id)` | CRUD del catálogo de clientes (FR-003) |
| `leerCotizaciones()` / `guardarCotizacion(c)` | Guardar una cotización nueva la añade; guardar una existente (mismo `id`) la reemplaza, conservando su `numero` (FR-010) |

## Garantías

- **Persistencia entre sesiones** (FR-013): al cerrar y volver a abrir la aplicación en el mismo
  navegador, perfil, catálogos y cotizaciones siguen disponibles.
- **Primera apertura sin datos**: si una clave no existe todavía, la lectura devuelve un valor
  vacío (`null` para el perfil, arreglo vacío para las listas) — nunca un error. El independiente
  puede crear una cotización sin haber configurado perfil ni catálogos.
- **Eliminar del catálogo no toca el historial**: `eliminarServicio` y `eliminarCliente` solo
  modifican el catálogo; las cotizaciones ya guardadas conservan sus datos copiados, sin cambio
  alguno.
- **Límite del logo**: el módulo rechaza guardar un perfil cuyo logo no sea PNG/JPG o supere 2 MB,
  para que el navegador no se quede sin espacio de almacenamiento (FR-001).
- **El guardado nunca falla en silencio** (FR-013): si el navegador rechaza la escritura —caso
  típico: `QuotaExceededError` por espacio agotado—, la operación devuelve un resultado de error
  en lugar de lanzar una excepción sin capturar, y la vista que la llamó muestra un aviso al
  independiente diciéndole que ese cambio **no** quedó guardado. Lo peor que puede pasarle al
  producto es que alguien crea que su cotización está guardada cuando no lo está.
