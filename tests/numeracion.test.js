/* Pruebas de la numeración consecutiva AAAA-NNN — FR-008, SC-004.
   Un número repetido o saltado se detecta tarde y mal, por eso se prueba aquí. */

import test from 'node:test';
import assert from 'node:assert/strict';

import { siguienteNumero } from '../js/numeracion.js';

test('Primera cotización del año → AAAA-001', () => {
  assert.equal(siguienteNumero([], new Date(2026, 0, 15)), '2026-001');
});

test('Con 2026-001 existente → 2026-002', () => {
  const existentes = [{ numero: '2026-001' }];
  assert.equal(siguienteNumero(existentes, new Date(2026, 5, 1)), '2026-002');
});

test('Tres cotizaciones seguidas → 001, 002, 003 sin repetir ni saltar', () => {
  const hoy = new Date(2026, 7, 19);
  const existentes = [];

  for (const esperado of ['2026-001', '2026-002', '2026-003']) {
    const numero = siguienteNumero(existentes, hoy);
    assert.equal(numero, esperado);
    existentes.push({ numero });
  }
});

test('El contador se reinicia en 001 al cambiar el año calendario', () => {
  const existentes = [{ numero: '2025-001' }, { numero: '2025-002' }, { numero: '2025-003' }];
  assert.equal(siguienteNumero(existentes, new Date(2026, 0, 1)), '2026-001');
});

test('Las cotizaciones de otros años se ignoran al calcular el consecutivo', () => {
  const existentes = [
    { numero: '2024-050' },
    { numero: '2025-120' },
    { numero: '2026-002' },
    { numero: '2027-001' }
  ];
  assert.equal(siguienteNumero(existentes, new Date(2026, 10, 30)), '2026-003');
});

test('Toma el NNN más alto del año, aunque el arreglo esté desordenado', () => {
  const existentes = [{ numero: '2026-003' }, { numero: '2026-001' }, { numero: '2026-002' }];
  assert.equal(siguienteNumero(existentes, new Date(2026, 3, 3)), '2026-004');
});

test('El consecutivo siempre usa tres dígitos con ceros a la izquierda', () => {
  assert.equal(siguienteNumero([{ numero: '2026-008' }], new Date(2026, 3, 3)), '2026-009');
  assert.equal(siguienteNumero([{ numero: '2026-099' }], new Date(2026, 3, 3)), '2026-100');
});

test('Números con formato inesperado no rompen el cálculo', () => {
  const existentes = [{ numero: 'sin-formato' }, { numero: '' }, {}, { numero: '2026-004' }];
  assert.equal(siguienteNumero(existentes, new Date(2026, 3, 3)), '2026-005');
});
