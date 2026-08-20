# Research: Exportar Todas las Cotizaciones en un .zip

La spec 003 reutiliza casi toda la base decidida en
[specs/001-cotizaciones-pdf-colombia/research.md](../001-cotizaciones-pdf-colombia/research.md)
(HTML/CSS/JS nativo, `localStorage`, `node --test`, sin backend). Las decisiones nuevas de este
documento son las que introduce específicamente el exportar-todo-en-un-.zip.

## 1. Librería de compresión .zip

- **Decisión**: JSZip, cargada por CDN igual que jsPDF (spec 001, research.md #3), para construir
  el archivo .zip enteramente en el navegador del independiente.
- **Rationale (negocio)**: escribir un compresor .zip a mano sería mucho más código, más riesgo de
  bugs (un .zip corrupto es peor que no tener exportación) y ningún beneficio de negocio sobre usar
  una librería ya probada por millones de sitios. Mantiene la promesa de "sin backend": todo ocurre
  en el dispositivo del independiente, sin subir sus datos a ningún sitio.
- **Alternativas consideradas**:
  - *Comprimir en un servidor* — rechazada: reintroduce la necesidad de un backend, exactamente lo
    que la spec 001 descartó por razones de simplicidad y de no tener que operar infraestructura.
  - *Descargar los PDF uno por uno sin comprimir* — rechazada: no cumple el objetivo explícito de
    la spec ("un único archivo comprimido"); además, descargar 50-200 archivos sueltos es
    exactamente la fricción que este botón busca eliminar.

## 2. Reutilizar la construcción del PDF sin duplicarla

- **Decisión**: `js/pdf.js` se reorganiza para separar "construir el documento" (dibujar
  encabezado, cliente, líneas, totales) de "guardarlo como descarga". La descarga individual ya
  existente y el nuevo export llaman a la misma función de construcción; solo cambia qué se hace
  con el documento al final (`doc.save(...)` para una descarga suelta, o convertirlo a un `Blob`
  para meterlo en el .zip).
- **Rationale (negocio)**: FR-003 y SC-002 exigen que el PDF dentro del .zip sea exactamente el
  mismo que el independiente obtiene al descargar esa cotización de forma individual. La única
  forma de **garantizar** eso sin depender de que alguien recuerde mantener dos implementaciones
  sincronizadas es que ambos caminos ejecuten literalmente el mismo código de dibujo.
- **Alternativas consideradas**: duplicar la lógica de dibujo dentro de `js/exportar.js` —
  rechazada explícitamente: viola el principio de simplicidad (mantenimiento duplicado) y es la
  forma más fácil de que, con el tiempo, los PDF del .zip y los individuales terminen
  divergiendo sin que nadie lo note hasta que un cliente se queje.

## 3. Formato del archivo de datos dentro del .zip

- **Decisión**: un único archivo JSON con las cuatro claves que `js/almacenamiento.js` ya expone
  (perfil, catálogo de servicios, catálogo de clientes, cotizaciones), tal como están guardadas.
- **Rationale (negocio)**: es el volcado más simple posible de "todo lo necesario para restaurar"
  (FR-008): no inventa un esquema nuevo que documentar y mantener aparte, y una futura spec de
  "importar" puede leerlo directamente porque es la misma forma que ya usan las specs 001 y 002.
- **Alternativas consideradas**: un formato binario propio o comprimido aparte — rechazado por
  complejidad innecesaria; JSON es legible, no requiere ninguna librería adicional (ya viene en el
  navegador) y es exactamente lo que ya se guarda en `localStorage`.

## 4. Progreso perceptible al exportar muchas cotizaciones

- **Decisión**: el bucle que genera un PDF por cotización cede el control al navegador entre una
  cotización y la siguiente (por ejemplo, esperando un `setTimeout(0)` en cada vuelta), para que
  el aviso "Exportando…" se pinte en pantalla de verdad en vez de quedar bloqueado detrás de un
  cálculo síncrono largo.
- **Rationale (negocio)**: FR-013 y SC-005 piden que el independiente vea que el proceso está en
  curso, no que la aplicación parezca congelada. Generar 200 PDF con `jsPDF` + `AutoTable` es
  trabajo de CPU; sin ceder el control periódicamente, el navegador no tiene oportunidad de
  repintar la pantalla hasta que termina todo el bucle.
- **Alternativas consideradas**: un `Web Worker` para generar los PDF en un hilo aparte —
  rechazado por complejidad: mover `jsPDF`/`JSZip` a un worker es una reescritura no trivial para
  un problema (que la interfaz no se congele) que ceder el control periódicamente ya resuelve de
  forma mucho más simple.

## 5. Sanitizar el nombre de archivo de cada PDF dentro del .zip

- **Decisión**: una función pura, `nombreArchivoSeguro`, reemplaza por un guion los caracteres que
  no son válidos en un nombre de archivo (`/ \ : * ? " < > |`) antes de nombrar cada PDF dentro del
  .zip; si el nombre o razón social del cliente queda vacío, usa un texto de respaldo.
- **Rationale (negocio)**: FR-005 lo exige explícitamente, y la barra "/" es un caso crítico: la
  librería de zip la interpreta como separador de carpetas, así que un cliente llamado
  "Diseño/Web S.A.S." literalmente crearía una subcarpeta dentro del .zip si no se sanitiza antes.
  Es la única lógica de esta funcionalidad con una regla no trivial, por eso es la que se prueba
  con `node --test` (igual criterio que las specs 001 y 002: solo se automatiza lo que un error
  no se nota a simple vista).
- **Alternativas consideradas**: dejar que la librería de zip maneje el nombre tal cual — rechazada
  porque produciría una subcarpeta inesperada o un archivo con un nombre roto, exactamente el
  problema que el Edge Case de la spec pide evitar.

## 6. Nombre del archivo .zip descargado

- **Decisión**: `presupuestospro-copia-{AAAA-MM-DD}.zip`, con la fecha del día en que se genera la
  exportación, calculada en el propio dispositivo del independiente (no hay servidor cuya zona
  horaria pudiera generar una fecha distinta).
- **Rationale (negocio)**: es literalmente el patrón que pide FR-007; calcularla en el dispositivo
  es la opción más simple y la única posible sin backend.
- **Alternativas consideradas**: ninguna — no hay ambigüedad ni alternativa razonable distinta al
  patrón ya especificado.
