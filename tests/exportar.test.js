/* Pruebas de nombreArchivoSeguro — contracts/exportar.md, FR-005, FR-006.
   La barra "/" es el caso crítico: una librería de zip la interpretaría como
   separador de carpetas si no se sanitiza antes de nombrar el archivo. */

import test from 'node:test';
import assert from 'node:assert/strict';

import { nombreArchivoSeguro } from '../js/nombreArchivo.js';

test('nombre normal, sin caracteres conflictivos, no cambia', () => {
  assert.equal(nombreArchivoSeguro('Estudio García'), 'Estudio García');
});

test('la barra "/" se reemplaza por un guion (caso crítico)', () => {
  assert.equal(nombreArchivoSeguro('Diseño/Web S.A.S.'), 'Diseño-Web S.A.S.');
});

test('cadena vacía devuelve "Sin cliente"', () => {
  assert.equal(nombreArchivoSeguro(''), 'Sin cliente');
});

test('cadena solo con espacios devuelve "Sin cliente"', () => {
  assert.equal(nombreArchivoSeguro('   '), 'Sin cliente');
});

test('null o undefined devuelven "Sin cliente"', () => {
  assert.equal(nombreArchivoSeguro(null), 'Sin cliente');
  assert.equal(nombreArchivoSeguro(undefined), 'Sin cliente');
});

test('todos los caracteres conflictivos se reemplazan por un guion', () => {
  assert.equal(nombreArchivoSeguro('A/B\\C:D*E?F"G<H>I|J'), 'A-B-C-D-E-F-G-H-I-J');
});
