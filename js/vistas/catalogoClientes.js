/* Catálogo de clientes (FR-003): datos reutilizables entre cotizaciones.
   Editar o eliminar un cliente no altera las cotizaciones ya emitidas, que
   guardan una copia de sus datos en el momento de emitirlas. */

import { leerClientes, guardarCliente, eliminarCliente, nuevoId } from '../almacenamiento.js';
import { mostrarAviso, avisarSiFalloGuardado } from '../app.js';

let el = {};

function pintarLista() {
  const clientes = leerClientes();

  el.lista.innerHTML = '';
  el.vacio.hidden = clientes.length > 0;

  for (const cliente of clientes) {
    const item = document.createElement('li');
    item.className = 'lista__item';

    const datos = document.createElement('div');
    datos.className = 'lista__datos';

    const titulo = document.createElement('div');
    titulo.className = 'lista__titulo';
    titulo.textContent = cliente.nombreORazonSocial;

    const detalle = document.createElement('div');
    detalle.className = 'lista__detalle';
    detalle.textContent = [cliente.tipoPersoneria, cliente.telefono, cliente.correo]
      .filter(Boolean)
      .join(' · ');

    datos.append(titulo, detalle);

    const editar = document.createElement('button');
    editar.type = 'button';
    editar.className = 'boton';
    editar.textContent = 'Editar';
    editar.addEventListener('click', () => cargarEnFormulario(cliente));

    const borrar = document.createElement('button');
    borrar.type = 'button';
    borrar.className = 'boton boton--peligro';
    borrar.textContent = 'Eliminar';
    borrar.addEventListener('click', () => borrarCliente(cliente));

    item.append(datos, editar, borrar);
    el.lista.append(item);
  }
}

function cargarEnFormulario(cliente) {
  el.id.value = cliente.id;
  el.nombre.value = cliente.nombreORazonSocial;
  el.personeria.value = cliente.tipoPersoneria;
  el.telefono.value = cliente.telefono || '';
  el.correo.value = cliente.correo || '';
  el.cancelar.hidden = false;
  el.nombre.focus();
}

function limpiarFormulario() {
  el.id.value = '';
  el.nombre.value = '';
  el.personeria.value = 'Persona Jurídica';
  el.telefono.value = '';
  el.correo.value = '';
  el.cancelar.hidden = true;
}

function guardar(evento) {
  evento.preventDefault();

  const nombre = el.nombre.value.trim();
  if (!nombre) {
    mostrarAviso('Escribe el nombre o razón social del cliente.');
    return;
  }

  const cliente = {
    id: el.id.value || nuevoId(),
    nombreORazonSocial: nombre,
    tipoPersoneria: el.personeria.value,
    telefono: el.telefono.value.trim(),
    correo: el.correo.value.trim()
  };

  const resultado = guardarCliente(cliente);
  if (avisarSiFalloGuardado(resultado)) return;

  limpiarFormulario();
  pintarLista();
  mostrarAviso('Cliente guardado.', 'ok');
}

function borrarCliente(cliente) {
  const confirmado = window.confirm(
    `¿Eliminar a "${cliente.nombreORazonSocial}" del catálogo? Las cotizaciones ya creadas no cambian.`
  );
  if (!confirmado) return;

  const resultado = eliminarCliente(cliente.id);
  if (avisarSiFalloGuardado(resultado)) return;

  if (el.id.value === cliente.id) limpiarFormulario();
  pintarLista();
  mostrarAviso('Cliente eliminado del catálogo.', 'ok');
}

export function iniciar() {
  el = {
    formulario: document.getElementById('form-cliente'),
    id: document.getElementById('cliente-id'),
    nombre: document.getElementById('cliente-nombre'),
    personeria: document.getElementById('cliente-personeria'),
    telefono: document.getElementById('cliente-telefono'),
    correo: document.getElementById('cliente-correo'),
    cancelar: document.getElementById('btn-cancelar-cliente'),
    lista: document.getElementById('lista-clientes'),
    vacio: document.getElementById('clientes-vacio')
  };

  el.formulario.addEventListener('submit', guardar);
  el.cancelar.addEventListener('click', limpiarFormulario);

  pintarLista();
}

export function alEntrar() {
  pintarLista();
}
