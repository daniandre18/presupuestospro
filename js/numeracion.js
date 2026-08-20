/* Numeración automática de cotizaciones — contracts/calculos.md, FR-008.

   No existe un contador guardado aparte: el siguiente número se deduce de las
   cotizaciones que ya existen. Un contador separado habría que mantenerlo
   sincronizado a mano y sería una fuente de números repetidos o saltados. */

const FORMATO_NUMERO = /^(\d{4})-(\d{3})$/;

/**
 * siguienteNumero(cotizacionesExistentes, fechaActual) → "AAAA-NNN"
 * Toma el NNN más alto del año en curso y le suma uno; si no hay ninguna
 * cotización de ese año, empieza en 001 (el contador se reinicia cada año).
 */
export function siguienteNumero(cotizacionesExistentes, fechaActual = new Date()) {
  const anio = fechaActual.getFullYear();
  const cotizaciones = Array.isArray(cotizacionesExistentes) ? cotizacionesExistentes : [];

  let mayor = 0;
  for (const cotizacion of cotizaciones) {
    const coincidencia = FORMATO_NUMERO.exec(String(cotizacion?.numero ?? ''));
    if (!coincidencia) continue;
    if (Number(coincidencia[1]) !== anio) continue;

    const consecutivo = Number(coincidencia[2]);
    if (consecutivo > mayor) mayor = consecutivo;
  }

  return `${anio}-${String(mayor + 1).padStart(3, '0')}`;
}
