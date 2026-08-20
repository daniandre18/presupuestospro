/* Pruebas del módulo de estado — contracts/estado.md, FR-011, FR-012, FR-013.
   Vencida nunca sobrescribe un resultado final (Aceptada/Rechazada), y el
   conteo/filtro del resumen de Inicio deben coincidir siempre con el listado. */

import test from 'node:test';
import assert from 'node:assert/strict';

import { ESTADOS, estadoGuardado, estadoVisible, contarPorEstado, filtrarPorEstado } from '../js/estado.js';

const HOY = new Date(2026, 7, 20); // 20 de agosto de 2026
const FUTURA = '2026-09-19'; // vigente respecto a HOY
const PASADA = '2026-07-01'; // vencida respecto a HOY

function cotizacion({ estado, fechaValidez }) {
  const c = { id: 'x', numero: '2026-001', fechaValidez };
  if (estado !== undefined) c.estado = estado;
  return c;
}

test('ESTADOS contiene los cinco estados en el orden de presentación', () => {
  assert.deepEqual(ESTADOS, ['Borrador', 'Enviada', 'Aceptada', 'Rechazada', 'Vencida']);
});

test('estadoGuardado devuelve Borrador cuando el campo no existe (FR-009)', () => {
  assert.equal(estadoGuardado(cotizacion({ fechaValidez: FUTURA })), 'Borrador');
});

test('estadoGuardado devuelve el valor guardado cuando existe', () => {
  assert.equal(estadoGuardado(cotizacion({ estado: 'Enviada', fechaValidez: FUTURA })), 'Enviada');
});

/* Casos de referencia obligatorios de contracts/estado.md */
test('estadoVisible: sin campo, vigente → Borrador', () => {
  assert.equal(estadoVisible(cotizacion({ fechaValidez: FUTURA }), HOY), 'Borrador');
});

test('estadoVisible: Borrador vencida → Vencida', () => {
  assert.equal(estadoVisible(cotizacion({ estado: 'Borrador', fechaValidez: PASADA }), HOY), 'Vencida');
});

test('estadoVisible: Enviada vencida → Vencida', () => {
  assert.equal(estadoVisible(cotizacion({ estado: 'Enviada', fechaValidez: PASADA }), HOY), 'Vencida');
});

test('estadoVisible: Aceptada vencida → Aceptada (no se sobrescribe, resultado final)', () => {
  assert.equal(estadoVisible(cotizacion({ estado: 'Aceptada', fechaValidez: PASADA }), HOY), 'Aceptada');
});

test('estadoVisible: Rechazada vencida → Rechazada (no se sobrescribe, resultado final)', () => {
  assert.equal(estadoVisible(cotizacion({ estado: 'Rechazada', fechaValidez: PASADA }), HOY), 'Rechazada');
});

test('estadoVisible: Enviada vigente → Enviada', () => {
  assert.equal(estadoVisible(cotizacion({ estado: 'Enviada', fechaValidez: FUTURA }), HOY), 'Enviada');
});

/* contarPorEstado */
test('contarPorEstado cuenta correctamente por los cinco estados y el total', () => {
  const cotizaciones = [
    cotizacion({ fechaValidez: FUTURA }), // Borrador (sin campo)
    cotizacion({ estado: 'Enviada', fechaValidez: FUTURA }),
    cotizacion({ estado: 'Aceptada', fechaValidez: PASADA }),
    cotizacion({ estado: 'Rechazada', fechaValidez: PASADA }),
    cotizacion({ estado: 'Enviada', fechaValidez: PASADA }) // Vencida
  ];

  const conteo = contarPorEstado(cotizaciones, HOY);

  assert.deepEqual(conteo, {
    Borrador: 1,
    Enviada: 1,
    Aceptada: 1,
    Rechazada: 1,
    Vencida: 1,
    total: 5
  });
});

test('contarPorEstado con arreglo vacío devuelve todo en 0 (FR-004)', () => {
  assert.deepEqual(contarPorEstado([], HOY), {
    Borrador: 0,
    Enviada: 0,
    Aceptada: 0,
    Rechazada: 0,
    Vencida: 0,
    total: 0
  });
});

test('contarPorEstado: total siempre igual a cotizaciones.length', () => {
  const cotizaciones = Array.from({ length: 7 }, () => cotizacion({ fechaValidez: FUTURA }));
  assert.equal(contarPorEstado(cotizaciones, HOY).total, cotizaciones.length);
});

/* filtrarPorEstado */
test('filtrarPorEstado devuelve solo las cotizaciones del estado pedido', () => {
  const enviada1 = cotizacion({ estado: 'Enviada', fechaValidez: FUTURA });
  const enviada2 = cotizacion({ estado: 'Enviada', fechaValidez: FUTURA });
  const borrador = cotizacion({ fechaValidez: FUTURA });

  const resultado = filtrarPorEstado([enviada1, borrador, enviada2], 'Enviada', HOY);

  assert.equal(resultado.length, 2);
  assert.ok(resultado.includes(enviada1));
  assert.ok(resultado.includes(enviada2));
});

test('filtrarPorEstado con un estado sin resultados devuelve un arreglo vacío, nunca un error', () => {
  const cotizaciones = [cotizacion({ fechaValidez: FUTURA })];
  assert.deepEqual(filtrarPorEstado(cotizaciones, 'Rechazada', HOY), []);
});

test('filtrarPorEstado usa estadoVisible, no el estado guardado (Vencida incluida)', () => {
  const vencida = cotizacion({ estado: 'Borrador', fechaValidez: PASADA });
  const vigente = cotizacion({ estado: 'Borrador', fechaValidez: FUTURA });

  assert.deepEqual(filtrarPorEstado([vencida, vigente], 'Vencida', HOY), [vencida]);
  assert.deepEqual(filtrarPorEstado([vencida, vigente], 'Borrador', HOY), [vigente]);
});
