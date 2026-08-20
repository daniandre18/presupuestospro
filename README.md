# PresupuestosPro v0

Herramienta para que un freelancer colombiano cree cotizaciones profesionales
con su marca y las descargue en PDF, con cálculo automático de IVA (19 %) y
retención en la fuente, numeración automática AAAA-NNN y almacenamiento local
del perfil, catálogo de servicios y cotizaciones.

Al abrir la app, la primera pantalla es **Inicio**: un resumen de actividad
por estado (Borrador, Enviada, Aceptada, Rechazada, Vencida) —cada cifra es un
enlace que filtra el listado de Cotizaciones— y accesos directos a
Cotizaciones, Clientes, Catálogo y Perfil. Una navegación común, visible en
las cinco pantallas, permite moverse entre secciones sin usar el botón atrás
del navegador y sin perder los datos que se estuvieran escribiendo.

Ver la especificación completa en
[specs/001-cotizaciones-pdf-colombia/spec.md](specs/001-cotizaciones-pdf-colombia/spec.md)
(cotizaciones y cálculos) y
[specs/002-index-rediseno-visual/spec.md](specs/002-index-rediseno-visual/spec.md)
(Inicio, navegación común y rediseño visual).

## Requisitos

- Un navegador moderno (Chrome, Safari, Firefox o Edge), de escritorio o móvil.
- Node.js, **solo** si se quieren correr las pruebas automáticas de cálculo
  (opcional para usar la app).

No hay base de datos, servidor propio, variables de entorno ni claves que
configurar: es una aplicación de archivos estáticos (HTML, CSS y JavaScript
nativo), sin build step.

## Ejecutar en local

```bash
npx serve .
```

Abrir la dirección que muestre la consola (normalmente `http://localhost:3000`).

> Se usa un servidor local en vez de abrir `index.html` con doble clic porque
> el navegador restringe los módulos JavaScript y el almacenamiento local
> cuando la página se abre como archivo suelto.

## Correr las pruebas (opcional)

```bash
npm test
```

Cubren las fórmulas de dinero (base gravable, IVA, retención, total), la
numeración automática AAAA-NNN y el estado visible de una cotización
(Vencida nunca pisa un resultado final como Aceptada o Rechazada) — los
puntos del producto donde un error es invisible en pantalla y caro. El resto
de la funcionalidad se verifica a mano siguiendo
[specs/001-cotizaciones-pdf-colombia/quickstart.md](specs/001-cotizaciones-pdf-colombia/quickstart.md)
y [specs/002-index-rediseno-visual/quickstart.md](specs/002-index-rediseno-visual/quickstart.md).

## Publicar

Al no haber backend, publicar es subir los archivos a un hosting estático
(Netlify, Vercel, Cloudflare Pages o GitHub Pages), con el comando de build
vacío y el directorio de publicación en la raíz del proyecto. El resultado es
una URL con HTTPS que el independiente puede abrir desde su celular.

## Estructura

```text
index.html          # Página única (inicio, perfil, catálogos y cotización)
css/estilos.css      # Estilos mobile-first — tokens de diseño en :root
js/
├── app.js           # Arranque y navegación entre las cinco vistas
├── almacenamiento.js # Lectura/escritura en localStorage
├── calculos.js       # Base gravable, IVA, retención, total (puro)
├── numeracion.js      # Consecutivo AAAA-NNN (puro)
├── estado.js          # Estado visible, conteo y filtro por estado (puro)
├── pdf.js            # Generación del PDF (jsPDF + AutoTable)
└── vistas/            # Inicio, perfil, catálogo de servicios, catálogo de clientes, cotización
tests/                # Pruebas de calculos.js, numeracion.js y estado.js (node --test)
```

## Datos

Todo se guarda en el `localStorage` del navegador del independiente: perfil,
catálogo de servicios, catálogo de clientes y cotizaciones. No hay nube ni
sincronización entre dispositivos (ver "Fuera de Alcance" en la spec).
