# Research: Página de Inicio y Rediseño Visual de PresupuestosPro

La spec 002 no depende de tecnología nueva: reutiliza en su totalidad la base decidida en
[specs/001-cotizaciones-pdf-colombia/research.md](../001-cotizaciones-pdf-colombia/research.md)
(HTML/CSS/JS nativo, jsPDF + AutoTable por CDN, `localStorage`, `node --test`). Las decisiones de
este documento son, por eso, decisiones de **diseño de producto y de organización del código**,
no de elección de tecnología.

## 1. Cómo representar el estado de la cotización sin romper datos existentes

- **Decisión**: `estado` es un campo aditivo y opcional en el objeto Cotización guardado en
  `localStorage` (`"Borrador" | "Enviada" | "Aceptada" | "Rechazada"`), con `"Borrador"` como
  valor asumido cuando el campo no existe. El estado **Vencida** nunca se guarda: se calcula al
  mostrar la cotización, comparando su `fechaValidez` con la fecha actual, y solo reemplaza
  visualmente a Borrador o Enviada (Aceptada/Rechazada no se sobrescriben, por ser resultados
  finales). El independiente puede cambiar el estado libremente entre los cuatro, sin restricción
  de secuencia, y siempre desde el editor de la cotización (FR-009, FR-010, FR-011).
- **Rationale (negocio)**: cumple al pie de la letra la decisión de la clarificación de la spec
  (cambio aditivo, autorizado explícitamente) y la garantía de la spec 001 de que abrir la app
  con datos antiguos nunca produce un error ni un campo vacío. Al no guardar Vencida, tampoco hay
  que reescribir cotizaciones ya guardadas cada vez que pasa un día: el cálculo es barato y
  siempre está actualizado. Dejar las transiciones libres (sin una máquina de estados con
  bloqueos) evita construir una regla de negocio que nadie pidió.
- **Alternativas consideradas**:
  - *Migración de datos al cargar la app* (recorrer todas las cotizaciones guardadas y escribirles
    `estado: "Borrador"` la primera vez que se abre la versión rediseñada) — rechazada por
    innecesaria: leer con un valor por defecto logra el mismo resultado observable sin tocar
    datos que la spec pide conservar intactos (FR-028), y sin el riesgo de una escritura masiva
    que pudiera fallar a mitad de camino en un dispositivo con poco espacio.
  - *Guardar "Vencida" como estado persistente*, actualizándolo con un temporizador o al abrir la
    app — rechazada por añadir complejidad (¿cuándo se recalcula? ¿qué pasa si la app no se abre
    en 31 días?) para lograr exactamente lo mismo que calcularlo en el momento de mostrarlo.
  - *Bloquear la reversión de Aceptada/Rechazada* (exigir un botón aparte de "reabrir") —
    descartada explícitamente en la clarificación de la spec: el independiente puede cambiar el
    estado a cualquiera de los cuatro en cualquier momento, sin pasos adicionales.

## 2. Organización del código para el estado (módulo puro vs. lógica en la vista)

- **Decisión**: un módulo nuevo, `js/estado.js`, con funciones puras (`estadoGuardado`,
  `estadoVisible`, `contarPorEstado`, `filtrarPorEstado`), sin DOM ni `localStorage`, siguiendo
  exactamente el mismo patrón que `js/calculos.js` y `js/numeracion.js` de la spec 001.
- **Rationale (negocio)**: FR-012 exige que el resumen de Inicio y el listado de Cotizaciones
  siempre muestren cifras coincidentes, y FR-013 exige que el listado filtrado por estado use el
  mismo criterio; tenerlo en un único módulo puro, no en cada vista, es lo que garantiza esa
  coincidencia sin duplicar la lógica. Además, es la única pieza de esta funcionalidad con reglas
  no triviales (Vencida no sobrescribe Aceptada/Rechazada) que amerita una prueba automática,
  igual que se hizo con el dinero y la numeración en la spec 001.
- **Alternativas consideradas**: calcular el estado visible y el filtro directamente dentro de
  `js/vistas/cotizacion.js` e `js/vistas/inicio.js` — rechazada porque duplicaría la regla en dos
  archivos, con el riesgo real de que diverjan (viola FR-012 y el principio de simplicidad al
  multiplicar el mantenimiento).

## 3. Identidad visual: tokens de diseño en CSS nativo

- **Decisión**: completar el patrón que la spec 001 ya empezó (`:root { --color-... }` en
  `css/estilos.css`) con una escala tipográfica (2–3 tamaños), una escala de espaciado (múltiplos
  de una unidad base) y los cinco colores de estado, todo en el mismo bloque `:root`. Ninguna
  vista define un color, tamaño de fuente o espaciado por su cuenta: todas leen las variables.
- **Rationale (negocio)**: es la forma más simple de cumplir FR-016 y SC-011 ("cambiar un color se
  refleja en toda la app sin tocar cada pantalla") sin añadir una herramienta de compilación de
  CSS ni un preprocesador — ambos prohibidos por el principio de simplicidad si no aportan un
  beneficio que CSS nativo no dé ya.
- **Alternativas consideradas**: adoptar un framework de CSS (Bootstrap, Tailwind) — rechazado
  por añadir una dependencia y, en el caso de Tailwind, un paso de build, para un problema (una
  paleta consistente en cinco pantallas) que variables CSS nativas resuelven igual de bien.

## 4. Distintivos de estado accesibles (no solo color)

- **Decisión**: cada estado se muestra como una etiqueta con **color de fondo + texto del nombre
  del estado** (nunca un punto de color solo), cumpliendo un contraste mínimo de 4,5:1 entre el
  texto y su fondo (FR-021) y siendo legible en blanco y negro por el propio texto (FR-020,
  FR-026 para el PDF).
- **Rationale (negocio)**: FR-020 y SC-006 piden explícitamente que el estado se distinga "sin
  depender únicamente del color"; la forma más simple de cumplirlo es que el texto ya lo diga,
  sin añadir iconografía ni una librería de iconos.
- **Alternativas consideradas**: usar solo un punto o barra de color — rechazada por spec
  (FR-020) y por accesibilidad (no sirve para daltonismo ni para impresión en blanco y negro).

## 5. Rediseño del PDF sin cambiar de librería, y sin mostrar el estado

- **Decisión**: se mantiene jsPDF + AutoTable (spec 001, research.md #3); el rediseño ajusta los
  parámetros de color, fuente y grosor ya usados en las llamadas existentes de `js/pdf.js`
  (`setTextColor`, `setFont`, estilos de `autoTable`) para que combinen con la paleta de la app.
  El contenido informativo no cambia y **no se añade el estado de la cotización** al documento
  (FR-025, decidido explícitamente en la clarificación de la spec).
- **Rationale (negocio)**: cambiar de librería para lograr un ajuste puramente visual sería
  alcance no solicitado (constitución, principio III) y reintroduciría el riesgo ya evaluado y
  descartado en la spec 001 (`html2pdf.js`: archivos más pesados, texto no seleccionable). El
  estado es información de gestión interna del independiente, no algo dirigido al cliente que
  recibe el documento.
- **Alternativas consideradas**: mostrar el estado en el PDF (por ejemplo, una marca de agua
  "Vencida") — descartada explícitamente en la clarificación de la spec, para no reabrir el
  contrato de contenido del PDF ya cerrado en la spec 001.

## 6. Vista por defecto al abrir la app

- **Decisión**: `js/app.js` cambia su vista inicial de `"cotizacion"` a `"inicio"` (FR-001); el
  resto del mecanismo de navegación (mostrar/ocultar secciones, sin recargar la página) no cambia
  respecto a la spec 001.
- **Rationale (negocio)**: es literalmente lo que pide FR-001 ("al acceder a la raíz... MUST
  presentar la página de inicio... sin pasos intermedios"); no hay alternativa razonable que no
  sea cambiar el valor por defecto.

## 7. Cómo pasar el filtro de estado de Inicio al listado de Cotizaciones

- **Decisión**: `js/app.js` extiende su función de navegación a `mostrarVista(nombre, opciones)`,
  donde `opciones` es un objeto simple (por ejemplo `{ filtroEstado: "Enviada" }`) que se reenvía
  tal cual al `alEntrar(opciones)` de la vista destino. `js/vistas/inicio.js` llama
  `mostrarVista('cotizacion', { filtroEstado: estado })` al tocar una cifra del resumen (FR-005);
  `js/vistas/cotizacion.js` aplica ese filtro al pintar el listado (FR-013) y lo descarta al
  navegar a cualquier otra vista o crear/abrir una cotización — no es un estado que se recuerde
  entre visitas.
- **Rationale (negocio)**: es la forma más simple de comunicar "qué mostrar filtrado" entre dos
  vistas que ya se comunican por un mecanismo de mostrar/ocultar en `js/app.js`, sin añadir
  enrutamiento (no hay URLs con rutas en esta app, spec 001) ni un store global nuevo que
  sincronizar y limpiar.
- **Alternativas consideradas**:
  - *Guardar el filtro activo en `localStorage`* — rechazada: el filtro es una preferencia de la
    sesión actual de navegación, no un dato del negocio; guardarlo mezclaría estado de interfaz
    efímero con los datos reales de la app (viola la separación ya usada en la spec 001).
  - *Usar el hash de la URL* (`#cotizaciones?estado=Enviada`) — rechazada por añadir un mecanismo
    de ruteo que esta app de página única nunca ha necesitado, para un beneficio (URL
    compartible) que la spec no pide.

## 8. Orden por defecto del listado de Cotizaciones

- **Decisión**: el listado, con o sin filtro de estado activo, se ordena siempre de la
  cotización más reciente a la más antigua por `numero` (FR-014). Esto ya es el comportamiento
  implementado en `js/vistas/cotizacion.js` desde la spec 001 (orden descendente por `numero`);
  esta spec solo lo confirma como requisito explícito, sin cambiar el código existente.
- **Rationale (negocio)**: es el orden más útil para un independiente que casi siempre quiere
  retomar o revisar lo más reciente primero; formalizarlo evita que una futura modificación lo
  cambie sin darse cuenta de que es una regla esperada.
- **Alternativas consideradas**: orden ascendente (más antigua primero, tipo bitácora) —
  descartada explícitamente en la clarificación de la spec.
