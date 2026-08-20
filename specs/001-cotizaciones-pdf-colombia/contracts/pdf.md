# Contrato: Documento PDF de la cotización (`js/pdf.js`)

El PDF es lo único que el cliente final del independiente llega a ver, así que es el "contrato"
más visible del producto. Se genera con jsPDF + AutoTable (ver [research.md](../research.md) #3).

## `generarPdf(cotizacion, perfil) → descarga un archivo PDF`

**Precondición**: la cotización debe tener al menos una línea. Si no la tiene, **no se genera el
PDF** y se muestra una alerta en pantalla pidiendo añadir al menos una línea (FR-011). La función
no descarga nada en ese caso.

**Antes de generar**, se recalculan los totales a partir del estado actual de la cotización, para
que un PDF descargado después de editar refleje siempre los cambios, conservando el mismo número
de cotización (FR-010).

## Contenido obligatorio del documento (FR-012)

1. **Encabezado**: el logo del independiente si existe; si no hay logo, su nombre o razón social
   en el encabezado — nunca un espacio en blanco ni un error (FR-016). Si **no hay perfil
   configurado** (`perfil` es `null`, caso normal antes de completar la historia US2), el
   encabezado muestra la palabra "Cotización" y su número (FR-017).
2. **Datos del independiente**: nombre o razón social, tipo y número de documento, y teléfono y
   correo si los completó. Si no hay perfil configurado, este bloque **se omite por completo** y
   el documento continúa con los datos del cliente — sin campos vacíos ni etiquetas huérfanas
   (FR-017).
3. **Datos del cliente**: nombre o razón social y tipo de personería (más teléfono y correo si
   existen), tomados de la copia guardada en la cotización.
4. **Identificación del documento**: número de cotización (`AAAA-NNN`), fecha de emisión y fecha
   de validez (30 días calendario después de la emisión, FR-009).
5. **Tabla de líneas**: descripción, cantidad, precio unitario e importe de cada línea.
6. **Desglose de totales**, en este orden: base gravable, IVA (19 %), retención en la fuente
   —solo si aplica, indicando la tarifa usada— y total a pagar.

## Formato

- Todos los montos en pesos colombianos, sin decimales, con separador de miles (FR-015).
- Todos los textos y fechas en español de Colombia.
- Texto real seleccionable (no una imagen de la pantalla), para que el PDF sea liviano y se vea
  nítido al enviarlo por WhatsApp o correo.
- Nombre del archivo descargado: `Cotizacion-AAAA-NNN.pdf`, para que el cliente identifique el
  documento sin abrirlo.
