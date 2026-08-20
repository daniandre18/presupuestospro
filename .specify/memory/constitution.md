<!--
Sync Impact Report
- Version change: 1.0.0 → 2.0.0
- Rationale: MAJOR bump. Principle II redefined incompatibly: market/locale
  changed from español (España) to español (Colombia, es-CO) and currency
  changed from euro (€) to peso colombiano (COP), per explicit user request.
- Principles modified:
  - II. Idioma y mercado: español (España) y euro → Idioma y mercado: español
    (Colombia) y peso colombiano
- Sections modified: Restricciones del Producto (idioma es-ES → es-CO,
  moneda € → COP)
- Added sections: none
- Removed sections: none
- Templates requiring follow-up: none checked automatically by this command
  (dependent templates/commands read this file at runtime and are out of
  scope for this update per the command's scope guard).
- Deferred TODOs: none
-->

# PresupuestosPro Constitution

## Core Principles

### I. Simplicidad ante todo
Ante dos soluciones que resuelven el mismo problema, se elige siempre la más
simple. Este es un producto en versión 1: no se añade complejidad pensando en
necesidades futuras hipotéticas. Cada decisión técnica o de producto debe
poder justificarse por una necesidad presente, no por una posible necesidad
más adelante.

**Razón**: la complejidad anticipada retrasa la entrega de la v1 y multiplica
el trabajo de mantenimiento sin beneficio comprobado.

### II. Idioma y mercado: español (Colombia) y peso colombiano
Todo el producto — interfaz, mensajes, documentos generados y comunicaciones
— se construye en español de Colombia (es-CO). La moneda del producto es el
peso colombiano (COP). No se contempla ni se implementa soporte multi-idioma
ni multi-moneda en esta versión.

**Razón**: el público objetivo es freelancers en el mercado colombiano;
soportar otros idiomas o monedas sin que exista esa necesidad es alcance
innecesario.

### III. Cero alcance fantasma
NO se implementa ninguna funcionalidad que no esté escrita en la spec
vigente. Si durante el desarrollo surge una idea nueva o una mejora, se
propone y se documenta para su evaluación posterior; no se construye sobre la
marcha.

**Razón**: mantiene el alcance predecible, evita trabajo no solicitado y
protege el principio de simplicidad (I).

### IV. Verificable por una persona no técnica
Cada criterio de éxito o de aceptación de una funcionalidad debe poder
comprobarse usando la aplicación — navegando, haciendo clic, revisando el
resultado — sin necesidad de leer código ni consultar a un desarrollador.

**Razón**: garantiza que las specs sean claras y que cualquier persona del
proyecto pueda confirmar que algo funciona como se pidió.

### V. Datos del usuario con respeto
Solo se solicitan al usuario los datos imprescindibles para generar el
presupuesto. No se introducen claves, tokens ni secretos directamente en el
código fuente.

**Razón**: minimizar los datos recogidos reduce riesgo y complejidad; los
secretos en código son una fuente común de filtraciones de seguridad.

## Restricciones del Producto

- Idioma: español de Colombia (es-CO) en toda la interfaz y en los documentos
  generados.
- Moneda: peso colombiano (COP), con formato numérico y de fecha acorde a
  es-CO.
- Formato de salida: los presupuestos se generan como documentos PDF.

## Flujo de Trabajo

- Ninguna funcionalidad se implementa sin estar antes escrita en la spec
  (principio III). Las ideas que surjan fuera de la spec se registran como
  propuestas para una futura revisión, no se construyen.
- Los criterios de aceptación de cada funcionalidad se redactan de forma que
  una persona no técnica pueda verificarlos usando la app (principio IV).
- Antes de añadir una nueva capacidad o dependencia, se evalúa primero si
  existe una solución más simple que cumpla el mismo objetivo (principio I).

## Governance

Esta constitution prevalece sobre cualquier otra práctica, plantilla o
convención del proyecto que entre en conflicto con ella.

**Enmiendas**: cualquier cambio a este documento debe registrarse por
escrito, indicando qué principio o sección cambia y por qué. El número de
versión se actualiza según versionado semántico:
- MAJOR: eliminación o redefinición incompatible de un principio existente.
- MINOR: incorporación de un nuevo principio o sección, o ampliación
  sustancial de una guía existente.
- PATCH: aclaraciones, correcciones de redacción o cambios no semánticos.

**Cumplimiento**: toda spec, plan o revisión de código debe verificar que no
contradice los principios de este documento. Cualquier complejidad o
funcionalidad fuera de spec debe justificarse explícitamente o eliminarse.

**Versión**: 2.0.0 | **Ratificada**: 2026-08-19 | **Última enmienda**: 2026-08-19
