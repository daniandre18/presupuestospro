# Quickstart: cómo validar el Inicio y el rediseño visual de PresupuestosPro

Guía para comprobar, sin leer código, que esta funcionalidad hace lo que pide la spec 002. Se
apoya en el mismo entorno de la spec 001 (sin instalación adicional).

## Requisitos previos

Los mismos de
[specs/001-cotizaciones-pdf-colombia/quickstart.md](../001-cotizaciones-pdf-colombia/quickstart.md):
un navegador moderno y, opcionalmente, Node.js para correr las pruebas automáticas.

## Ejecutar la app en local

```bash
npx serve .
```

Abrir la dirección que muestre la consola. Como antes, no se abre `index.html` con doble clic
(módulos y `localStorage` no funcionan bien como archivo suelto).

## Correr las pruebas de estado (opcional)

```bash
node --test tests/estado.test.js
```

Cubre `estadoVisible`, `contarPorEstado` y `filtrarPorEstado` (ver
[contracts/estado.md](./contracts/estado.md)). Las pruebas de dinero y numeración de la spec 001
(`tests/calculos.test.js`, `tests/numeracion.test.js`) siguen sin cambios y deben seguir en
verde: `npm test` corre las tres.

## Validación end-to-end

### 1. La raíz de la app abre en Inicio (US1, FR-001, SC-001)

1. Abrir la URL publicada (o local) sin ninguna ruta adicional.
2. **Esperado**: la primera pantalla es Inicio, con accesos a Cotizaciones, Clientes, Catálogo y
   Perfil, cada uno alcanzable con un toque.

### 2. El resumen de actividad coincide con la realidad (US1, FR-003, FR-004, SC-003, SC-004)

1. Sin ninguna cotización creada, abrir Inicio.
2. **Esperado**: un mensaje que invita a crear la primera cotización — sin ceros ni tablas vacías.
3. Crear tres cotizaciones: una sin tocar su estado (queda Borrador), otra cambiada a mano a
   "Enviada", y otra cambiada a "Aceptada".
4. Volver a Inicio.
5. **Esperado**: el resumen muestra Borrador: 1, Enviada: 1, Aceptada: 1, Rechazada: 0, Vencida: 0,
   Total: 3 — coincidiendo exactamente con lo que muestra el listado de Cotizaciones.

### 3. Vencida no pisa un resultado final (FR-011)

1. Crear una cotización y, con las herramientas del navegador o simplemente esperando, situarse
   en un momento posterior a su fecha de validez (30 días después de la emisión) sin cambiarle el
   estado.
2. **Esperado**: se muestra como **Vencida** en el listado y en el resumen.
3. Repetir con una cotización vencida que el independiente ya marcó como "Aceptada" o
   "Rechazada".
4. **Esperado**: sigue mostrando Aceptada/Rechazada, nunca Vencida.

### 4. Tocar el resumen filtra el listado (US1 escenario 6, FR-005, FR-013, SC-005)

1. Con al menos una cotización en cada uno de dos estados distintos (por ejemplo, 2 en Borrador y
   1 en Enviada), abrir Inicio y tocar la cifra de "Borrador".
2. **Esperado**: se llega al listado de Cotizaciones mostrando únicamente las 2 cotizaciones en
   Borrador, sin las demás.
3. Volver a Inicio y tocar un estado sin ninguna cotización (por ejemplo, "Rechazada: 0").
4. **Esperado**: el listado se abre filtrado y vacío, con el mismo mensaje de "sin cotizaciones"
   que ya usa la sección — nunca un error.

### 5. El listado siempre ordena de la más reciente a la más antigua (FR-014)

1. Con al menos tres cotizaciones creadas, abrir el listado de Cotizaciones sin ningún filtro.
2. **Esperado**: aparecen ordenadas de la más reciente (número más alto) a la más antigua.
3. Repetir llegando al listado con un filtro de estado activo (paso 4 anterior).
4. **Esperado**: dentro del filtro, el mismo orden de más reciente a más antigua.

### 6. Navegación común, sin botón atrás (US2, FR-006, FR-007, FR-008, SC-002)

1. Desde cualquiera de las cinco pantallas (Inicio, Cotizaciones, Clientes, Catálogo, Perfil),
   usar la navegación visible para ir a cada una de las otras cuatro.
2. **Esperado**: se llega sin usar el botón atrás del navegador, y la sección activa está
   señalada visualmente en la navegación.
3. Escribir datos en una cotización sin guardarla manualmente (el guardado es automático, spec
   001), navegar a otra sección y volver.
4. **Esperado**: los datos siguen ahí, sin pérdida.

### 7. Identidad visual consistente (US3, FR-015 a FR-019)

1. Recorrer las cinco pantallas.
2. **Esperado**: misma tipografía, misma paleta de colores, mismo espaciado y el mismo estilo de
   títulos, tablas, formularios y bloques de totales en todas.
3. Abrir una cotización con desglose de totales.
4. **Esperado**: el **Total a pagar** se distingue claramente como el dato más destacado, por
   encima de Base Gravable, IVA y retención.

### 8. Estados distinguibles sin depender del color (US3, FR-020, FR-021, SC-006, SC-012)

1. Crear cotizaciones en varios estados (Borrador, Enviada, Aceptada, Rechazada, y una Vencida).
2. **Esperado**: cada una muestra un distintivo con su nombre en texto, con colores diferentes
   entre sí.
3. Imprimir la pantalla del listado en blanco y negro (o simular con las herramientas de
   accesibilidad del navegador, p. ej. "escala de grises").
4. **Esperado**: los cinco estados se siguen distinguiendo por su texto, sin depender del color.

### 9. Mobile-first en las cinco pantallas (FR-022, SC-007)

1. Abrir la app en un celular (o achicar la ventana del navegador a ~360 px de ancho).
2. **Esperado**: las cinco pantallas, incluida Inicio, se usan completas sin hacer zoom ni
   desplazar la página en horizontal.

### 10. El PDF combina con la identidad visual, con el mismo contenido y sin mostrar el estado (US4, FR-024, FR-025, FR-026, SC-008, SC-009)

1. Descargar el PDF de una cotización creada antes del rediseño (o crear una nueva con los mismos
   datos) y comparar sus importes con lo que muestra la pantalla.
2. **Esperado**: mismos importes, mismo número de cotización, misma fecha — ningún dato cambia
   (ver [contracts/diseno.md](./contracts/diseno.md), sección "Contenido del PDF").
3. **Esperado**: la tipografía y los colores del PDF combinan con los de la app, y el Total a
   pagar se identifica en menos de 5 segundos.
4. Cambiar el estado de esa cotización (por ejemplo, a "Enviada") y volver a descargar el PDF.
5. **Esperado**: el documento no muestra el estado en ninguna parte — ni etiqueta ni marca de
   agua; el estado es solo para uso interno del independiente en la aplicación.
6. Imprimir o previsualizar el PDF en blanco y negro.
7. **Esperado**: la tabla y el desglose siguen siendo legibles.

### 11. Nada se rompe de la spec 001 (FR-027, FR-028, FR-029, SC-010)

1. Abrir una instalación con datos creados antes del rediseño (perfil, catálogos, cotizaciones).
2. **Esperado**: todo sigue disponible, sin tener que volver a escribir nada; las cotizaciones sin
   `estado` guardado se muestran como Borrador (o Vencida, si ya pasó su fecha de validez).
3. Repetir el escenario de referencia de la spec 001 (líneas de $1.500.000 y $500.000, retención
   10 %) y comprobar que el total sigue siendo exactamente $2.180.000.
