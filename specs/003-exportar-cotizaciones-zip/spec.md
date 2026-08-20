# Feature Specification: Exportar Todas las Cotizaciones en un .zip

**Feature Branch**: `003-exportar-cotizaciones-zip`

**Created**: 2026-08-20

**Status**: Draft

**Input**: User description: "Exportar todas las cotizaciones del independiente en un único archivo .zip de respaldo. Objetivo: que el independiente pueda llevarse TODAS sus cotizaciones de una sola vez, en un único archivo comprimido .zip, como copia de seguridad y para archivarlas donde quiera. Hoy sus datos viven solo en su navegador (localStorage, constitution): si formatea el computador, cambia de navegador o borra el historial, los pierde todos. Este botón es su seguro de vida. Usuario: el mismo independiente de siempre — freelancer colombiano, no técnico. Sabe descargar un archivo y descomprimir un .zip con doble clic. Alcance: un botón "Exportar todo (.zip)" visible en la sección Cotizaciones. Al pulsarlo se descarga UN único .zip que contiene: un PDF por cada cotización existente, exactamente el mismo PDF que ya genera la app para esa cotización; y un único archivo de datos con toda la información (cotizaciones, catálogo de servicios, catálogo de clientes y perfil del independiente, logo incluido), pensado para poder restaurar la aplicación en el futuro. Funciona con los datos que haya: 1 cotización o 200. Reglas de negocio: nombre del zip "presupuestospro-copia-AAAA-MM-DD.zip" con la fecha del día de la exportación; nombre de cada PDF dentro del zip: número + cliente, ejemplo "2026-001 - Estudio García.pdf"; la exportación NO modifica nada; los PDF del zip deben cuadrar exactamente con los que genera la app uno a uno. Criterios de éxito: con 3 cotizaciones creadas, pulso el botón y descargo un único .zip; al descomprimirlo veo 3 PDF con nombre "número - cliente" y un archivo de datos; abro cualquiera de los PDF y es idéntico al que descargo desde la app para esa misma cotización; con 0 cotizaciones, el botón avisa de que no hay nada que exportar. Casos límite: sin cotizaciones, aviso claro sin descarga; cliente con caracteres conflictivos en el nombre, el nombre de archivo se limpia; muchas cotizaciones (50+), puede tardar, tiene que verse que está trabajando. Fuera de alcance: importar la copia (otra spec); exportar a Excel/CSV contable; copias automáticas o programadas; enviar el zip por correo o subirlo a la nube."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Descargar todas las cotizaciones en PDF de una sola vez (Priority: P1)

Como independiente, quiero descargar en un solo archivo comprimido el PDF de cada una de mis
cotizaciones, para tener una copia de todos los documentos que les he enviado a mis clientes sin
tener que abrir y descargar cada cotización una por una.

**Why this priority**: Es el "seguro de vida" descrito en el objetivo: hoy los datos viven solo en
el navegador del independiente y un cambio de equipo o un navegador borrado los hace
desaparecer. Poder llevarse todos los PDF ya emitidos de un solo golpe es el valor central de
esta funcionalidad; el resto (archivo de datos para restaurar, robustez con volúmenes grandes) es
una mejora sobre este flujo base.

**Independent Test**: Se puede probar creando tres cotizaciones, pulsando "Exportar todo (.zip)",
descomprimiendo el archivo descargado y comprobando que contiene tres PDF, cada uno con el mismo
contenido que se obtiene descargando esa cotización individualmente desde su editor.

**Acceptance Scenarios**:

1. **Given** tres cotizaciones creadas, **When** el independiente pulsa "Exportar todo (.zip)"
   desde la sección Cotizaciones, **Then** se descarga un único archivo .zip.
2. **Given** el archivo .zip descargado, **When** el independiente lo descomprime, **Then**
   encuentra exactamente tres archivos PDF, uno por cada cotización.
3. **Given** un PDF dentro del zip, **When** el independiente lo compara con el PDF que descarga
   individualmente para esa misma cotización desde su editor, **Then** ambos muestran los mismos
   datos, las mismas líneas y los mismos importes en pesos colombianos.
4. **Given** el archivo .zip descomprimido, **When** el independiente revisa el nombre de cada
   PDF, **Then** cada uno sigue el patrón "número - cliente" (por ejemplo, "2026-001 - Estudio
   García.pdf").
5. **Given** que el independiente no ha creado ninguna cotización, **When** pulsa "Exportar todo
   (.zip)", **Then** el sistema le avisa que no hay nada que exportar y no se descarga ningún
   archivo.

---

### User Story 2 - Guardar también los datos para poder restaurarlos más adelante (Priority: P2)

Como independiente, quiero que la copia de seguridad incluya, además de los PDF, toda la
información de mis cotizaciones, mi catálogo y mi perfil, para poder recuperar la aplicación tal
como estaba si algún día cambio de computador o de navegador.

**Why this priority**: Los PDF (Historia 1) sirven para consultar y compartir lo ya emitido, pero
no bastan para reconstruir la aplicación (no traen, por ejemplo, el catálogo de servicios ni el
perfil configurado). Esta historia completa el propósito de "seguro de vida" del objetivo, sobre
la base ya construida en la Historia 1.

**Independent Test**: Se puede probar configurando el perfil (con logo), dando de alta servicios y
clientes en el catálogo, exportando, y comprobando que el .zip descargado incluye —además de los
PDF— un archivo de datos con toda esa información.

**Acceptance Scenarios**:

1. **Given** un perfil configurado (incluido su logo), un catálogo de servicios, un catálogo de
   clientes y varias cotizaciones, **When** el independiente exporta, **Then** el .zip descargado
   incluye un único archivo de datos con toda esa información.
2. **Given** que el independiente aún no ha configurado su perfil ni sus catálogos, **When**
   exporta sus cotizaciones, **Then** el archivo de datos se genera igual, sin error, reflejando
   que el perfil y los catálogos están vacíos.
3. **Given** el archivo de datos de una exportación, **When** se compara con los datos que la
   aplicación tiene guardados en ese momento, **Then** coinciden exactamente: mismas cotizaciones,
   mismo catálogo de servicios, mismo catálogo de clientes y mismo perfil.

---

### User Story 3 - Exportar sin sorpresas, con muchas cotizaciones o nombres difíciles (Priority: P3)

Como independiente, quiero que exportar funcione igual de bien tenga pocas o cientos de
cotizaciones, y que un nombre de cliente con símbolos raros no rompa el archivo descargado, para
poder confiar en el botón de copia de seguridad sin tener que revisarlo con cuidado cada vez.

**Why this priority**: Es una mejora de robustez sobre el mismo flujo de exportar (Historias 1 y
2): sin ella, la funcionalidad ya entrega su valor central en la mayoría de los casos, pero podría
fallar o confundir al independiente en situaciones menos comunes (muchos datos acumulados,
nombres de cliente con caracteres especiales).

**Independent Test**: Se puede probar creando una cotización para un cliente con un carácter
conflictivo en el nombre (por ejemplo, una barra "/") y exportando; también creando 50 o más
cotizaciones y exportando, verificando que aparece una indicación de que el proceso está en curso.

**Acceptance Scenarios**:

1. **Given** una cotización de un cliente llamado "Diseño/Web S.A.S." (con una barra en el
   nombre), **When** el independiente exporta, **Then** el .zip se descarga sin errores y el PDF
   de esa cotización tiene un nombre de archivo válido que sigue identificando el número y el
   cliente.
2. **Given** 50 o más cotizaciones creadas, **When** el independiente pulsa "Exportar todo
   (.zip)", **Then** ve una indicación visible de que la exportación está en curso mientras se
   genera el archivo, en vez de una pantalla que parece congelada.
3. **Given** una exportación en curso, **When** el independiente espera a que termine, **Then**
   el .zip se descarga completo, con un PDF por cada una de las cotizaciones existentes.

---

### Edge Cases

- **Sin ninguna cotización**: el sistema avisa en pantalla que no hay nada que exportar; no se
  descarga ningún archivo .zip (ver US1, escenario 5).
- **Cotización sin ninguna línea** (un borrador nunca completado): no se genera su PDF dentro del
  .zip, igual que ya ocurre al intentar descargarla de forma individual (spec 001, FR-011); esa
  cotización sigue apareciendo en el archivo de datos, con sus datos tal como estén guardados, sin
  que eso se cuente como un error ni reduzca la cuenta de PDF esperada del resto.
- **Nombre de cliente con caracteres conflictivos para un nombre de archivo** (por ejemplo "/",
  "\", ":", "*", "?"): se reemplazan por un carácter seguro al nombrar el PDF dentro del zip, sin
  alterar el dato original guardado en la cotización.
- **Cotización sin cliente identificado** (nombre vacío): el PDF correspondiente usa un texto de
  respaldo en el nombre de archivo, nunca un nombre vacío o inválido.
- **Perfil sin configurar o catálogos vacíos**: la exportación se completa igual, con el archivo
  de datos reflejando esa ausencia, sin errores ni campos rotos.
- **Volumen grande de cotizaciones (50 o más)**: el proceso puede tardar unos segundos; el
  independiente ve una indicación de que se está trabajando, para no pensar que la aplicación no
  respondió y volver a pulsar el botón innecesariamente.
- **La exportación no cambia nada**: en cualquiera de los casos anteriores, tras exportar, el
  perfil, los catálogos y las cotizaciones existentes quedan exactamente igual que antes.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema MUST ofrecer un botón "Exportar todo (.zip)" visible en la sección
  Cotizaciones.
- **FR-002**: Al pulsar ese botón, el sistema MUST generar y descargar un único archivo .zip que
  contenga un documento PDF por cada cotización existente que tenga al menos una línea. Una
  cotización sin ninguna línea (un borrador nunca completado) MUST excluirse de los PDF del .zip,
  igual que ya ocurre al intentar descargarla de forma individual (spec 001, FR-011); esa
  cotización MUST seguir incluida en el archivo de datos (FR-008), con sus datos tal como estén
  guardados.
- **FR-003**: Cada PDF dentro del .zip MUST mostrar exactamente los mismos datos, líneas e
  importes en pesos colombianos que el PDF que el independiente obtendría descargando esa misma
  cotización individualmente desde su editor.
- **FR-004**: El nombre de archivo de cada PDF dentro del .zip MUST seguir el patrón "{número de
  la cotización} - {nombre o razón social del cliente}.pdf" (por ejemplo, "2026-001 - Estudio
  García.pdf").
- **FR-005**: Cuando el nombre o razón social del cliente de una cotización contenga caracteres
  no válidos en un nombre de archivo, el sistema MUST reemplazarlos por un carácter seguro al
  nombrar su PDF dentro del .zip, de modo que el archivo resultante sea válido y el .zip no se
  corrompa, sin modificar el dato original guardado en la cotización.
- **FR-006**: Cuando una cotización no tenga un nombre o razón social de cliente identificado, el
  sistema MUST usar un texto de respaldo en el nombre de archivo de su PDF, nunca un nombre vacío
  o inválido.
- **FR-007**: El archivo .zip descargado MUST llamarse "presupuestospro-copia-{AAAA-MM-DD}.zip",
  usando la fecha del día en que se genera la exportación (por ejemplo,
  "presupuestospro-copia-2026-03-15.zip" si se exporta el 15 de marzo de 2026).
- **FR-008**: El .zip MUST incluir, además de los PDF, un único archivo de datos con toda la
  información necesaria para restaurar la aplicación en el futuro: todas las cotizaciones, el
  catálogo de servicios, el catálogo de clientes y el perfil del independiente (incluido su logo,
  si lo tiene configurado).
- **FR-009**: El archivo de datos MUST reflejar exactamente los datos guardados en el momento de
  exportar, incluso si el perfil no está configurado o los catálogos están vacíos; en ese caso, el
  archivo de datos MUST generarse igual, sin errores, mostrando esas partes vacías.
- **FR-010**: La exportación MUST ser una operación de solo lectura: no MUST modificar, eliminar
  ni agregar ningún dato existente del perfil, los catálogos o las cotizaciones.
- **FR-011**: El sistema MUST permitir exportar sin importar cuántas cotizaciones existan, desde
  una sola hasta al menos 200.
- **FR-012**: Cuando no exista ninguna cotización, el sistema MUST mostrar un aviso indicando que
  no hay nada que exportar, y MUST NOT descargar ningún archivo .zip.
- **FR-013**: Mientras se genera una exportación con un volumen grande de cotizaciones, el
  sistema MUST mostrar una indicación visible de que el proceso está en curso, para que el
  independiente no piense que la aplicación dejó de responder.

### Key Entities *(include if feature involves data)*

Esta funcionalidad **no introduce entidades de datos nuevas**: lee y empaqueta las entidades ya
existentes (Perfil del Independiente, Servicio, Cliente, Cotización) definidas en la spec 001.

- **Archivo de exportación (.zip)**: artefacto generado bajo demanda, no almacenado por la
  aplicación; contiene un PDF por cotización más un único archivo de datos con una copia completa
  del perfil, los catálogos y las cotizaciones existentes en el momento de exportar.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Con cualquier número de cotizaciones entre 1 y 200, el independiente obtiene un
  único archivo .zip que contiene exactamente un PDF por cada cotización que tenga al menos una
  línea, en el 100 % de los casos; las cotizaciones sin ninguna línea, si existen, quedan
  igualmente reflejadas en el archivo de datos.
- **SC-002**: Cada PDF dentro del .zip coincide exactamente, en datos e importes, con el PDF que
  se obtiene descargando esa misma cotización de forma individual, en el 100 % de los casos
  comprobados.
- **SC-003**: Con cero cotizaciones, el 100 % de los intentos de exportar muestran un aviso claro
  y no producen ningún archivo descargado.
- **SC-004**: Una cotización de un cliente con caracteres conflictivos en su nombre no impide la
  descarga del .zip ni corrompe su contenido, en el 100 % de los casos probados.
- **SC-005**: Con 50 o más cotizaciones, el independiente ve una indicación de que la exportación
  está en curso en menos de 1 segundo desde que pulsa el botón.
- **SC-006**: El archivo de datos dentro del .zip contiene el 100 % de las cotizaciones, los
  servicios, los clientes y el perfil existentes al momento de exportar.
- **SC-007**: Tras completar una exportación, el perfil, los catálogos y las cotizaciones quedan
  exactamente iguales a como estaban antes, en el 100 % de los casos.

## Assumptions

- El archivo de datos se genera en un formato estructurado estándar, pensado para que una futura
  funcionalidad de "importar" pueda leerlo; el formato exacto de ese archivo es una decisión de
  diseño técnico, fuera del alcance de esta especificación.
- "Idéntico" en los criterios de éxito se refiere al contenido visible del PDF (datos, líneas,
  importes y diseño), no necesariamente a una copia binaria exacta: un PDF puede incluir metadatos
  internos (como la fecha exacta de generación) que varían entre una descarga y otra sin que eso
  afecte la información que el independiente ve o le importa.
- Exportar no exige tener el perfil ni los catálogos configurados: si no existen, el archivo de
  datos los refleja vacíos, igual que el resto de la aplicación ya funciona sin ellos (spec 001).
- Exportar los PDF y exportar el archivo de datos son el mismo botón y el mismo .zip: no existe
  una opción para exportar solo una parte por separado.
- Los caracteres considerados conflictivos para un nombre de archivo son los que los sistemas de
  archivos y las herramientas de compresión no aceptan de forma segura (por ejemplo "/", "\",
  ":", "*", "?", entre otros); se reemplazan por un carácter seguro (por ejemplo un guion) solo en
  el nombre del archivo, nunca en el dato guardado.
- El proceso de exportar ocurre enteramente en el dispositivo del independiente, con los datos ya
  guardados: no requiere conexión a ningún servicio externo más allá de lo que la app ya usa hoy
  para generar un PDF individual.

## Fuera de Alcance

- Importar una copia de seguridad para restaurar los datos: se especificará como una funcionalidad
  aparte, en otra spec.
- Exportar a formatos de hoja de cálculo (Excel, CSV) con fines contables.
- Copias de seguridad automáticas o programadas: exportar siempre es una acción manual, iniciada
  por el independiente con su botón.
- Enviar el archivo exportado por correo electrónico o subirlo a un servicio en la nube.
