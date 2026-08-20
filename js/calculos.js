/* Módulo de cálculos — contracts/calculos.md
   Único punto del producto donde un error se traduce en dinero mal cobrado.
   Todas las funciones son puras: no leen ni escriben pantalla ni almacenamiento,
   por eso se pueden probar con `node --test` sin abrir un navegador. */

/* ---------- Formato de presentación (es-CO, COP sin decimales) ---------- */

const formatoMoneda = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0
});

const formatoFecha = new Intl.DateTimeFormat('es-CO', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric'
});

/** Monto en pesos colombianos, siempre sin decimales (FR-015). */
export function formatearMoneda(valor) {
  const numero = Number(valor);
  return formatoMoneda.format(Number.isFinite(numero) ? numero : 0);
}

/** Fecha en formato es-CO. Acepta una fecha ISO (AAAA-MM-DD) o un objeto Date. */
export function formatearFecha(fecha) {
  if (!fecha) return '';
  const valor = fecha instanceof Date ? fecha : new Date(`${fecha}T00:00:00`);
  if (Number.isNaN(valor.getTime())) return '';
  return formatoFecha.format(valor);
}

/** Cantidad con hasta 2 decimales, en formato es-CO (1,5 en vez de 1.5). */
export function formatearCantidad(cantidad) {
  const numero = Number(cantidad);
  if (!Number.isFinite(numero)) return '0';
  return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(numero);
}

/* ---------- Cálculo de dinero ---------- */

/** IVA fijo del 19 % para todo independiente en esta versión (FR-014). */
export const TASA_IVA = 0.19;

/** Redondeo matemático estándar (0,5 hacia arriba) al peso entero (FR-015).
   Se limpia antes el ruido binario de los decimales para que, por ejemplo,
   2.000.000 × 0,19 = 380000.00000000006 no arrastre un peso de más. */
function redondearPeso(valor) {
  if (!Number.isFinite(valor)) return 0;
  const limpio = Math.round(valor * 1e6) / 1e6;
  return Math.round(limpio);
}

/** ¿La tarifa de retención tiene sentido comercial? 0 < tarifa ≤ 100 (FR-006). */
export function tarifaRetencionValida(tarifa) {
  const numero = Number(tarifa);
  return Number.isFinite(numero) && numero > 0 && numero <= 100;
}

/**
 * Importe de una línea: cantidad × precio unitario, redondeado al peso entero.
 * La cantidad admite hasta 2 decimales (media jornada, 1,5 horas); el redondeo
 * aquí evita que los centavos se arrastren al resto del cálculo (FR-005).
 * Una línea con cantidad o precio no positivo no aporta importe.
 */
export function calcularImporteLinea(linea) {
  const cantidad = Number(linea?.cantidad);
  const precioUnitario = Number(linea?.precioUnitario);

  if (!Number.isFinite(cantidad) || cantidad <= 0) return 0;
  if (!Number.isFinite(precioUnitario) || precioUnitario <= 0) return 0;

  return redondearPeso(cantidad * precioUnitario);
}

/**
 * Totales de una cotización, en el orden que fija contracts/calculos.md:
 * base gravable → IVA (19 % siempre) → retención (solo Persona Jurídica y
 * activada, con tarifa válida) → total = base + IVA − retención.
 * El tipo de cliente manda sobre el interruptor de retención (FR-007).
 */
export function calcularTotales(cotizacion) {
  const lineas = Array.isArray(cotizacion?.lineas) ? cotizacion.lineas : [];

  const baseGravable = lineas.reduce((suma, linea) => suma + calcularImporteLinea(linea), 0);
  const iva = redondearPeso(baseGravable * TASA_IVA);

  const esPersonaJuridica = cotizacion?.cliente?.tipoPersoneria === 'Persona Jurídica';
  const aplicaRetencion =
    esPersonaJuridica &&
    cotizacion?.retencionActivada === true &&
    tarifaRetencionValida(cotizacion?.tarifaRetencion);

  const retencion = aplicaRetencion
    ? redondearPeso((baseGravable * Number(cotizacion.tarifaRetencion)) / 100)
    : 0;

  const total = redondearPeso(baseGravable + iva - retencion);

  return { baseGravable, iva, retencion, total };
}
