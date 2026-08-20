/* Catálogo de servicios (FR-002): plantillas reutilizables para no reescribir
   lo mismo en cada cotización. Editar o eliminar un servicio nunca toca las
   cotizaciones ya creadas, porque estas guardan una copia de la línea. */

import { leerServicios, guardarServicio, eliminarServicio, nuevoId } from '../almacenamiento.js';
import { formatearMoneda } from '../calculos.js';
import { mostrarAviso, avisarSiFalloGuardado } from '../app.js';

let el = {};

function pintarLista() {
  const servicios = leerServicios();

  el.lista.innerHTML = '';
  el.vacio.hidden = servicios.length > 0;

  for (const servicio of servicios) {
    const item = document.createElement('li');
    item.className = 'lista__item';

    const datos = document.createElement('div');
    datos.className = 'lista__datos';

    const titulo = document.createElement('div');
    titulo.className = 'lista__titulo';
    titulo.textContent = servicio.nombre;

    const detalle = document.createElement('div');
    detalle.className = 'lista__detalle';
    detalle.textContent = formatearMoneda(servicio.precioPorDefecto);

    datos.append(titulo, detalle);

    const editar = document.createElement('button');
    editar.type = 'button';
    editar.className = 'boton';
    editar.textContent = 'Editar';
    editar.addEventListener('click', () => cargarEnFormulario(servicio));

    const borrar = document.createElement('button');
    borrar.type = 'button';
    borrar.className = 'boton boton--peligro';
    borrar.textContent = 'Eliminar';
    borrar.addEventListener('click', () => borrarServicio(servicio));

    item.append(datos, editar, borrar);
    el.lista.append(item);
  }
}

function cargarEnFormulario(servicio) {
  el.id.value = servicio.id;
  el.nombre.value = servicio.nombre;
  el.precio.value = servicio.precioPorDefecto;
  el.cancelar.hidden = false;
  el.nombre.focus();
}

function limpiarFormulario() {
  el.id.value = '';
  el.nombre.value = '';
  el.precio.value = '';
  el.cancelar.hidden = true;
}

function guardar(evento) {
  evento.preventDefault();

  const nombre = el.nombre.value.trim();
  const precio = Math.round(Number(el.precio.value));

  if (!nombre) {
    mostrarAviso('Escribe el nombre del servicio.');
    return;
  }
  // Mismo criterio que una línea de cotización: nada de cero ni negativos (FR-002).
  if (!Number.isFinite(precio) || precio <= 0) {
    mostrarAviso('El precio por defecto debe ser un valor en pesos mayor que cero.');
    return;
  }

  const servicio = {
    id: el.id.value || nuevoId(),
    nombre,
    precioPorDefecto: precio
  };

  const resultado = guardarServicio(servicio);
  if (avisarSiFalloGuardado(resultado)) return;

  limpiarFormulario();
  pintarLista();
  mostrarAviso('Servicio guardado.', 'ok');
}

function borrarServicio(servicio) {
  const confirmado = window.confirm(
    `¿Eliminar "${servicio.nombre}" del catálogo? Las cotizaciones ya creadas no cambian.`
  );
  if (!confirmado) return;

  const resultado = eliminarServicio(servicio.id);
  if (avisarSiFalloGuardado(resultado)) return;

  if (el.id.value === servicio.id) limpiarFormulario();
  pintarLista();
  mostrarAviso('Servicio eliminado del catálogo.', 'ok');
}

export function iniciar() {
  el = {
    formulario: document.getElementById('form-servicio'),
    id: document.getElementById('servicio-id'),
    nombre: document.getElementById('servicio-nombre'),
    precio: document.getElementById('servicio-precio'),
    cancelar: document.getElementById('btn-cancelar-servicio'),
    lista: document.getElementById('lista-servicios'),
    vacio: document.getElementById('servicios-vacio')
  };

  el.formulario.addEventListener('submit', guardar);
  el.cancelar.addEventListener('click', limpiarFormulario);

  pintarLista();
}

export function alEntrar() {
  pintarLista();
}
