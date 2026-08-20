/* Vista de cotizaciones: listado, editor de una cotización y descarga del PDF.

   El editor guarda automáticamente cada cambio: el independiente nunca tiene que
   acordarse de pulsar "guardar", y si el navegador rechaza la escritura se le
   avisa en pantalla (FR-013). */

import {
  leerCotizaciones,
  guardarCotizacion,
  leerServicios,
  leerClientes,
  guardarCliente,
  leerPerfil,
  nuevoId
} from '../almacenamiento.js';
import { calcularImporteLinea, calcularTotales, tarifaRetencionValida, formatearMoneda, formatearFecha, formatearCantidad } from '../calculos.js';
import { siguienteNumero } from '../numeracion.js';
import { generarPdf } from '../pdf.js';
import { mostrarAviso, avisarSiFalloGuardado } from '../app.js';
import { estadoGuardado, estadoVisible, filtrarPorEstado } from '../estado.js';
import { exportarTodo } from '../exportar.js';

const DIAS_VALIDEZ = 30; // FR-009

let cotizacionActual = null;
let filtroEstado = null; // parámetro de navegación efímero, nunca se guarda (FR-013)
let el = {};

/* ---------- Fechas ---------- */

function aISO(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

function sumarDias(fechaISO, dias) {
  const [anio, mes, dia] = fechaISO.split('-').map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  fecha.setDate(fecha.getDate() + dias);
  return aISO(fecha);
}

/* ---------- Guardado ---------- */

/** Recalcula los totales y guarda; conserva id y número (FR-010). */
function persistir() {
  if (!cotizacionActual) return;

  Object.assign(cotizacionActual, calcularTotales(cotizacionActual));
  const resultado = guardarCotizacion(cotizacionActual);
  avisarSiFalloGuardado(resultado);
  pintarTotales();
}

/* ---------- Listado ---------- */

function pintarListado() {
  const todas = leerCotizaciones();
  const fuente = filtroEstado ? filtrarPorEstado(todas, filtroEstado, new Date()) : todas;
  // FR-014: siempre de la más reciente a la más antigua, con o sin filtro activo.
  const cotizaciones = fuente.slice().sort((a, b) => String(b.numero).localeCompare(String(a.numero)));

  el.filtroActivo.hidden = !filtroEstado;
  if (filtroEstado) el.filtroActivoTexto.textContent = `Mostrando: ${filtroEstado}`;

  el.lista.innerHTML = '';
  el.listadoVacio.hidden = cotizaciones.length > 0;

  for (const cotizacion of cotizaciones) {
    const item = document.createElement('li');
    item.className = 'lista__item';

    const datos = document.createElement('div');
    datos.className = 'lista__datos';

    const encabezado = document.createElement('div');
    encabezado.className = 'lista__encabezado';

    const titulo = document.createElement('div');
    titulo.className = 'lista__titulo';
    titulo.textContent = `${cotizacion.numero} · ${cotizacion.cliente?.nombreORazonSocial || 'Sin cliente'}`;

    const estado = estadoVisible(cotizacion, new Date());
    const badge = document.createElement('span');
    badge.className = `badge-estado badge-estado--${estado.toLowerCase()}`;
    badge.textContent = estado;

    encabezado.append(titulo, badge);

    const detalle = document.createElement('div');
    detalle.className = 'lista__detalle';
    const totales = calcularTotales(cotizacion);
    detalle.textContent =
      `Emitida el ${formatearFecha(cotizacion.fechaEmision)} · ` +
      `${cotizacion.lineas?.length || 0} línea(s) · Total ${formatearMoneda(totales.total)}`;

    datos.append(encabezado, detalle);

    const abrir = document.createElement('button');
    abrir.type = 'button';
    abrir.className = 'boton';
    abrir.textContent = 'Abrir';
    abrir.addEventListener('click', () => abrirCotizacion(cotizacion.id));

    item.append(datos, abrir);
    el.lista.append(item);
  }
}

function mostrarListado() {
  cotizacionActual = null;
  el.editor.hidden = true;
  el.listado.hidden = false;
  pintarListado();
}

/* ---------- Editor ---------- */

function nuevaCotizacion() {
  const fechaEmision = aISO(new Date());

  cotizacionActual = {
    id: nuevoId(),
    numero: siguienteNumero(leerCotizaciones(), new Date()),
    fechaEmision,
    fechaValidez: sumarDias(fechaEmision, DIAS_VALIDEZ),
    cliente: { nombreORazonSocial: '', tipoPersoneria: 'Persona Jurídica', telefono: '', correo: '' },
    lineas: [],
    retencionActivada: false,
    tarifaRetencion: 10,
    baseGravable: 0,
    iva: 0,
    retencion: 0,
    total: 0
  };

  filtroEstado = null; // crear una cotización descarta el filtro activo (FR-013)
  persistir();
  abrirEditor();
}

function abrirCotizacion(id) {
  const cotizacion = leerCotizaciones().find((c) => c.id === id);
  if (!cotizacion) {
    mostrarAviso('No se encontró esa cotización.');
    return;
  }

  cotizacionActual = cotizacion;
  if (!Array.isArray(cotizacionActual.lineas)) cotizacionActual.lineas = [];
  filtroEstado = null; // abrir una cotización descarta el filtro activo (FR-013)
  abrirEditor();
}

function abrirEditor() {
  el.listado.hidden = true;
  el.editor.hidden = false;
  pintarEditor();
  window.scrollTo({ top: 0 });
}

function pintarEditor() {
  const c = cotizacionActual;

  el.numero.textContent = `Cotización ${c.numero}`;
  el.fechaEmision.textContent = formatearFecha(c.fechaEmision);
  el.fechaValidez.textContent = formatearFecha(c.fechaValidez);

  el.clienteNombre.value = c.cliente?.nombreORazonSocial || '';
  el.clientePersoneria.value = c.cliente?.tipoPersoneria || 'Persona Jurídica';
  el.clienteTelefono.value = c.cliente?.telefono || '';
  el.clienteCorreo.value = c.cliente?.correo || '';
  el.clienteCatalogo.value = '';

  el.estado.value = estadoGuardado(c);
  pintarEstadoBadge();

  el.retencionActivada.checked = c.retencionActivada === true;
  el.retencionTarifa.value = c.tarifaRetencion ?? 10;

  refrescarCatalogos();
  pintarLineas();
  pintarRetencion();
  pintarTotales();
}

/* ---------- Líneas ---------- */

function pintarLineas() {
  const lineas = cotizacionActual.lineas;
  el.lineas.innerHTML = '';
  el.lineasVacio.hidden = lineas.length > 0;

  lineas.forEach((linea, indice) => {
    const fila = document.createElement('tr');

    fila.append(
      celdaEntrada('text', linea.descripcion, indice, 'descripcion'),
      celdaEntrada('number', linea.cantidad, indice, 'cantidad'),
      celdaEntrada('number', linea.precioUnitario, indice, 'precioUnitario')
    );

    const importe = document.createElement('td');
    importe.className = 'celda-importe';
    importe.textContent = formatearMoneda(calcularImporteLinea(linea));
    fila.append(importe);

    const acciones = document.createElement('td');
    const eliminar = document.createElement('button');
    eliminar.type = 'button';
    eliminar.className = 'boton boton--peligro';
    eliminar.textContent = 'Eliminar';
    eliminar.setAttribute('aria-label', `Eliminar la línea ${linea.descripcion || indice + 1}`);
    eliminar.addEventListener('click', () => eliminarLinea(indice));
    acciones.append(eliminar);
    fila.append(acciones);

    el.lineas.append(fila);
  });
}

function celdaEntrada(tipo, valor, indice, campo) {
  const celda = document.createElement('td');
  const entrada = document.createElement('input');
  entrada.type = tipo;
  entrada.value = valor ?? '';

  if (campo === 'cantidad') {
    entrada.min = '0.01';
    entrada.step = '0.01';
    entrada.inputMode = 'decimal';
  }
  if (campo === 'precioUnitario') {
    entrada.min = '1';
    entrada.step = '1';
    entrada.inputMode = 'numeric';
  }

  entrada.setAttribute('aria-label', `${campo} de la línea ${indice + 1}`);
  entrada.addEventListener('change', () => editarLinea(indice, campo, entrada.value));
  celda.append(entrada);
  return celda;
}

function agregarLinea(descripcion, cantidad, precioUnitario) {
  const revision = revisarLinea(descripcion, cantidad, precioUnitario);
  if (!revision.ok) {
    mostrarAviso(revision.mensaje);
    return false;
  }

  cotizacionActual.lineas.push({
    descripcion: revision.descripcion,
    cantidad: revision.cantidad,
    precioUnitario: revision.precioUnitario,
    importe: calcularImporteLinea(revision)
  });

  persistir();
  pintarLineas();
  return true;
}

/** Cantidad y precio deben ser mayores que cero; la cantidad admite 2 decimales (FR-005). */
function revisarLinea(descripcion, cantidad, precioUnitario) {
  const texto = String(descripcion ?? '').trim();
  if (!texto) {
    return { ok: false, mensaje: 'Escribe una descripción para la línea.' };
  }

  const cantidadNumero = Math.round(Number(cantidad) * 100) / 100;
  if (!Number.isFinite(cantidadNumero) || cantidadNumero <= 0) {
    return { ok: false, mensaje: 'La cantidad debe ser mayor que cero (admite hasta 2 decimales).' };
  }

  const precioNumero = Math.round(Number(precioUnitario));
  if (!Number.isFinite(precioNumero) || precioNumero <= 0) {
    return { ok: false, mensaje: 'El precio unitario debe ser un valor en pesos mayor que cero.' };
  }

  return { ok: true, descripcion: texto, cantidad: cantidadNumero, precioUnitario: precioNumero };
}

function editarLinea(indice, campo, valor) {
  const linea = cotizacionActual.lineas[indice];
  if (!linea) return;

  const propuesta = { ...linea, [campo]: valor };
  const revision = revisarLinea(propuesta.descripcion, propuesta.cantidad, propuesta.precioUnitario);

  if (!revision.ok) {
    mostrarAviso(revision.mensaje);
    pintarLineas(); // devuelve el valor anterior a la pantalla
    return;
  }

  linea.descripcion = revision.descripcion;
  linea.cantidad = revision.cantidad;
  linea.precioUnitario = revision.precioUnitario;
  linea.importe = calcularImporteLinea(linea);

  persistir();
  pintarLineas();
}

function eliminarLinea(indice) {
  cotizacionActual.lineas.splice(indice, 1);
  persistir();
  pintarLineas();
}

/* ---------- Cliente ---------- */

function actualizarCliente() {
  cotizacionActual.cliente = {
    ...cotizacionActual.cliente,
    nombreORazonSocial: el.clienteNombre.value.trim(),
    tipoPersoneria: el.clientePersoneria.value,
    telefono: el.clienteTelefono.value.trim(),
    correo: el.clienteCorreo.value.trim()
  };

  persistir();
  pintarRetencion();
  recordarClienteEnCatalogo();
}

/** Un cliente escrito a mano queda guardado en el catálogo para la siguiente
   cotización (US4). Si ya existe uno con ese mismo nombre no se toca: el
   catálogo se edita en su propia pantalla, no desde aquí. */
function recordarClienteEnCatalogo() {
  const cliente = cotizacionActual.cliente;
  const nombre = cliente?.nombreORazonSocial;
  if (!nombre) return;

  const yaExiste = leerClientes().some(
    (c) => c.nombreORazonSocial.trim().toLowerCase() === nombre.trim().toLowerCase()
  );
  if (yaExiste) return;

  const resultado = guardarCliente({
    id: nuevoId(),
    nombreORazonSocial: nombre,
    tipoPersoneria: cliente.tipoPersoneria,
    telefono: cliente.telefono || '',
    correo: cliente.correo || ''
  });
  avisarSiFalloGuardado(resultado);
  refrescarCatalogos();
}

/** Elegir un cliente del catálogo copia sus datos dentro de la cotización
   (FR-004): a partir de ahí la cotización es independiente del catálogo. */
function elegirClienteDelCatalogo(id) {
  if (!id) return;

  const cliente = leerClientes().find((c) => c.id === id);
  if (!cliente) return;

  cotizacionActual.cliente = {
    nombreORazonSocial: cliente.nombreORazonSocial,
    tipoPersoneria: cliente.tipoPersoneria,
    telefono: cliente.telefono || '',
    correo: cliente.correo || ''
  };

  el.clienteNombre.value = cotizacionActual.cliente.nombreORazonSocial;
  el.clientePersoneria.value = cotizacionActual.cliente.tipoPersoneria;
  el.clienteTelefono.value = cotizacionActual.cliente.telefono;
  el.clienteCorreo.value = cotizacionActual.cliente.correo;

  persistir();
  pintarRetencion();
}

/** Añade una línea copiando descripción y precio del catálogo de servicios;
   la copia queda editable dentro de la cotización (FR-005). */
function agregarLineaDesdeCatalogo(id) {
  if (!id) {
    mostrarAviso('Elige un servicio del catálogo.');
    return;
  }

  const servicio = leerServicios().find((s) => s.id === id);
  if (!servicio) {
    mostrarAviso('Ese servicio ya no está en el catálogo.');
    return;
  }

  agregarLinea(servicio.nombre, 1, servicio.precioPorDefecto);
}

/* ---------- Estado de la cotización ---------- */

/** El independiente cambia el estado libremente entre los cuatro valores
   guardables, en cualquier momento y sin restricciones de transición,
   siempre desde el editor (FR-009, FR-010). */
function cambiarEstado() {
  cotizacionActual.estado = el.estado.value;
  persistir();
  pintarEstadoBadge();
}

/** El badge muestra el estado visible (FR-020): puede ser "Vencida" aunque el
   selector siga mostrando el valor guardado (Borrador o Enviada), ya que
   Vencida no es un valor guardable (FR-011). */
function pintarEstadoBadge() {
  const estado = estadoVisible(cotizacionActual, new Date());
  el.estadoBadge.className = `badge-estado badge-estado--${estado.toLowerCase()}`;
  el.estadoBadge.textContent = estado;
}

/* ---------- Retención en la fuente ---------- */

function pintarRetencion() {
  const esPersonaNatural = cotizacionActual.cliente?.tipoPersoneria === 'Persona Natural';

  // El tipo de cliente manda sobre el interruptor (FR-007): a una Persona Natural
  // no se le practica retención, así que el control se deshabilita.
  el.retencionActivada.disabled = esPersonaNatural;
  el.retencionTarifa.disabled = esPersonaNatural || !cotizacionActual.retencionActivada;
  el.retencionNota.hidden = !esPersonaNatural;
  el.retencionAtajos
    .querySelectorAll('button')
    .forEach((boton) => (boton.disabled = esPersonaNatural || !cotizacionActual.retencionActivada));
}

function cambiarRetencionActivada() {
  if (!el.retencionActivada.checked) {
    cotizacionActual.retencionActivada = false;
    persistir();
    pintarRetencion();
    return;
  }

  // Solo se activa con una tarifa con sentido comercial: 0 < tarifa ≤ 100 (FR-006).
  if (!tarifaRetencionValida(el.retencionTarifa.value)) {
    el.retencionActivada.checked = false;
    cotizacionActual.retencionActivada = false;
    mostrarAviso('La tarifa de retención debe ser mayor que 0 % y no mayor que 100 %.');
    persistir();
    pintarRetencion();
    return;
  }

  cotizacionActual.retencionActivada = true;
  cotizacionActual.tarifaRetencion = Number(el.retencionTarifa.value);
  persistir();
  pintarRetencion();
}

function cambiarTarifa(valor) {
  if (!tarifaRetencionValida(valor)) {
    mostrarAviso('La tarifa de retención debe ser mayor que 0 % y no mayor que 100 %.');
    el.retencionActivada.checked = false;
    cotizacionActual.retencionActivada = false;
    el.retencionTarifa.value = cotizacionActual.tarifaRetencion ?? 10;
    persistir();
    pintarRetencion();
    return;
  }

  cotizacionActual.tarifaRetencion = Number(valor);
  el.retencionTarifa.value = cotizacionActual.tarifaRetencion;
  persistir();
}

/* ---------- Totales ---------- */

function pintarTotales() {
  const totales = calcularTotales(cotizacionActual);

  el.base.textContent = formatearMoneda(totales.baseGravable);
  el.iva.textContent = formatearMoneda(totales.iva);
  el.total.textContent = formatearMoneda(totales.total);

  const aplica = totales.retencion > 0;
  el.filaRetencion.hidden = !aplica;
  el.retencionEtiqueta.textContent = aplica
    ? `Retención en la fuente (${formatearCantidad(cotizacionActual.tarifaRetencion)} %)`
    : 'Retención en la fuente';
  el.retencion.textContent = `−${formatearMoneda(totales.retencion)}`;
}

/* ---------- Catálogos (US3 y US4) ---------- */

function refrescarCatalogos() {
  rellenarSelector(el.clienteCatalogo, '— Escribir a mano —', leerClientes(), (c) => c.nombreORazonSocial);
  rellenarSelector(el.servicioCatalogo, '— Elegir un servicio —', leerServicios(), (s) => s.nombre);
}

function rellenarSelector(selector, textoVacio, elementos, etiquetaDe) {
  const seleccionado = selector.value;
  selector.innerHTML = '';

  const vacio = document.createElement('option');
  vacio.value = '';
  vacio.textContent = textoVacio;
  selector.append(vacio);

  for (const elemento of elementos) {
    const opcion = document.createElement('option');
    opcion.value = elemento.id;
    opcion.textContent = etiquetaDe(elemento);
    selector.append(opcion);
  }

  selector.value = elementos.some((e) => e.id === seleccionado) ? seleccionado : '';
}

/* ---------- Ciclo de vida de la vista ---------- */

export function iniciar() {
  el = {
    listado: document.getElementById('cot-listado'),
    lista: document.getElementById('lista-cotizaciones'),
    listadoVacio: document.getElementById('cot-listado-vacio'),
    exportandoAviso: document.getElementById('exportando-aviso'),
    filtroActivo: document.getElementById('cot-filtro-activo'),
    filtroActivoTexto: document.getElementById('cot-filtro-activo-texto'),
    editor: document.getElementById('cot-editor'),
    numero: document.getElementById('cot-numero'),
    fechaEmision: document.getElementById('cot-fecha-emision'),
    fechaValidez: document.getElementById('cot-fecha-validez'),
    estado: document.getElementById('cot-estado'),
    estadoBadge: document.getElementById('cot-estado-badge'),
    clienteCatalogo: document.getElementById('cot-cliente-catalogo'),
    clienteNombre: document.getElementById('cot-cliente-nombre'),
    clientePersoneria: document.getElementById('cot-cliente-personeria'),
    clienteTelefono: document.getElementById('cot-cliente-telefono'),
    clienteCorreo: document.getElementById('cot-cliente-correo'),
    servicioCatalogo: document.getElementById('cot-servicio-catalogo'),
    lineas: document.getElementById('cot-lineas'),
    lineasVacio: document.getElementById('cot-lineas-vacio'),
    retencionActivada: document.getElementById('cot-retencion-activada'),
    retencionTarifa: document.getElementById('cot-retencion-tarifa'),
    retencionNota: document.getElementById('cot-retencion-nota'),
    retencionAtajos: document.getElementById('cot-retencion-atajos'),
    base: document.getElementById('cot-base'),
    iva: document.getElementById('cot-iva'),
    retencion: document.getElementById('cot-retencion'),
    filaRetencion: document.getElementById('cot-fila-retencion'),
    retencionEtiqueta: document.getElementById('cot-retencion-etiqueta'),
    total: document.getElementById('cot-total'),
    nuevaDescripcion: document.getElementById('linea-descripcion'),
    nuevaCantidad: document.getElementById('linea-cantidad'),
    nuevoPrecio: document.getElementById('linea-precio')
  };

  document.getElementById('btn-nueva-cotizacion').addEventListener('click', nuevaCotizacion);
  document.getElementById('btn-exportar-todo').addEventListener('click', () => {
    exportarTodo({
      alEmpezar: () => { el.exportandoAviso.hidden = false; },
      alTerminar: () => { el.exportandoAviso.hidden = true; }
    });
  });
  document.getElementById('btn-volver-listado').addEventListener('click', mostrarListado);
  document.getElementById('btn-limpiar-filtro').addEventListener('click', () => {
    filtroEstado = null;
    pintarListado();
  });

  el.estado.addEventListener('change', cambiarEstado);

  for (const campo of [el.clienteNombre, el.clientePersoneria, el.clienteTelefono, el.clienteCorreo]) {
    campo.addEventListener('change', actualizarCliente);
  }

  el.clienteCatalogo.addEventListener('change', () => elegirClienteDelCatalogo(el.clienteCatalogo.value));

  document.getElementById('btn-agregar-servicio').addEventListener('click', () => {
    agregarLineaDesdeCatalogo(el.servicioCatalogo.value);
  });

  document.getElementById('btn-agregar-linea').addEventListener('click', () => {
    const agregada = agregarLinea(
      el.nuevaDescripcion.value,
      el.nuevaCantidad.value,
      el.nuevoPrecio.value
    );
    if (agregada) {
      el.nuevaDescripcion.value = '';
      el.nuevaCantidad.value = '1';
      el.nuevoPrecio.value = '';
      el.nuevaDescripcion.focus();
    }
  });

  el.retencionActivada.addEventListener('change', cambiarRetencionActivada);
  el.retencionTarifa.addEventListener('change', () => cambiarTarifa(el.retencionTarifa.value));

  el.retencionAtajos.querySelectorAll('button').forEach((boton) => {
    boton.addEventListener('click', () => cambiarTarifa(boton.dataset.tarifa));
  });

  document.getElementById('btn-descargar-pdf').addEventListener('click', () => {
    persistir();
    generarPdf(cotizacionActual, leerPerfil());
  });

  mostrarListado();
}

export function alEntrar(opciones) {
  // Un enlace del resumen de Inicio trae un filtro explícito: siempre lleva al
  // listado filtrado, aunque hubiera una cotización abierta (FR-005, FR-013).
  if (opciones && Object.prototype.hasOwnProperty.call(opciones, 'filtroEstado')) {
    filtroEstado = opciones.filtroEstado;
    mostrarListado();
    return;
  }

  // Cualquier otra forma de llegar a esta vista descarta el filtro: es un
  // parámetro de navegación efímero, no se recuerda entre visitas (FR-013).
  filtroEstado = null;
  if (cotizacionActual) refrescarCatalogos();
  else pintarListado();
}
