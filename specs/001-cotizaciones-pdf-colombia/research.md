# Research: Cotizaciones en PDF para Freelancers Colombianos (PresupuestosPro v0)

La spec no dejó ninguna incógnita marcada como "NEEDS CLARIFICATION" (las clarificaciones ya se
resolvieron en la sección Clarifications del spec). Este documento registra las decisiones
técnicas necesarias para pasar de la spec a un diseño concreto, priorizando en cada una la opción
más simple que cumple el requisito — según pidió explícitamente el usuario al lanzar este plan.

## 1. Arquitectura general: ¿app estática o backend propio?

- **Decisión**: Aplicación 100% del lado del navegador (frontend puro). Sin servidor de
  aplicación, sin API propia, sin base de datos de servidor.
- **Rationale (negocio)**: La spec excluye explícitamente cuentas de usuario, contraseñas y
  almacenamiento en la nube (sección "Fuera de Alcance"). Un backend solo tendría sentido si
  hubiera que compartir datos entre dispositivos o usuarios, lo cual no está pedido. Construir un
  backend igual sería trabajo, costo de hosting y superficie de mantenimiento que nadie va a usar
  en la v1. Además, sin backend, publicar la app es literalmente subir archivos a un hosting
  gratuito — no hay que aprovisionar servidores ni gestionar caídas de un servicio propio.
- **Alternativas consideradas**: App con backend (Node/Express + base de datos) para "dejar
  crecer" el producto a futuro (multi-dispositivo, cuentas). Rechazada por violar el principio de
  constitución "Cero alcance fantasma": no se construye para necesidades hipotéticas, solo para
  lo que la spec pide hoy.

## 2. Almacenamiento de datos

- **Decisión**: `localStorage` del navegador, con los datos serializados en JSON bajo claves con
  prefijo `presupuestospro:` (`presupuestospro:perfil`, `presupuestospro:servicios`,
  `presupuestospro:clientes`, `presupuestospro:cotizaciones`).
- **Rationale (negocio)**: El volumen de datos de un freelancer (un perfil, unas decenas de
  servicios/clientes, sus cotizaciones) es pequeño y cabe cómodo en el límite típico de 5-10 MB
  por dominio que ofrecen los navegadores. `localStorage` es una API síncrona y directa (leer y
  escribir es una línea de código), lo que evita la complejidad de manejar promesas, versiones de
  esquema y transacciones que trae `IndexedDB` — complejidad que aquí no se traduce en ningún
  beneficio real para el usuario.
- **Alternativas consideradas**: `IndexedDB` (más potente pero más compleja de programar, pensada
  para volúmenes de datos mucho mayores); backend con base de datos (descartado en la decisión
  #1).

## 3. Generación del PDF

- **Decisión**: jsPDF + el plugin jsPDF-AutoTable, cargados por CDN, para construir el documento
  directamente (texto, tabla de líneas, totales) sin pasar por una imagen renderizada del HTML.
- **Rationale (negocio)**: El PDF es el producto final que el independiente le envía a su
  cliente, así que debe verse profesional: texto nítido (no una foto borrosa de la pantalla),
  archivo liviano para enviar por WhatsApp o correo, y generado al instante incluso en un celular
  de gama media. jsPDF + AutoTable construye el documento como texto real, cumpliendo eso sin
  necesitar ningún servicio externo de conversión.
- **Alternativas consideradas**: `html2pdf.js` (toma una "foto" del HTML y la convierte en PDF) —
  más fácil de maquetar visualmente, pero genera archivos más pesados, texto no seleccionable, y
  es más lento en celulares porque renderiza una imagen antes de convertirla; un servicio de
  generación de PDF en un servidor propio — reintroduce la necesidad de un backend, rechazada en
  la decisión #1.

## 4. Framework de interfaz y build step

- **Decisión**: HTML, CSS y JavaScript nativo (módulos ES), sin framework (React/Vue/Angular) ni
  herramienta de build (Vite/Webpack). Los archivos se sirven tal cual.
- **Rationale (negocio)**: Esta app tiene pocas pantallas tipo formulario (perfil, catálogos,
  cotización) sin la complejidad de navegación o de estado compartido que justificaría un
  framework. Evitar un build step significa que "publicar" es copiar archivos, sin paso de
  compilación que pueda fallar, y sin que el equipo tenga que instalar ni mantener un pipeline de
  build. Es la opción que más rápido llega a producción y la que menos piezas tiene para
  romperse.
- **Alternativas consideradas**: Vite + framework ligero (Preact/Alpine.js) — daría mejor
  ergonomía de desarrollo a cambio de un paso de build y dependencias adicionales; se descarta
  porque el beneficio no compensa la complejidad extra para el tamaño de esta app.

## 5. Publicación / hosting

- **Decisión**: Cualquier hosting de archivos estáticos (recomendado: Netlify o Vercel, por
  desplegar en un clic conectando el repositorio; también sirve GitHub Pages o Cloudflare Pages).
- **Rationale (negocio)**: Al no requerir servidor ni base de datos, cualquiera de estas opciones
  publica la app en minutos, de forma gratuita en el nivel básico, con HTTPS automático (necesario
  para que el navegador permita `localStorage` de forma confiable) y con buen rendimiento desde
  Colombia gracias a sus redes de distribución global.
- **Alternativas consideradas**: Servidor propio (VPS) — implica pagar y mantener un servidor
  para servir archivos que no lo necesitan; se descarta por no aportar nada frente a un hosting
  estático gratuito.

## 6. Estrategia de pruebas

- **Decisión**: Pruebas unitarias con el test runner integrado de Node (`node --test`) solo sobre
  las funciones de cálculo de dinero (`calculos.js`) y de numeración (`numeracion.js`). El resto
  se valida manualmente contra los Acceptance Scenarios de la spec.
- **Rationale (negocio)**: Un error en el cálculo de IVA o retención le cuesta plata real al
  independiente o a su cliente — es el único punto donde vale la pena invertir en pruebas
  automáticas (ver SC-002: los totales deben coincidir en el 100% de los casos). El resto de la
  app son flujos de formulario que, por el principio de constitución "Verificable por una persona
  no técnica", ya están pensados para comprobarse a mano navegando la app — añadir un framework de
  pruebas de interfaz (Playwright/Cypress) sería infraestructura que la spec no pide.
- **Alternativas consideradas**: Framework de pruebas end-to-end (Playwright) — descartado por
  ahora como sobre-ingeniería para una v1; Jest/Vitest para las pruebas unitarias — descartado
  porque el test runner de Node ya viene incluido, sin instalar nada nuevo.

## 7. Diseño mobile-first

- **Decisión**: Una sola hoja de estilos con enfoque mobile-first (diseño de una columna, botones
  y campos grandes para el dedo, y `@media` queries que amplían el layout en pantallas más
  grandes), sin librería de componentes UI.
- **Rationale (negocio)**: Muchos freelancers van a crear o revisar una cotización desde el
  celular, a veces frente al cliente. La app debe sentirse cómoda ahí primero; diseñar primero
  para escritorio y "encoger" después suele producir botones pequeños y tablas que no caben en la
  pantalla. Partir de mobile evita ese problema desde el diseño, sin necesitar una librería de
  componentes que añadiría peso y tiempo de carga.
- **Alternativas consideradas**: Librería CSS (Bootstrap/Tailwind vía CDN) — puede acelerar el
  desarrollo visual, pero añade peso de carga y convenciones propias que no son necesarias para el
  número de pantallas de esta v1; se deja como opción a revisar si el desarrollo visual resulta
  más lento de lo esperado, no como decisión de este plan.

## 8. Formato de moneda y fecha (es-CO)

- **Decisión**: Usar las utilidades nativas del navegador (`Intl.NumberFormat('es-CO', {style:
  'currency', currency: 'COP', maximumFractionDigits: 0})` e `Intl.DateTimeFormat('es-CO')`) para
  mostrar montos y fechas.
- **Rationale (negocio)**: El navegador ya sabe formatear pesos colombianos y fechas en español
  correctamente (separador de miles con punto, sin decimales); usar esa capacidad nativa evita
  añadir una librería de formato de fechas/moneda solo para reinventar algo que ya existe.
- **Alternativas consideradas**: Librería de fechas (date-fns/dayjs) — innecesaria para el único
  cálculo de fecha que pide la spec (fecha de emisión + 30 días de validez).

## 9. Redondeo de montos

- **Decisión**: Redondeo matemático estándar al peso entero (0,5 hacia arriba), aplicado por
  separado a IVA, retención y total, tal como indica la spec (Assumptions).
- **Rationale (negocio)**: Es exactamente el método de redondeo que la spec pide y el que produce
  los totales de referencia (p. ej. $2.180.000 con retención del 10 %); usar cualquier otro
  método (redondeo bancario, truncado) daría resultados distintos a los que el independiente y su
  cliente esperan ver.
- **Alternativas consideradas**: Ninguna — la spec ya fija el método; no hay decisión de negocio
  pendiente aquí, solo implementarlo tal cual.

## 10. Manejo del logo del independiente

- **Decisión**: El logo (PNG o JPG, máx. 2 MB) se convierte a base64 en el navegador al subirlo y
  se guarda como parte del perfil en `localStorage`; se valida tipo y tamaño antes de aceptarlo.
- **Rationale (negocio)**: Guardar el logo junto con el resto del perfil, en el mismo mecanismo de
  almacenamiento simple, evita manejar un sistema de archivos o un servicio de subida de imágenes
  aparte — que otra vez requeriría un backend. El límite de 2 MB que ya exige la spec deja margen
  suficiente dentro del límite de `localStorage` del navegador.
- **Alternativas consideradas**: Subir el logo a un servicio de almacenamiento en la nube (p. ej.
  S3) — reintroduce backend/infraestructura externa, rechazado por la decisión #1 y por estar
  fuera de alcance ("Sin almacenamiento en la nube").

## Resultado

Todas las incógnitas técnicas quedan resueltas sin dejar ningún "NEEDS CLARIFICATION" pendiente.
El diseño resultante (Fase 1) puede proceder sobre esta base.
