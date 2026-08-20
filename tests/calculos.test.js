/* Pruebas de las fórmulas de dinero — contracts/calculos.md, FR-006, FR-007, SC-002.
   Es el único punto donde un error se traduce en pesos mal cobrados. */

import test from 'node:test';
import assert from 'node:assert/strict';

import { calcularImporteLinea, calcularTotales } from '../js/calculos.js';

/** Cotización de referencia: $1.500.000 + $500.000 → base $2.000.000, IVA $380.000. */
function cotizacionDeReferencia({ tipoPersoneria, retencionActivada, tarifaRetencion }) {
  return {
    cliente: { nombreORazonSocial: 'Cliente de prueba', tipoPersoneria },
    lineas: [
      { descripcion: 'Diseño de página web', cantidad: 1, precioUnitario: 1500000 },
      { descripcion: 'Sesión de fotos de producto', cantidad: 1, precioUnitario: 500000 }
    ],
    retencionActivada,
    tarifaRetencion
  };
}

test('Persona Jurídica con retención del 10 % → total $2.180.000', () => {
  const totales = calcularTotales(
    cotizacionDeReferencia({
      tipoPersoneria: 'Persona Jurídica',
      retencionActivada: true,
      tarifaRetencion: 10
    })
  );

  assert.equal(totales.baseGravable, 2000000);
  assert.equal(totales.iva, 380000);
  assert.equal(totales.retencion, 200000);
  assert.equal(totales.total, 2180000);
});

test('Persona Jurídica con retención del 11 % → total $2.160.000', () => {
  const totales = calcularTotales(
    cotizacionDeReferencia({
      tipoPersoneria: 'Persona Jurídica',
      retencionActivada: true,
      tarifaRetencion: 11
    })
  );

  assert.equal(totales.retencion, 220000);
  assert.equal(totales.total, 2160000);
});

test('Persona Jurídica sin retención → total $2.380.000', () => {
  const totales = calcularTotales(
    cotizacionDeReferencia({
      tipoPersoneria: 'Persona Jurídica',
      retencionActivada: false,
      tarifaRetencion: 10
    })
  );

  assert.equal(totales.retencion, 0);
  assert.equal(totales.total, 2380000);
});

test('Persona Natural con retención activada por error → se ignora, total $2.380.000 (FR-007)', () => {
  const totales = calcularTotales(
    cotizacionDeReferencia({
      tipoPersoneria: 'Persona Natural',
      retencionActivada: true,
      tarifaRetencion: 10
    })
  );

  assert.equal(totales.retencion, 0);
  assert.equal(totales.total, 2380000);
});

test('El IVA, la retención y el total se redondean al peso entero (0,5 hacia arriba)', () => {
  // Base $1.001 → IVA 19 % = 190,19 → $190 ; retención 10 % = 100,1 → $100
  const totales = calcularTotales({
    cliente: { tipoPersoneria: 'Persona Jurídica' },
    lineas: [{ descripcion: 'Servicio', cantidad: 1, precioUnitario: 1001 }],
    retencionActivada: true,
    tarifaRetencion: 10
  });

  assert.equal(totales.baseGravable, 1001);
  assert.equal(totales.iva, 190);
  assert.equal(totales.retencion, 100);
  assert.equal(totales.total, 1091);
  assert.ok(Number.isInteger(totales.iva));
  assert.ok(Number.isInteger(totales.retencion));
  assert.ok(Number.isInteger(totales.total));
});

test('Medio peso se redondea hacia arriba', () => {
  // Base $10 → IVA 19 % = 1,9 → $2 ; retención 5 % = 0,5 → $1
  const totales = calcularTotales({
    cliente: { tipoPersoneria: 'Persona Jurídica' },
    lineas: [{ descripcion: 'Servicio', cantidad: 1, precioUnitario: 10 }],
    retencionActivada: true,
    tarifaRetencion: 5
  });

  assert.equal(totales.iva, 2);
  assert.equal(totales.retencion, 1);
  assert.equal(totales.total, 11);
});

test('Cotización sin líneas → todo en cero, sin error', () => {
  const totales = calcularTotales({
    cliente: { tipoPersoneria: 'Persona Jurídica' },
    lineas: [],
    retencionActivada: true,
    tarifaRetencion: 10
  });

  assert.deepEqual(totales, { baseGravable: 0, iva: 0, retencion: 0, total: 0 });
});

test('Tarifa de retención fuera del rango válido → retención 0 y total nunca negativo (FR-006)', () => {
  for (const tarifa of [0, -5, 150, Number.NaN, undefined]) {
    const totales = calcularTotales({
      cliente: { tipoPersoneria: 'Persona Jurídica' },
      lineas: [{ descripcion: 'Servicio', cantidad: 1, precioUnitario: 1000000 }],
      retencionActivada: true,
      tarifaRetencion: tarifa
    });

    assert.equal(totales.retencion, 0, `tarifa ${tarifa} debería ignorarse`);
    assert.equal(totales.total, 1190000);
    assert.ok(totales.total > 0);
  }
});

test('Tarifa del 100 % es válida (límite superior del rango)', () => {
  const totales = calcularTotales({
    cliente: { tipoPersoneria: 'Persona Jurídica' },
    lineas: [{ descripcion: 'Servicio', cantidad: 1, precioUnitario: 1000000 }],
    retencionActivada: true,
    tarifaRetencion: 100
  });

  assert.equal(totales.retencion, 1000000);
  assert.equal(totales.total, 190000);
});

test('Importe de una línea con cantidad decimal: 1,5 × $200.000 = $300.000 (FR-005)', () => {
  assert.equal(calcularImporteLinea({ cantidad: 1.5, precioUnitario: 200000 }), 300000);
});

test('El importe de la línea se redondea al peso entero', () => {
  // 1,33 × $1.001 = 1331,33 → $1.331
  assert.equal(calcularImporteLinea({ cantidad: 1.33, precioUnitario: 1001 }), 1331);
  // 0,5 × $1.001 = 500,5 → $501 (0,5 hacia arriba)
  assert.equal(calcularImporteLinea({ cantidad: 0.5, precioUnitario: 1001 }), 501);
});

test('La base gravable suma importes ya redondeados', () => {
  const totales = calcularTotales({
    cliente: { tipoPersoneria: 'Persona Natural' },
    lineas: [
      { descripcion: 'Media jornada', cantidad: 0.5, precioUnitario: 1001 },
      { descripcion: 'Hora y media', cantidad: 1.5, precioUnitario: 200000 }
    ],
    retencionActivada: false
  });

  assert.equal(totales.baseGravable, 501 + 300000);
});

test('Una línea con cantidad o precio inválido no aporta importe', () => {
  for (const linea of [
    { cantidad: 0, precioUnitario: 1000 },
    { cantidad: -1, precioUnitario: 1000 },
    { cantidad: 1, precioUnitario: 0 },
    { cantidad: 1, precioUnitario: -1000 }
  ]) {
    assert.equal(calcularImporteLinea(linea), 0);
  }
});
