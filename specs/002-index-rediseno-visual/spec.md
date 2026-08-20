# Feature Specification: Página de Inicio y Rediseño Visual de PresupuestosPro

**Feature Branch**: `002-index-rediseno-visual`

**Created**: 2026-08-19

**Status**: Draft

**Input**: User description: "Mejorar la presentación de PresupuestosPro (aplicación ya implementada en la spec 001) con dos cambios, sin alterar ninguna funcionalidad ni dato existente. Primero: añadir una página de inicio (index) que sea el punto de entrada de la aplicación al acceder a la raíz del servidor, con navegación clara hacia las cuatro secciones existentes (Cotizaciones, Clientes, Catálogo y Perfil) y un pequeño resumen de actividad (por ejemplo, número de cotizaciones por estado). Además, todas las páginas deben compartir una navegación común visible para moverse entre secciones sin usar el botón atrás. Segundo: rediseñar la apariencia visual de toda la aplicación para que resulte profesional y sobria: tipografía consistente, paleta de colores limitada definida en un único lugar, espaciado uniforme, jerarquía visual clara entre títulos, tablas, formularios y totales, y estados visuales distinguibles para las cotizaciones (Borrador, Enviada, Aceptada, Rechazada, Vencida). El rediseño debe aplicarse también a la plantilla del PDF para que el documento que recibe el cliente transmita la misma imagen profesional. Debe mantenerse el enfoque mobile-first ya existente y todos los textos en español de Colombia (utilizando términos como Cotizaciones, NIT, Cédula de Ciudadanía, Base Gravable y valores en COP sin centavos). La lógica de negocio, los cálculos, la API y el esquema de datos no deben cambiar en absoluto."

## Clarifications

### Session 2026-08-20

- Q: ¿De dónde salen los cinco estados de cotización (Borrador, Enviada, Aceptada, Rechazada,
  Vencida) que pide el resumen de la página de inicio, si hoy la cotización no guarda ningún
  estado y la solicitud original pide no tocar el esquema de datos? → A: Se añade un campo
  `estado` nuevo a la entidad Cotización (cambio aditivo, autorizado explícitamente): Borrador,
  Enviada, Aceptada o Rechazada, elegido manualmente por el independiente, con Borrador como valor
  por defecto. Vencida no se guarda: se calcula para mostrar en pantalla cuando la fecha de
  validez ya pasó.
- Q: ¿El PDF debe mostrar el estado de la cotización (por ejemplo, una etiqueta "Vencida" o
  "Enviada"), o debe mantener exactamente el mismo contenido informativo que definió la spec 001,
  sin ningún dato nuevo añadido? → A: El PDF NO muestra el estado. Se mantiene 100 % igual en
  contenido a la spec 001 (FR-025); el estado es un dato de uso interno del independiente, visible
  solo en la aplicación (FR-020 aplica solo a la app, no al documento).
- Q: ¿El independiente puede cambiar el estado de una cotización libremente entre los cuatro (por
  ejemplo, de Aceptada de vuelta a Borrador), o Aceptada/Rechazada quedan fijas como decisión
  final? → A: Libre, sin restricciones: el independiente puede cambiar el estado a cualquiera de
  los cuatro en cualquier momento, sin bloqueos ni pasos adicionales.
- Q: ¿Desde dónde puede el independiente cambiar el estado de una cotización: solo desde su
  editor, o también con una acción rápida desde el listado sin abrirla? → A: Solo desde el
  editor de la cotización, igual que cualquier otro dato suyo (cliente, líneas, retención); el
  listado y el resumen de Inicio solo muestran el estado, no lo editan directamente.
- Q: En el resumen de actividad de Inicio, ¿tocar el número de un estado debe llevar al listado
  ya filtrado por ese estado, o el resumen es solo informativo? → A: Tocable: cada cifra del
  resumen es un enlace que lleva al listado de Cotizaciones ya filtrado para mostrar solo las
  cotizaciones en ese estado.
- Q: Cuando el listado de Cotizaciones no tiene ningún filtro de estado activo, ¿en qué orden
  aparecen: la más reciente primero, o la más antigua primero? → A: La más reciente primero
  (orden descendente por número de cotización), igual que ya funciona hoy la aplicación.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Entrar a la aplicación y saber dónde está todo (Priority: P1)

Como independiente, quiero que al abrir la dirección de la aplicación me reciba una página de
inicio con accesos claros a Cotizaciones, Clientes, Catálogo y Perfil, y un resumen breve de mi
actividad, para orientarme de inmediato en lugar de aterrizar en un formulario suelto sin saber
qué más hay disponible.

**Why this priority**: Es el cambio que altera de forma más visible la experiencia de entrada al
producto y el que hace comprensible el resto de la aplicación. Sin él, el independiente sigue sin
una vista general de su actividad ni un punto de partida claro.

**Independent Test**: Se puede probar abriendo la dirección raíz de la aplicación y comprobando
que aparece la página de inicio, que desde ella se llega a cada una de las cuatro secciones con
una sola acción, que el resumen de actividad coincide con las cotizaciones existentes, y que tocar
la cifra de un estado lleva al listado de Cotizaciones ya filtrado por ese estado.

**Acceptance Scenarios**:

1. **Given** la aplicación publicada, **When** el independiente abre su dirección raíz, **Then**
   ve la página de inicio como primera pantalla, sin pasos previos ni redirecciones manuales.
2. **Given** la página de inicio abierta, **When** el independiente elige "Cotizaciones",
   "Clientes", "Catálogo" o "Perfil", **Then** llega a esa sección con una sola acción y la
   sección se comporta exactamente igual que antes del rediseño.
3. **Given** que el independiente tiene cotizaciones registradas, **When** abre la página de
   inicio, **Then** el resumen de actividad muestra cuántas cotizaciones tiene en cada estado, y
   esas cifras coinciden con lo que muestra la lista de Cotizaciones.
4. **Given** que el independiente aún no ha creado ninguna cotización, **When** abre la página de
   inicio, **Then** el resumen muestra un mensaje que le invita a crear su primera cotización, sin
   cifras vacías, ceros confusos ni mensajes de error.
5. **Given** que el independiente nunca ha configurado su perfil ni sus catálogos, **When** abre
   la página de inicio, **Then** la página se muestra completa y utilizable, con los accesos a las
   cuatro secciones disponibles.
6. **Given** el resumen de actividad con cifras por estado, **When** el independiente toca el
   número de un estado (por ejemplo, "Enviada: 2"), **Then** llega al listado de Cotizaciones ya
   filtrado para mostrar únicamente las cotizaciones en ese estado.

---

### User Story 2 - Moverse entre secciones sin usar el botón atrás (Priority: P1)

Como independiente, quiero una navegación común visible en todas las pantallas, para saltar de
Cotizaciones a Clientes, Catálogo, Perfil o Inicio en cualquier momento sin depender del botón
atrás del navegador ni perder lo que estaba viendo.

**Why this priority**: Sin navegación común, la página de inicio se convierte en un callejón sin
salida: el independiente entra a una sección y solo puede volver con el botón atrás. Ambas piezas
forman juntas la mejora de orientación pedida.

**Independent Test**: Se puede probar entrando en cada una de las cuatro secciones y comprobando
que desde todas ellas se alcanza cualquier otra sección y el Inicio usando únicamente los
elementos visibles en pantalla, sin tocar el botón atrás del navegador.

**Acceptance Scenarios**:

1. **Given** cualquier sección de la aplicación abierta, **When** el independiente mira la
   pantalla, **Then** ve una navegación común que ofrece Inicio, Cotizaciones, Clientes, Catálogo
   y Perfil.
2. **Given** una sección abierta, **When** el independiente elige otra sección desde la navegación
   común, **Then** llega a ella directamente, sin usar el botón atrás del navegador.
3. **Given** una sección abierta, **When** el independiente observa la navegación, **Then**
   identifica cuál es la sección en la que se encuentra porque está señalada visualmente.
4. **Given** la aplicación abierta en la pantalla de un celular, **When** el independiente usa la
   navegación común, **Then** todas las secciones siguen siendo alcanzables sin desplazamiento
   horizontal ni necesidad de ampliar con zoom.
5. **Given** una cotización con datos ya escritos en pantalla, **When** el independiente navega a
   otra sección y vuelve, **Then** la información guardada de esa cotización sigue intacta.

---

### User Story 3 - Ver una aplicación con imagen profesional y sobria (Priority: P2)

Como independiente, quiero que toda la aplicación tenga una apariencia consistente y seria
—misma tipografía, paleta de colores limitada, espaciado uniforme y jerarquía clara entre
títulos, tablas, formularios y totales—, para trabajar en una herramienta que se vea a la altura
del precio que estoy cotizando.

**Why this priority**: Mejora sustancialmente la percepción del producto y la lectura de las
cifras, pero la aplicación ya es funcional sin ello; las historias 1 y 2 aportan capacidad de
orientación que hoy no existe.

**Independent Test**: Se puede probar recorriendo las cuatro secciones y comprobando que
comparten tipografía, colores, espaciado y estilo de títulos, tablas, formularios y bloques de
totales, y que el total a pagar destaca claramente sobre el resto del desglose.

**Acceptance Scenarios**:

1. **Given** las cuatro secciones de la aplicación, **When** el independiente las recorre una tras
   otra, **Then** títulos, botones, formularios y tablas se ven y se comportan con el mismo estilo
   en todas ellas.
2. **Given** el bloque de totales de una cotización, **When** el independiente lo mira, **Then**
   distingue de un vistazo la Base Gravable, el IVA y la retención del **Total a pagar**, que es el
   elemento más destacado del bloque.
3. **Given** una lista de cotizaciones con estados distintos, **When** el independiente la revisa,
   **Then** distingue el estado de cada una sin abrirla, y los estados se siguen diferenciando
   entre sí si se imprime la pantalla en blanco y negro o si el usuario no percibe bien los
   colores.
4. **Given** la aplicación abierta en la pantalla de un celular, **When** el independiente recorre
   cualquier sección, **Then** el contenido se lee sin ampliar con zoom y sin desplazamiento
   horizontal.
5. **Given** cualquier pantalla de la aplicación, **When** se revisan sus textos, **Then** están en
   español de Colombia con la terminología del producto (Cotizaciones, NIT, Cédula de Ciudadanía,
   Base Gravable) y los montos se muestran en pesos colombianos sin centavos.

---

### User Story 4 - Entregar al cliente un PDF con la misma imagen profesional (Priority: P2)

Como independiente, quiero que el PDF que descargo y envío a mi cliente refleje la misma identidad
visual sobria de la aplicación, para que el documento que representa mi trabajo ante el cliente se
vea profesional y sea fácil de leer.

**Why this priority**: El PDF es lo único que ve el cliente final, así que su apariencia pesa
tanto como la de la aplicación; se sitúa junto a la historia 3 porque ambas son la misma mejora de
imagen aplicada a dos superficies distintas.

**Independent Test**: Se puede probar descargando el PDF de una cotización existente y
comprobando que su tipografía, jerarquía y estilo coinciden con los de la aplicación, y que
contiene exactamente la misma información que antes del rediseño.

**Acceptance Scenarios**:

1. **Given** una cotización con líneas, cliente y retención configurados, **When** el
   independiente descarga su PDF, **Then** el documento presenta la misma familia tipográfica,
   jerarquía de títulos y estilo de tabla que la aplicación.
2. **Given** el PDF descargado, **When** el cliente lo abre, **Then** identifica el Total a pagar
   como el dato más destacado del desglose, sobre la Base Gravable, el IVA y la retención.
3. **Given** una misma cotización, **When** se compara su PDF antes y después del rediseño,
   **Then** ambos contienen exactamente la misma información: número de cotización, fechas de
   emisión y validez, datos del emisor y del cliente, líneas y desglose de totales con los mismos
   importes.
4. **Given** el PDF descargado, **When** se imprime en blanco y negro, **Then** todo el texto y el
   desglose siguen siendo legibles.

---

### Edge Cases

- **Sin cotizaciones registradas**: el resumen de actividad de la página de inicio muestra un
  mensaje que invita a crear la primera cotización, en lugar de una lista de ceros.
- **Muchas cotizaciones acumuladas**: el resumen de la página de inicio se sigue mostrando
  completo en una pantalla de celular, sin desplazamiento horizontal, porque presenta conteos y no
  la lista entera.
- **Perfil sin configurar**: la página de inicio y la navegación funcionan igual; el acceso a
  Perfil sigue disponible y el PDF conserva el comportamiento definido en la spec 001 (se genera
  sin el bloque del emisor).
- **Nombres largos** (razón social o descripción de servicio muy larga): el texto se ajusta dentro
  de la pantalla del celular sin romper la maquetación ni forzar desplazamiento horizontal.
- **Cotización sin líneas**: se sigue impidiendo la descarga del PDF con la misma alerta definida
  en la spec 001; el rediseño solo cambia cómo se ve ese aviso, no cuándo aparece.
- **Cotización cuya fecha de validez ya pasó**: se distingue visualmente como Vencida en la lista y
  en el resumen de actividad.
- **Datos creados antes del rediseño**: las cotizaciones, clientes, servicios y el perfil
  existentes siguen apareciendo y funcionando igual tras el cambio, sin que el independiente tenga
  que volver a escribir nada.
- **Un estado del resumen está en cero** (por ejemplo, "Rechazada: 0"): el enlace sigue siendo
  tocable y lleva a un listado de Cotizaciones filtrado y vacío para ese estado, con el mismo
  mensaje de "sin cotizaciones" que ya usa la sección Cotizaciones — nunca un error por filtrar
  sobre un estado sin resultados.

## Requirements *(mandatory)*

### Functional Requirements

#### Página de inicio y navegación

- **FR-001**: Al acceder a la dirección raíz de la aplicación, el sistema MUST presentar la página
  de inicio como punto de entrada, sin pasos intermedios ni acciones previas del independiente.
- **FR-002**: La página de inicio MUST ofrecer acceso directo y claramente etiquetado a las cuatro
  secciones existentes: Cotizaciones, Clientes, Catálogo y Perfil, alcanzables con una sola acción
  cada una.
- **FR-003**: La página de inicio MUST mostrar un resumen de actividad con el número de
  cotizaciones en cada estado (Borrador, Enviada, Aceptada, Rechazada, Vencida) y el total de
  cotizaciones registradas. Las cifras MUST coincidir siempre con las cotizaciones que muestra la
  sección Cotizaciones. El estado de cada cotización es el campo nuevo definido en la subsección
  "Estado de la cotización (dato nuevo)" más abajo (FR-009 a FR-014).
- **FR-004**: Cuando no exista ninguna cotización, el resumen de actividad MUST mostrar un mensaje
  que invite a crear la primera, sin cifras vacías, marcadores de posición ni mensajes de error.
- **FR-005**: Cada cifra del resumen de actividad (por estado) MUST ser un enlace que lleve al
  listado de Cotizaciones ya filtrado para mostrar únicamente las cotizaciones en ese estado.
- **FR-006**: Todas las pantallas de la aplicación MUST mostrar una navegación común visible que
  permita ir al Inicio y a cualquiera de las cuatro secciones sin usar el botón atrás del
  navegador.
- **FR-007**: La navegación común MUST señalar visualmente en qué sección se encuentra el
  independiente en cada momento.
- **FR-008**: La navegación entre secciones MUST conservar intacta toda la información ya guardada;
  cambiar de sección nunca puede provocar la pérdida de datos guardados.

#### Estado de la cotización (dato nuevo)

- **FR-009**: Toda cotización nueva MUST crearse con estado **Borrador**. Las cotizaciones creadas
  antes de este rediseño, que no tienen este dato guardado, MUST tratarse como Borrador por
  defecto hasta que el independiente lo cambie.
- **FR-010**: El independiente MUST poder cambiar manualmente el estado de una cotización a
  cualquiera de los cuatro valores (Borrador, Enviada, Aceptada, Rechazada), en cualquier momento
  y sin restricciones de transición (incluido volver de Aceptada o Rechazada a un estado
  anterior), sin que eso afecte sus cálculos, su número ni ningún otro dato de la cotización.
  Este cambio se hace desde el editor de la cotización, igual que cualquier otro de sus datos;
  el listado de Cotizaciones y el resumen de Inicio solo muestran el estado (FR-020), no lo
  editan directamente.
- **FR-011**: El sistema MUST mostrar el estado **Vencida** en lugar del estado guardado (Borrador
  o Enviada) cuando la fecha de validez de la cotización ya haya pasado. Una cotización en estado
  Aceptada o Rechazada nunca se muestra como Vencida, porque esos son resultados finales. Vencida
  es un efecto de presentación: no sobrescribe el estado que el independiente guardó.
- **FR-012**: El resumen de actividad de la página de inicio y la lista de Cotizaciones MUST
  contar y mostrar el estado visible de cada cotización (incluido el efecto de Vencida de
  FR-011), de modo que sus cifras coincidan siempre entre sí.
- **FR-013**: El listado de Cotizaciones MUST poder mostrarse filtrado por un estado (Borrador,
  Enviada, Aceptada, Rechazada o Vencida), activado al llegar desde un enlace del resumen de
  actividad de Inicio (FR-005); el listado sin filtro sigue mostrando todas las cotizaciones
  como hasta ahora.
- **FR-014**: El listado de Cotizaciones, con o sin filtro de estado activo, MUST mostrar las
  cotizaciones ordenadas de la más reciente a la más antigua por número de cotización.

#### Identidad visual de la aplicación

- **FR-015**: La aplicación MUST usar una única familia tipográfica y una escala limitada de
  tamaños de texto, aplicadas de forma consistente en las cuatro secciones y en la página de
  inicio.
- **FR-016**: La aplicación MUST usar una paleta de colores limitada y sobria, definida en un
  único lugar y reutilizada en todas las pantallas: cambiar un color de la paleta MUST reflejarse
  en todas las pantallas donde se usa, sin necesidad de retocarlas una por una.
- **FR-017**: La aplicación MUST aplicar una escala de espaciado uniforme, de modo que márgenes y
  separaciones entre elementos equivalentes sean iguales en todas las secciones.
- **FR-018**: La aplicación MUST presentar una jerarquía visual clara y consistente entre títulos
  de sección, tablas, formularios y bloques de totales, de forma que en cualquier pantalla se
  distinga de un vistazo qué es un título, qué es un dato y qué es una acción.
- **FR-019**: En el bloque de totales de una cotización, el **Total a pagar** MUST destacarse
  visualmente por encima de la Base Gravable, el IVA y la retención en la fuente.
- **FR-020**: La aplicación (página de Inicio, listado de Cotizaciones y editor de una
  cotización) MUST mostrar el estado de cada cotización (Borrador, Enviada, Aceptada, Rechazada o
  Vencida, ver FR-009 a FR-012) con un distintivo visual propio para cada uno, diferenciables
  entre sí sin depender únicamente del color (es decir, también por su texto), de modo que sigan
  siendo distinguibles impresos en blanco y negro o por una persona con dificultad para distinguir
  colores. Este requisito aplica solo a la aplicación: el PDF no muestra el estado (ver FR-025).
- **FR-021**: Todo texto de la interfaz MUST mantener un contraste suficiente frente a su fondo
  para leerse con comodidad en un celular a plena luz (relación de contraste mínima de 4,5:1 para
  texto normal).
- **FR-022**: El rediseño MUST conservar el enfoque mobile-first existente: todas las pantallas,
  incluida la página de inicio, MUST poder usarse por completo en una pantalla de 360 píxeles de
  ancho sin desplazamiento horizontal ni necesidad de ampliar con zoom.
- **FR-023**: Todos los textos MUST estar en español de Colombia, conservando la terminología ya
  usada por el producto (Cotizaciones, NIT, Cédula de Ciudadanía, Base Gravable), y todos los
  montos MUST mostrarse en pesos colombianos sin centavos.

#### Plantilla del PDF

- **FR-024**: El documento PDF de una cotización MUST rediseñarse con la misma identidad visual de
  la aplicación (tipografía, jerarquía de títulos, estilo de tabla y uso sobrio del color), de modo
  que el cliente reciba un documento coherente con la herramienta que lo generó.
- **FR-025**: El PDF rediseñado MUST conservar exactamente el mismo contenido informativo definido
  en la spec 001: logo o nombre del emisor, datos del cliente, número de cotización, fecha de
  emisión, fecha de validez, tabla de líneas y desglose de Base Gravable, IVA, retención (si
  aplica) y Total a pagar; ningún dato se elimina, se añade ni se renombra. El estado de la
  cotización (FR-009 a FR-012) MUST NOT aparecer en el PDF: es un dato de uso interno del
  independiente, no algo dirigido al cliente que lo recibe.
- **FR-026**: El PDF rediseñado MUST seguir siendo legible al imprimirse en blanco y negro, sin
  depender del color para entender la tabla ni el desglose de totales.

#### Preservación de lo existente

- **FR-027**: El sistema MUST conservar sin cambio alguno la lógica de negocio existente: cálculo
  de Base Gravable, IVA del 19 %, retención en la fuente y Total a pagar, las reglas por tipo de
  personería del cliente, el redondeo al peso entero y la numeración consecutiva AAAA-NNN. El
  único cambio de datos de esta spec es el campo aditivo `estado` de FR-009 a FR-012, que no
  participa en ningún cálculo existente.
- **FR-028**: El sistema MUST conservar sin cambios los datos ya guardados por el independiente
  (perfil, catálogo de servicios, catálogo de clientes y cotizaciones): tras el rediseño siguen
  disponibles y utilizables, sin pedirle que vuelva a escribir nada. La única excepción explícita
  es la incorporación aditiva del campo `estado` a Cotización (FR-009): ningún dato existente se
  elimina, se modifica ni cambia de significado.
- **FR-029**: El rediseño MUST conservar todas las acciones existentes de cada sección (crear,
  editar, eliminar, descargar PDF); ninguna acción disponible antes puede desaparecer, quedar
  oculta ni requerir más pasos que antes.

### Key Entities *(include if feature involves data)*

Esta funcionalidad no introduce entidades de datos nuevas. Se añade un único campo, de forma
aditiva, a la entidad **Cotización** ya definida en la spec 001: `estado`. Ningún campo existente
de Cotización, ni ninguna otra entidad (Perfil del Independiente, Servicio, Cliente, Línea de
Cotización), cambia de tipo, de significado ni de comportamiento.

- **Estado de la cotización** (campo nuevo de Cotización): uno de `Borrador`, `Enviada`,
  `Aceptada` o `Rechazada`, elegido manualmente por el independiente; `Borrador` es el valor por
  defecto al crear la cotización y también el valor asumido para cotizaciones creadas antes de
  este rediseño que no tienen el dato guardado (FR-009). El estado **Vencida** no se guarda: es un
  estado calculado para mostrar en pantalla cuando la fecha de validez ya pasó y el estado guardado
  es Borrador o Enviada (FR-011).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un independiente que abre la dirección raíz de la aplicación llega a cualquiera de
  las cuatro secciones con una sola acción, en el 100 % de los casos.
- **SC-002**: Desde cualquiera de las cuatro secciones se alcanza cualquier otra sección y el
  Inicio sin usar el botón atrás del navegador, en el 100 % de las combinaciones probadas.
- **SC-003**: Al abrir la página de inicio, el independiente identifica cuántas cotizaciones tiene
  en cada estado en menos de 10 segundos, sin entrar a la sección Cotizaciones.
- **SC-004**: Las cifras del resumen de actividad coinciden con el conteo real de la lista de
  Cotizaciones en el 100 % de las comprobaciones.
- **SC-005**: Tocar la cifra de cualquier estado en el resumen de actividad lleva al listado de
  Cotizaciones mostrando únicamente las cotizaciones de ese estado, en el 100 % de los casos.
- **SC-006**: Al revisar una lista con cotizaciones en estados distintos, una persona ajena al
  proyecto identifica correctamente el estado de cada una sin abrirlas, en al menos 9 de cada 10
  intentos.
- **SC-007**: Toda la aplicación se puede usar en una pantalla de 360 píxeles de ancho sin
  desplazamiento horizontal ni zoom, en el 100 % de las pantallas.
- **SC-008**: Al abrir el PDF de una cotización, una persona que lo recibe por primera vez
  identifica el Total a pagar en menos de 5 segundos.
- **SC-009**: Para una misma cotización, los importes (Base Gravable, IVA, retención y Total) y el
  número de cotización son idénticos antes y después del rediseño, en el 100 % de los casos
  comprobados.
- **SC-010**: Todos los datos guardados antes del rediseño (perfil, catálogos y cotizaciones)
  siguen presentes y utilizables tras el cambio, en el 100 % de los casos.
- **SC-011**: Cambiar un color de la paleta se refleja en todas las pantallas donde ese color se
  usa, sin editar cada pantalla por separado (verificable cambiándolo una vez y recorriendo la
  aplicación).
- **SC-012**: Todo el texto de la interfaz alcanza una relación de contraste mínima de 4,5:1 frente
  a su fondo, en el 100 % de las pantallas revisadas.

## Assumptions

- El rediseño se aplica sobre la aplicación definida en la spec 001, con sus cuatro secciones
  actuales (Cotizaciones, Clientes, Catálogo y Perfil); no se añaden ni se quitan secciones.
- "Raíz del servidor" significa la dirección base donde se publica la aplicación. No implica
  incorporar un servidor propio, un backend ni una base de datos: la aplicación sigue siendo la
  misma publicación de archivos que define la spec 001.
- El resumen de actividad se calcula únicamente con los datos que el independiente ya tiene
  guardados en su propio dispositivo; no se recoge ni se envía información nueva a ningún sitio.
- "Paleta limitada" se entiende como un conjunto reducido (orientativamente, hasta seis colores
  base: fondo, texto, un acento y los colores de estado), definido en un solo lugar.
- Se usa una única familia tipográfica legible en móvil; no se exige una fuente de marca concreta
  ni se introduce un logotipo nuevo para el producto.
- El rediseño es puramente de presentación: no cambia el orden de los campos de los formularios ni
  los pasos necesarios para completar ninguna tarea existente.
- Un estado "Vencida" se entiende como una cotización cuya fecha de validez (30 días calendario
  tras la emisión, spec 001 FR-009) ya pasó, y cuyo estado guardado es Borrador o Enviada (FR-011);
  no se guarda como tal, se calcula al mostrarla.
- Las cotizaciones creadas antes de este rediseño no tienen el campo `estado` guardado; se tratan
  como Borrador hasta que el independiente lo cambie manualmente (FR-009).
- El cambio de estado de una cotización es siempre una acción manual del independiente; no hay
  ningún canal externo (correo, WhatsApp, enlace para el cliente) que lo cambie automáticamente,
  porque esa integración sigue fuera de alcance (ver spec 001 y "Fuera de Alcance" abajo).
- No se define modo oscuro en esta versión: la aplicación tiene un único aspecto claro.

## Fuera de Alcance

- Cualquier cambio en los cálculos, en las reglas de IVA y retención, en la numeración AAAA-NNN o
  en el contenido informativo del PDF (solo cambia su presentación).
- Nuevas funcionalidades de negocio (envío por correo o WhatsApp, cuentas de usuario,
  sincronización en la nube, otros impuestos): siguen fuera de alcance como en la spec 001.
- Modo oscuro, temas personalizables por el independiente y personalización de colores por parte
  del usuario final.
- Rediseño del logotipo del independiente o creación de una identidad de marca para
  PresupuestosPro.
- Animaciones o transiciones elaboradas entre secciones.
- Traducción a otros idiomas o soporte de otras monedas.
- Cambios automáticos de estado (por ejemplo, al enviar la cotización por correo o al abrirla el
  cliente): el estado siempre lo cambia el independiente a mano.
- Historial o auditoría de cambios de estado (quién lo cambió y cuándo): solo se guarda el estado
  actual.
