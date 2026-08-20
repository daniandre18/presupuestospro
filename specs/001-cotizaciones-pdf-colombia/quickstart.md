# Quickstart: cómo ejecutar y validar PresupuestosPro v0

Guía para levantar la aplicación y comprobar, sin leer código, que hace lo que la spec pide.

## Requisitos previos

- Un navegador moderno (Chrome, Safari, Firefox o Edge), de escritorio o móvil.
- Node.js instalado **solo** si se quieren correr las pruebas automáticas de cálculo (opcional
  para validar la app a mano).

No hay base de datos que instalar, ni servidor que arrancar, ni variables de entorno o claves que
configurar: la aplicación es un conjunto de archivos estáticos.

## Ejecutar la app en local

```bash
# desde la raíz del proyecto
npx serve .
```

Luego abrir la dirección que muestre la consola (normalmente `http://localhost:3000`).

> Se usa un servidor local en vez de abrir `index.html` con doble clic porque el navegador
> restringe los módulos JavaScript y el almacenamiento local cuando la página se abre como
> archivo suelto.

## Correr las pruebas de cálculo (opcional)

```bash
node --test tests/
```

Cubren las fórmulas de base gravable, IVA, retención, total y numeración automática. Los casos de
referencia obligatorios están en [contracts/calculos.md](./contracts/calculos.md).

## Publicar la app en internet

Al no haber backend, publicar es subir los archivos a un hosting estático:

1. Subir el proyecto a un repositorio (GitHub, GitLab).
2. Conectarlo a Netlify, Vercel, Cloudflare Pages o GitHub Pages.
3. Como no hay paso de compilación: dejar el comando de build vacío y el directorio de
   publicación en la raíz del proyecto.

El resultado es una URL con HTTPS que el independiente puede abrir desde su celular y guardar en
la pantalla de inicio.

## Validación end-to-end (verificable sin conocimientos técnicos)

Cada escenario corresponde a criterios de la [spec](./spec.md). Se comprueban navegando la app.

### 1. El flujo central: crear una cotización y descargar el PDF (US1, SC-001, SC-002)

1. Abrir la app **sin configurar nada** (sin perfil ni catálogos).
2. Crear una cotización nueva, registrando un cliente **Persona Jurídica** escrito a mano.
3. Añadir dos líneas a mano: "Diseño de página web" por $1.500.000 y "Sesión de fotos de
   producto" por $500.000, cantidad 1 cada una. De paso, comprobar que la cantidad acepta
   decimales (p. ej. 1,5 × $200.000 → importe $300.000) y que el precio en cero o negativo se
   rechaza con un aviso (FR-005).
4. Activar la retención en la fuente con tarifa **10 %**.
5. **Esperado en pantalla**: base gravable $2.000.000, IVA $380.000, retención $200.000, total
   **$2.180.000**.
6. Cambiar la tarifa a **11 %** → el total pasa a **$2.160.000** al instante, sin recargar la
   página. Desactivar la retención → **$2.380.000**.
7. Descargar el PDF: el archivo se llama `Cotizacion-AAAA-NNN.pdf` y muestra el desglose completo
   y la fecha de validez (30 días después de la emisión).
8. Como todavía no hay perfil configurado, **esperado en el PDF** (FR-017): el documento se
   encabeza con "Cotización" y su número, sin bloque de datos del emisor y **sin espacios en
   blanco, campos vacíos ni mensajes de error**. El resto del documento sale completo.

### 2. El tipo de cliente manda sobre la retención (US1 escenarios 3-4, FR-007)

1. Cambiar el cliente de la cotización a **Persona Natural** dejando la retención activada.
2. **Esperado**: la retención se ignora y el total vuelve a ser base + IVA (**$2.380.000**).

### 2b. La tarifa de retención solo acepta valores con sentido (FR-006)

1. Con un cliente Persona Jurídica, escribir una tarifa de retención de `0`, de `-5` o de `150`.
2. **Esperado**: aparece un aviso en pantalla, la retención no se activa con ese valor y el total
   nunca queda por debajo de la base gravable ni en negativo.

### 3. No se puede descargar un PDF vacío (FR-011)

1. Crear una cotización nueva y, sin añadir ninguna línea, intentar descargar el PDF.
2. **Esperado**: no se descarga ningún archivo y aparece una alerta pidiendo añadir al menos una
   línea.

### 4. Editar después de descargar conserva el número (FR-010, US1 escenario 6)

1. Volver al listado de cotizaciones guardadas y abrir la cotización ya descargada; luego cambiar
   la cantidad de una línea o borrarla.
2. **Esperado**: los totales en pantalla se actualizan al instante; al volver a descargar el PDF,
   el documento refleja el cambio y **mantiene el mismo número de cotización**.

### 5. Numeración automática consecutiva (FR-008, SC-004)

1. Crear tres cotizaciones seguidas en el año en curso.
2. **Esperado**: reciben `AAAA-001`, `AAAA-002` y `AAAA-003`, sin repetirse ni saltarse, y el
   número no se puede editar a mano en ninguna parte.

### 6. La marca del independiente aparece sola (US2, FR-016)

1. Completar el perfil (nombre/razón social, tipo y número de documento, contacto, logo PNG o JPG
   de menos de 2 MB).
2. Crear una cotización nueva y descargar el PDF → **esperado**: los datos y el logo aparecen sin
   volver a escribirlos.
3. Intentar subir un archivo que no sea PNG/JPG o que pese más de 2 MB → **esperado**: se rechaza
   con un aviso.
4. Borrar el logo del perfil y descargar otro PDF → **esperado**: el documento se genera igual,
   con el nombre o razón social en el encabezado, sin espacios en blanco ni errores.

### 7. Los catálogos ahorran trabajo, sin alterar el historial (US3, US4)

1. Dar de alta dos servicios y comprobar que aparecen para añadir a una cotización nueva con su
   precio precargado (editable).
2. Guardar un cliente y comprobar que se puede elegir de una lista en la siguiente cotización.
3. **Editar o eliminar** ese servicio y ese cliente del catálogo → **esperado**: las cotizaciones
   ya creadas conservan intactos los datos con los que se emitieron.

### 8. Los datos sobreviven al cierre de la app (FR-013, SC-003)

1. Cerrar completamente el navegador y volver a abrir la app.
2. **Esperado**: perfil, catálogo de servicios, catálogo de clientes y todas las cotizaciones
   anteriores siguen ahí.
3. **Guardado fallido** (comprobación técnica, opcional): si el navegador rechaza guardar por
   falta de espacio, la app debe mostrar un aviso de que el cambio **no** quedó guardado, en vez
   de continuar como si nada (FR-013). Se puede provocar desde las herramientas de desarrollo
   llenando el almacenamiento local del dominio.

### 9. Funciona bien en el celular (SC-006)

1. Abrir la URL publicada desde un teléfono.
2. **Esperado**: se puede completar el flujo del escenario 1 —crear la cotización con dos líneas,
   activar la retención y descargar el PDF— sin hacer zoom ni desplazamiento horizontal de la
   página, con botones y campos cómodos de tocar, y el PDF se descarga correctamente.
