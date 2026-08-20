/* Módulo de estado — contracts/estado.md
   Único punto donde se decide qué estado se muestra para una cotización, cómo
   se cuentan y cómo se filtran por estado. Funciones puras: sin DOM ni
   localStorage, igual que js/calculos.js y js/numeracion.js (spec 001). */

/** Los cinco estados posibles, en el orden en que deben mostrarse. */
export const ESTADOS = ['Borrador', 'Enviada', 'Aceptada', 'Rechazada', 'Vencida'];

/** Estado guardado por el independiente; Borrador si el campo no existe (FR-009). */
export function estadoGuardado(cotizacion) {
  return cotizacion?.estado ?? 'Borrador';
}

/**
 * Estado que se muestra en pantalla (FR-011): Aceptada/Rechazada son
 * resultados finales y nunca se sobrescriben; Borrador/Enviada se muestran
 * como Vencida si la fecha de validez ya pasó.
 */
export function estadoVisible(cotizacion, fechaActual = new Date()) {
  const guardado = estadoGuardado(cotizacion);

  if (guardado === 'Aceptada' || guardado === 'Rechazada') return guardado;

  const validez = new Date(`${cotizacion.fechaValidez}T00:00:00`);
  if (fechaActual > validez) return 'Vencida';

  return guardado;
}

/** Conteo por estado visible para el resumen de Inicio (FR-003, FR-012). */
export function contarPorEstado(cotizaciones, fechaActual = new Date()) {
  const conteo = { Borrador: 0, Enviada: 0, Aceptada: 0, Rechazada: 0, Vencida: 0, total: 0 };

  for (const cotizacion of cotizaciones) {
    conteo[estadoVisible(cotizacion, fechaActual)]++;
    conteo.total++;
  }

  return conteo;
}

/** Cotizaciones cuyo estado visible coincide con `estado` (FR-013). */
export function filtrarPorEstado(cotizaciones, estado, fechaActual = new Date()) {
  return cotizaciones.filter((c) => estadoVisible(c, fechaActual) === estado);
}
