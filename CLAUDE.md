# CLAUDE.md — Memoria técnica de PresupuestosPro

## Qué es

Aplicación web estática (sin backend) para que freelancers colombianos creen cotizaciones profesionales en PDF con cálculo automático de IVA y retención en la fuente.

## Stack y decisiones técnicas

- **Frontend puro**: HTML5 + CSS3 + JavaScript ES2022+ (módulos nativos del navegador)
- **Sin framework, sin bundler, sin build step** — se sirve tal cual desde hosting estático
- **PDF**: jsPDF + jsPDF-AutoTable vía CDN (única dependencia externa)
- **Compresión .zip**: JSZip vía CDN — misma convención que jsPDF, para exportar varios archivos en un solo descargable ([003])
- **Persistencia**: `localStorage` (4 claves `presupuestospro:*`); sin backend, sin base de datos
- **Estilos**: CSS nativo con variables en `:root` (paleta, tipografía, espaciado); mobile-first
- **Navegación**: SPA casera — vistas mostradas/ocultadas por `js/app.js`, sin router externo
- **Idioma / moneda**: español de Colombia (es-CO) / COP sin decimales — no hay multi-idioma ni multi-moneda
- **Tests**: `node --test` (runner nativo de Node, sin librerías extra)

## Arranque local

```bash
# Abrir la app — basta un servidor de archivos estáticos:
npx serve .          # o: python3 -m http.server

# Ejecutar tests:
npm test             # → node --test "tests/*.test.js"
```

## Convenciones

- Lógica pura (sin DOM) en módulos propios (`calculos.js`, `numeracion.js`, `estado.js`, `nombreArchivo.js`) → testeables con `node --test`
- Un módulo puro nunca debe importar `app.js` ni nada que lo importe transitivamente (p. ej. `pdf.js`): `app.js` llama a `document.addEventListener` al cargarse, lo que revienta `node --test` sin un navegador ([003])
- Para reutilizar la construcción de un artefacto en más de un flujo (descarga individual vs. exportación masiva), separar "construir" de "guardar/descargar" en funciones distintas, para que ambos caminos ejecuten literalmente el mismo código y no puedan divergir (p. ej. `construirDocumentoPdf` vs. `generarPdf`) ([003])
- En un bucle que hace trabajo pesado y síncrono sobre varios elementos (p. ej. generar N PDF), ceder el control al navegador entre iteración e iteración (`await new Promise(r => setTimeout(r, 0))`) para que un indicador de progreso se pinte de verdad ([003])
- Vistas (con DOM) en `js/vistas/` — un archivo por sección de la app
- Una sola hoja de estilos (`css/estilos.css`); cambios de diseño van en variables `:root`
- No se añade funcionalidad que no esté en la spec vigente (principio III de la constitución)
- Commits en español; branches con prefijo numérico de spec (`001-…`, `002-…`, `003-…`)

---

Las reglas de producto viven en .specify/memory/constitution.md y el estado del producto en specs/README.md.
