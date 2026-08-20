# Contrato: Módulo de exportación (`js/exportar.js`)

Construye, en el navegador del independiente, el archivo .zip con todas sus cotizaciones en PDF
más el archivo de datos, y dispara su descarga. Depende de `js/pdf.js` (para no duplicar la
construcción del documento, ver research.md #2) y de `js/almacenamiento.js` (para leer los datos).

## `nombreArchivoSeguro(texto) → texto`

Función **pura**, sin DOM ni `localStorage` — es la única pieza de esta funcionalidad con una
regla no trivial, por eso es la que se prueba con `node --test` (FR-005, FR-006).

Reglas, en este orden:

1. Si `texto` es `null`/`undefined`/vacío, o solo contiene espacios, devuelve `"Sin cliente"`.
2. Reemplaza cada aparición de los caracteres `/ \ : * ? " < > |` por un guion (`-`).
3. Devuelve el resultado; no recorta longitud ni cambia mayúsculas/acentos.

Ver los casos de referencia obligatorios en
[data-model.md](../data-model.md#nombrearchivoseguro-regla-derivada-no-almacenada).

## `exportarTodo() → descarga un archivo .zip`

**Precondición**: debe existir al menos una cotización guardada. Si no hay ninguna, **no se
genera el .zip** y se muestra un aviso en pantalla pidiendo crear al menos una cotización antes
de exportar (FR-012). La función no descarga nada en ese caso.

**Pasos, en orden**:

1. Leer `leerCotizaciones()`, `leerPerfil()`, `leerServicios()`, `leerClientes()`
   (`js/almacenamiento.js`, sin cambios de contrato) — la exportación nunca escribe, solo lee
   (FR-010).
2. Mostrar de inmediato una indicación de "Exportando…" en pantalla (FR-013), antes de empezar a
   generar el primer PDF.
3. Por cada cotización **que tenga al menos una línea**, en el mismo orden en que aparecen en
   `leerCotizaciones()` (una cotización sin líneas —un borrador nunca completado— se omite de
   este paso, igual que ya ocurre al intentar descargarla de forma individual, spec 001 FR-011;
   sigue incluida en el archivo de datos del paso 4, sin excepción):
   a. Construir su documento con la misma función de `js/pdf.js` que usa la descarga individual
      (research.md #2) — nunca una copia de esa lógica.
   b. Convertir el documento a datos binarios (`Blob`/`ArrayBuffer`) y añadirlo al .zip con el
      nombre `{numero} - {nombreArchivoSeguro(cliente.nombreORazonSocial)}.pdf`.
   c. Ceder el control al navegador antes de seguir con la siguiente cotización (research.md #4),
      para que la indicación de "Exportando…" se pinte de verdad con volúmenes grandes (FR-013).
4. Añadir al .zip un único archivo de datos (JSON) con `{ perfil, servicios, clientes,
   cotizaciones }`, tal como se leyeron en el paso 1 — sin transformar nada (FR-008, FR-009).
5. Generar el archivo .zip final y descargarlo con el nombre
   `presupuestospro-copia-{AAAA-MM-DD}.zip`, usando la fecha del día en curso (FR-007).
6. Ocultar la indicación de "Exportando…".

## Garantías

- **Solo lectura** (FR-010): en ningún punto del proceso se llama a ninguna función de escritura
  de `js/almacenamiento.js`; el perfil, los catálogos y las cotizaciones quedan intactos.
- **Mismos PDF que la descarga individual** (FR-003, SC-002): al reutilizar la construcción de
  `js/pdf.js`, un PDF dentro del .zip y el que se descarga a mano para esa misma cotización
  contienen exactamente los mismos datos e importes.
- **Funciona con cualquier volumen** (FR-011): de 1 a 200+ cotizaciones, sin un límite artificial
  en el código.
- **Nunca un .zip vacío o corrupto** (FR-012, FR-005): sin cotizaciones no se genera nada; un
  nombre de cliente con caracteres conflictivos se sanitiza antes de nombrar el archivo.
- **Un borrador sin líneas no rompe el conteo de PDF** (FR-002): se excluye de los PDF del .zip,
  igual que ya ocurre al descargarlo de forma individual, pero sigue presente en el archivo de
  datos — nunca se pierde información, solo no se le genera un PDF que no podría tener contenido.
