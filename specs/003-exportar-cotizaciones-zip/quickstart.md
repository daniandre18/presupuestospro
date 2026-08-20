# Quickstart: cómo validar la exportación en .zip de PresupuestosPro

Guía para comprobar, sin leer código, que esta funcionalidad hace lo que pide la spec 003. Se
apoya en el mismo entorno de las specs 001 y 002 (sin instalación adicional).

## Requisitos previos

Los mismos de
[specs/001-cotizaciones-pdf-colombia/quickstart.md](../001-cotizaciones-pdf-colombia/quickstart.md):
un navegador moderno y, opcionalmente, Node.js para correr las pruebas automáticas. Además, un
programa para descomprimir `.zip` (el propio sistema operativo trae uno).

## Ejecutar la app en local

```bash
npx serve .
```

## Correr las pruebas de exportación (opcional)

```bash
node --test tests/exportar.test.js
```

Cubre `nombreArchivoSeguro` (ver [contracts/exportar.md](./contracts/exportar.md)), incluido el
caso crítico de la barra "/". Las pruebas de las specs anteriores
(`tests/calculos.test.js`, `tests/numeracion.test.js`, `tests/estado.test.js`) siguen sin cambios:
`npm test` corre las cuatro.

## Validación end-to-end

### 1. Exportar tres cotizaciones en un solo .zip (US1, FR-001 a FR-004, SC-001, SC-002)

1. Crear tres cotizaciones con clientes distintos (por ejemplo, "Estudio García").
2. Ir a la sección Cotizaciones y pulsar "Exportar todo (.zip)".
3. **Esperado**: se descarga un único archivo `presupuestospro-copia-{fecha de hoy}.zip`.
4. Descomprimirlo: **esperado** tres archivos PDF, nombrados "número - cliente.pdf" (por ejemplo,
   "2026-001 - Estudio García.pdf").
5. Abrir uno de esos PDF y compararlo con el que se descarga individualmente para esa misma
   cotización desde su editor: **esperado** los mismos datos, líneas e importes en pesos
   colombianos.

### 2. Sin cotizaciones, aviso y sin descarga (US1 escenario 5, FR-012, SC-003)

1. Con una instalación sin ninguna cotización creada, pulsar "Exportar todo (.zip)".
2. **Esperado**: un aviso indicando que no hay nada que exportar; ningún archivo se descarga.

### 3. El archivo de datos incluye todo lo necesario para restaurar (US2, FR-008, FR-009, SC-006)

1. Configurar el perfil (con logo), dar de alta al menos un servicio y un cliente en el catálogo,
   y tener varias cotizaciones creadas.
2. Exportar y descomprimir el .zip.
3. **Esperado**: además de los PDF, un archivo de datos (JSON) que contiene el perfil, el
   catálogo de servicios, el catálogo de clientes y las cotizaciones — la misma información que
   la app tiene guardada en ese momento (comparar visualmente los valores clave: nombre del
   perfil, nombres de servicios y clientes, números de cotización).
4. Repetir sin perfil ni catálogos configurados: **esperado** el archivo de datos se genera
   igual, mostrando esas partes vacías, sin error.

### 4. Cliente con un nombre difícil no rompe el .zip (US3 escenario 1, FR-005, FR-006, SC-004)

1. Crear una cotización para un cliente llamado "Diseño/Web S.A.S.".
2. Exportar y descomprimir el .zip.
3. **Esperado**: el .zip se descarga y descomprime sin errores; el PDF de esa cotización aparece
   como un archivo suelto (no dentro de una subcarpeta inesperada), con un nombre válido que
   sigue identificando el número y el cliente (por ejemplo, "2026-004 - Diseño-Web S.A.S.pdf").

### 5. Muchas cotizaciones: se ve que está trabajando (US3 escenario 2, FR-013, SC-005)

1. Crear 50 o más cotizaciones (o simular datos de prueba equivalentes).
2. Pulsar "Exportar todo (.zip)".
3. **Esperado**: aparece de inmediato una indicación de que la exportación está en curso; la
   pantalla no da la impresión de estar congelada mientras se genera el archivo.
4. **Esperado**: al terminar, el .zip descargado contiene un PDF por cada una de las cotizaciones
   creadas.

### 6. Exportar no cambia nada (FR-010, SC-007)

1. Antes de exportar, anotar mentalmente (o revisar) los datos del perfil, los catálogos y las
   cotizaciones.
2. Exportar.
3. **Esperado**: perfil, catálogos y cotizaciones se ven exactamente igual que antes de exportar;
   ninguna cotización cambió de número, de estado ni de contenido.
