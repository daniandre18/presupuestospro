# Feature Specification: Cotizaciones en PDF para Freelancers Colombianos (PresupuestosPro v0)

**Feature Branch**: `001-cotizaciones-pdf-colombia`

**Created**: 2026-08-19

**Status**: Draft

**Input**: User description: "Especificación: PresupuestosPro v0 (Versión Colombia) — herramienta para que un freelancer colombiano cree cotizaciones profesionales con su marca y las descargue en PDF, con cálculo automático de IVA (19%) y retención en la fuente, numeración automática AAAA-NNN y almacenamiento local del perfil, catálogo de servicios y cotizaciones."

## Clarifications

### Session 2026-08-19

- Q: ¿La tarifa de retención en la fuente debe elegirse de una lista fija de opciones, o el independiente puede escribir cualquier porcentaje? → A: Porcentaje libre (campo numérico), con 10 %, 11 %, 4 % y 6 % como sugerencias/atajos.
- Q: Para la cantidad y el precio unitario de una línea de cotización, ¿qué valores deben permitirse? → A: Solo mayores que cero (>0); el sistema no permite guardar una línea con cantidad o precio en cero o negativo.
- Q: ¿Qué campos concretos componen los "datos de contacto" del perfil del independiente y del cliente (FR-001, FR-003)? → A: Teléfono y correo electrónico, ambos opcionales; sin dirección física ni otros campos.
- Q: ¿Hay alguna restricción sobre el archivo de logo que el independiente sube a su perfil (formato o tamaño máximo)? → A: PNG o JPG, máximo 2 MB.
- Q: El perfil del independiente pide "tipo de documento (NIT o CC)". ¿Se debe permitir también Cédula de Extranjería (CE) u otros tipos, o basta con NIT y CC para esta versión? → A: NIT, CC y CE.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Crear una cotización y descargarla en PDF con los cálculos correctos (Priority: P1)

Como independiente, quiero crear una cotización añadiendo líneas de servicio (del catálogo o
escritas a mano), indicar el tipo de cliente, y descargar un PDF con la base gravable, el IVA, la
retención en la fuente (si aplica) y el total calculados automáticamente, para poder enviarle a mi
cliente un precio correcto y con buena imagen en minutos, en lugar de pelearme con una hoja de
cálculo a última hora.

**Why this priority**: Es el flujo que resuelve el problema real descrito en el objetivo de
negocio y entrega el valor central del producto. Sin esto no hay producto: el perfil y los
catálogos son ayudas para ir más rápido, pero una cotización se puede crear y calcular
correctamente sin ellos.

**Independent Test**: Se puede probar por completo abriendo la aplicación sin perfil ni catálogos
previos, escribiendo a mano los datos de un cliente y dos líneas de servicio, y descargando un PDF
cuyos totales coinciden con el ejemplo de referencia de las reglas de negocio.

**Acceptance Scenarios**:

1. **Given** una cotización con las líneas "Diseño de página web" ($1.500.000) y "Sesión de fotos
   de producto" ($500.000), un cliente Persona Jurídica y retención en la fuente del 10 % activada,
   **When** el independiente descarga el PDF, **Then** el total mostrado es exactamente
   $2.180.000.
2. **Given** una cotización ya creada, **When** el independiente activa o desactiva la retención en
   la fuente, o cambia la tarifa entre 10 % y 11 %, **Then** el total se recalcula automáticamente
   sin recargar la página.
3. **Given** una cotización con un cliente marcado como "Persona Natural", **When** se calcula el
   total, **Then** la retención en la fuente no se aplica y el total refleja solo base + IVA.
4. **Given** un cliente marcado como "Persona Natural" con la retención activada por error,
   **When** el sistema calcula el total, **Then** ignora la retención, priorizando el tipo de
   cliente.
5. **Given** una cotización sin ninguna línea añadida, **When** el independiente intenta descargar
   el PDF, **Then** el sistema no genera el PDF y muestra una alerta pidiendo añadir al menos una
   línea.
6. **Given** una cotización con al menos una línea, **When** el independiente edita la cantidad, el
   precio o borra una línea —antes o después de haber descargado el PDF—, **Then** los totales en
   pantalla se actualizan al instante y el siguiente PDF que descargue refleja el cambio,
   conservando el mismo número de cotización.
7. **Given** que ya existe una cotización con número "2026-001" en el año en curso, **When** el
   independiente crea una segunda cotización, **Then** el sistema le asigna automáticamente el
   número "2026-002", sin permitir editarlo a mano.
8. **Given** una cotización con datos completos, **When** se descarga el PDF, **Then** el
   documento muestra el logo del independiente (si existe) o su nombre/razón social, el número de
   cotización, la fecha de emisión, la validez de 30 días calendario, la tabla de líneas y el
   desglose completo de base, IVA, retención y total.
9. **Given** que el independiente todavía no ha configurado su perfil, **When** descarga el PDF de
   una cotización, **Then** el documento se genera igualmente, encabezado con "Cotización" y su
   número, sin el bloque de datos del emisor y sin espacios en blanco ni errores.

---

### User Story 2 - Configurar el perfil de marca del independiente (Priority: P2)

Como independiente, quiero guardar mi nombre o razón social, tipo y número de documento (NIT o
CC), datos de contacto y logo, para que mis cotizaciones salgan con mi marca sin tener que
repetirlos cada vez.

**Why this priority**: Da la imagen profesional que busca el negocio, pero una cotización puede
crearse y calcularse correctamente sin un perfil completo, por lo que no es indispensable para el
MVP.

**Independent Test**: Se puede probar completando el perfil una sola vez y verificando que esos
datos aparecen automáticamente en el PDF de cualquier cotización nueva, sin tener que volver a
escribirlos.

**Acceptance Scenarios**:

1. **Given** que el independiente completa su perfil (nombre, documento, contacto, logo),
   **When** crea una cotización nueva, **Then** el PDF generado incluye esos datos sin pedírselos
   de nuevo.
2. **Given** que el independiente cierra y vuelve a abrir la aplicación, **When** consulta su
   perfil, **Then** los datos guardados siguen presentes.
3. **Given** que el independiente aún no ha subido un logo, **When** descarga un PDF, **Then** el
   documento se genera igualmente mostrando su nombre o razón social en el encabezado, sin un
   espacio en blanco ni un error.

---

### User Story 3 - Reutilizar un catálogo de servicios (Priority: P3)

Como independiente, quiero mantener un catálogo de mis servicios con un precio por defecto cada
uno, para no reescribir lo mismo en cada cotización.

**Why this priority**: Ahorra tiempo en cotizaciones repetitivas, pero cada línea también se puede
escribir a mano, así que el catálogo es una mejora de velocidad, no un requisito para operar.

**Independent Test**: Se puede probar dando de alta dos servicios en el catálogo y comprobando
que, al crear una cotización nueva, ambos aparecen disponibles para añadir con su precio
precargado.

**Acceptance Scenarios**:

1. **Given** un servicio guardado en el catálogo con su precio por defecto, **When** el
   independiente lo añade a una cotización, **Then** la línea se crea con la descripción y el
   precio del catálogo, editables si hace falta.
2. **Given** un servicio en el catálogo, **When** el independiente lo edita o lo elimina,
   **Then** el cambio no afecta a las cotizaciones ya creadas que ya lo usaban.
3. **Given** que el independiente cierra y vuelve a abrir la aplicación, **When** consulta su
   catálogo, **Then** los servicios guardados siguen ahí.

---

### User Story 4 - Reutilizar un catálogo de clientes (Priority: P3)

Como independiente, quiero guardar los datos de mis clientes al crearles una cotización, para
poder elegirlos de una lista en la siguiente cotización sin volver a escribir sus datos.

**Why this priority**: Ofrece el mismo tipo de ahorro de tiempo que el catálogo de servicios; no
es indispensable para generar una cotización individual válida.

**Independent Test**: Se puede probar creando una cotización para un cliente nuevo y comprobando
que ese cliente aparece disponible para seleccionar —sin volver a escribir sus datos— en la
siguiente cotización.

**Acceptance Scenarios**:

1. **Given** un cliente usado en una cotización anterior, **When** el independiente crea una
   cotización nueva, **Then** puede elegirlo de una lista en lugar de escribir sus datos de nuevo.
2. **Given** un cliente existente en el catálogo, **When** el independiente edita sus datos (p.
   ej. corrige el nombre), **Then** las cotizaciones ya generadas conservan los datos originales
   con los que se emitieron.
3. **Given** que el independiente cierra y vuelve a abrir la aplicación, **When** consulta su
   lista de clientes, **Then** los clientes guardados siguen ahí.

---

### Edge Cases

- Cotización sin ninguna línea: no se genera el PDF y se muestra una alerta en pantalla.
- El navegador se queda sin espacio de almacenamiento al guardar (por ejemplo, con un logo grande
  y muchas cotizaciones acumuladas): se avisa en pantalla que el cambio no se guardó, en lugar de
  fallar en silencio (FR-013).
- PDF descargado antes de haber configurado el perfil: se genera sin el bloque del emisor,
  encabezado solo con "Cotización" y su número (FR-017).
- Tarifa de retención fuera del rango válido (cero, negativa o mayor que 100 %): no se acepta y se
  avisa en pantalla (FR-006).
- Línea escrita a mano, fuera del catálogo: permitida, para cobros únicos.
- Cliente Persona Natural con la retención activada por error: el sistema la ignora, priorizando
  el tipo de cliente.
- Un servicio o un cliente del catálogo se elimina después de haber sido usado en una cotización:
  la cotización ya creada conserva los datos originales, sin verse afectada.
- Dos cotizaciones se crean el mismo día: cada una recibe el siguiente número secuencial del año,
  sin importar la fecha exacta.
- El año cambia mientras el independiente sigue usando la aplicación: la siguiente cotización que
  cree ya en el año nuevo reinicia el contador en NNN = 001.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema MUST permitir guardar y editar el perfil del independiente: nombre o
  razón social, tipo de documento (NIT, CC o CE), número de documento, datos de contacto (teléfono
  y correo electrónico, ambos opcionales) y logo. El logo MUST ser un archivo PNG o JPG de máximo
  2 MB; el sistema MUST rechazar y avisar al independiente si el archivo no cumple ese formato o
  tamaño.
- **FR-002**: El sistema MUST permitir crear, editar y eliminar servicios de un catálogo, cada uno
  con nombre y precio por defecto. El precio por defecto MUST ser mayor que cero, igual que el
  precio de una línea de cotización (FR-005).
- **FR-003**: El sistema MUST permitir guardar y reutilizar clientes en un catálogo de clientes,
  indicando para cada uno su tipo de personería (Persona Jurídica o Persona Natural) y sus datos
  de contacto (teléfono y correo electrónico, ambos opcionales).
- **FR-004**: El sistema MUST permitir crear una cotización eligiendo un cliente existente del
  catálogo o registrando uno nuevo, indicando siempre su tipo de personería.
- **FR-005**: Cada línea de una cotización MUST poder añadirse desde el catálogo de servicios o
  escribirse a mano, con descripción, cantidad y precio unitario editables. La cantidad y el
  precio unitario MUST ser mayores que cero; el sistema no permite guardar una línea con cantidad
  o precio en cero o negativo. La cantidad MUST admitir hasta dos decimales (para poder cobrar
  media jornada o 1,5 horas); el precio unitario se captura en pesos enteros. El importe de la
  línea (cantidad × precio unitario) se redondea al peso entero (FR-015).
- **FR-006**: El sistema MUST calcular automáticamente, para cada cotización: (a) la base gravable
  como la suma de cantidad × precio unitario de todas las líneas; (b) el IVA como el 19 % de la
  base gravable; (c) la retención en la fuente, solo si el independiente la activa y el cliente es
  Persona Jurídica, según la tarifa que el independiente escriba libremente como porcentaje (con
  10 %, 11 %, 4 % y 6 % ofrecidos como sugerencias/atajos) aplicada sobre la base gravable; y (d)
  el total como base + IVA − retención. La tarifa de retención MUST ser mayor que cero y no mayor
  que 100 %; el sistema no permite activar la retención con un valor fuera de ese rango y muestra
  un aviso al independiente.
- **FR-007**: El sistema MUST ignorar la retención en la fuente en el cálculo del total cuando el
  cliente sea Persona Natural, incluso si estuviera marcada como activada.
- **FR-008**: El sistema MUST asignar automáticamente a cada cotización nueva un número
  consecutivo con formato AAAA-NNN, reiniciando el contador a 001 al empezar cada año calendario;
  este número no debe ser editable manualmente.
- **FR-009**: El sistema MUST mostrar en cada cotización su fecha de emisión y una fecha de
  validez de 30 días calendario después de la emisión.
- **FR-010**: El sistema MUST permitir editar o eliminar cualquier línea, el cliente o la
  configuración de retención de una cotización en cualquier momento, incluso después de haber
  descargado su PDF, reflejando el cambio en el siguiente PDF que se descargue con el mismo número
  de cotización.
- **FR-011**: El sistema MUST impedir la descarga del PDF de una cotización que no tenga ninguna
  línea, mostrando una alerta al independiente.
- **FR-012**: El sistema MUST generar un documento PDF por cotización que incluya: el logo (si
  existe) y los datos del independiente, los datos del cliente, el número de cotización, la fecha
  de emisión, la fecha de validez, la tabla de líneas y el desglose de base gravable, IVA,
  retención (si aplica) y total a pagar.
- **FR-013**: El sistema MUST conservar el perfil, el catálogo de servicios, el catálogo de
  clientes y las cotizaciones creadas entre sesiones, de modo que sigan disponibles al volver a
  abrir la aplicación. Si una operación de guardado falla (por ejemplo, porque se agotó el espacio
  de almacenamiento del navegador), el sistema MUST avisar al independiente en pantalla indicando
  que ese cambio no quedó guardado; nunca puede fallar en silencio dejándole creer que sí se
  guardó.
- **FR-014**: El sistema MUST aplicar el IVA del 19 % a las cotizaciones de todo independiente en
  esta versión, sin ofrecer un interruptor de régimen de responsabilidad de IVA.
- **FR-015**: El sistema MUST mostrar todos los montos monetarios en pesos colombianos (COP), sin
  decimales, redondeando cada cálculo (IVA, retención, total) al peso entero más cercano.
- **FR-016**: Si el independiente aún no ha configurado un logo, el sistema MUST generar el PDF
  igualmente, mostrando el nombre o razón social en el encabezado en lugar de un logo.
- **FR-017**: Si el independiente aún no ha configurado ningún dato de perfil, el sistema MUST
  generar el PDF igualmente: omite por completo el bloque de datos del emisor y encabeza el
  documento con la palabra "Cotización" y su número, sin espacios en blanco, campos vacíos ni
  mensajes de error. El resto del documento (cliente, líneas, desglose y total) se genera
  normalmente.

### Key Entities *(include if feature involves data)*

- **Perfil del Independiente**: identidad de marca del usuario (nombre o razón social, tipo y
  número de documento, teléfono y correo electrónico opcionales, logo); uno solo por instalación.
- **Servicio (catálogo)**: ítem reutilizable con nombre y precio por defecto que puede añadirse a
  cualquier cotización.
- **Cliente (catálogo)**: datos de un destinatario de cotizaciones (nombre o razón social, tipo de
  personería, teléfono y correo electrónico opcionales), reutilizable entre cotizaciones.
- **Cotización**: documento comercial identificado por un número AAAA-NNN, con fecha de emisión,
  validez, un cliente asociado, una o más líneas, la configuración de retención aplicada y los
  totales calculados.
- **Línea de Cotización**: concepto dentro de una cotización, con descripción, cantidad, precio
  unitario e importe, proveniente del catálogo de servicios o escrito a mano.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un independiente puede crear una cotización con al menos dos líneas y descargar su
  PDF en menos de 5 minutos desde que abre la aplicación.
- **SC-002**: Los totales calculados (base, IVA, retención, total) coinciden con el resultado
  esperado en el 100 % de los casos de las reglas de negocio (p. ej. el ejemplo de referencia
  produce $2.180.000 con retención del 10 %, $2.160.000 con el 11 % y $2.380.000 sin retención).
- **SC-003**: Un independiente que cierra y vuelve a abrir la aplicación encuentra su perfil,
  catálogo de servicios, catálogo de clientes y todas sus cotizaciones anteriores intactos, en el
  100 % de los casos.
- **SC-004**: El número de una cotización nunca se repite ni se salta dentro de un mismo año
  calendario, verificado tras crear al menos tres cotizaciones seguidas.
- **SC-005**: El 100 % de los PDF descargados incluyen el desglose completo (base, IVA, retención
  si aplica, total) y la fecha de validez, sin que el independiente tenga que editar el documento
  después de descargarlo.
- **SC-006**: Un independiente puede completar el flujo entero desde el celular —crear una
  cotización con dos líneas, activar la retención y descargar el PDF— sin necesidad de ampliar la
  pantalla con zoom ni de desplazar la página en horizontal.

## Assumptions

- No se valida el formato ni el dígito de verificación del NIT, la CC ni la CE; se aceptan como
  texto libre.
- El redondeo de IVA, retención y total usa redondeo matemático estándar (0,5 hacia arriba) al
  peso entero más cercano, dado que la moneda no maneja decimales.
- Al abrir la aplicación por primera vez sin perfil ni catálogos, el independiente puede crear una
  cotización igualmente; completar el perfil y los catálogos no es un requisito bloqueante.
- Los datos se almacenan únicamente en el dispositivo/navegador del independiente; esta versión no
  incluye copia de seguridad, sincronización entre dispositivos ni un aviso explícito de pérdida de
  datos al borrar el almacenamiento local.
- La retención en la fuente se captura como un porcentaje libre que el independiente escribe
  manualmente en cada cotización a un cliente Persona Jurídica; 10 %, 11 %, 4 % y 6 % se ofrecen
  como sugerencias/atajos, sin limitar el valor a esa lista. "Libre" significa cualquier valor
  dentro del rango 0 % < tarifa ≤ 100 % (FR-006): fuera de ese rango la retención dejaría de tener
  sentido comercial y podría producir un total negativo.
- Eliminar un servicio o un cliente del catálogo no modifica las cotizaciones ya creadas que los
  usaron; estas conservan los datos con los que se emitieron originalmente.
- No existe régimen de "No Responsable de IVA" en esta versión: el 19 % se aplica siempre (ver
  FR-014).

## Fuera de Alcance (v0)

- No es una Factura Electrónica de Venta: sin conexión con la DIAN, sin XML ni firmas digitales.
  Es estrictamente una cotización comercial.
- Sin cuentas de usuario ni contraseñas (uso local, de una sola persona por instalación).
- Sin almacenamiento en la nube: los datos viven en el almacenamiento local del dispositivo del
  independiente.
- Sin multidivisa: solo pesos colombianos (COP).
- Sin envío directo por correo electrónico o WhatsApp desde la aplicación.
- Sin manejo de otros impuestos locales como el ReteICA o el impuesto al consumo.
- Sin interruptor de régimen de responsabilidad de IVA (ver Assumptions).
- Sin edición manual del número de cotización generado automáticamente.
