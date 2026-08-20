/* Vista de Inicio: punto de entrada de la app, con accesos a las cuatro
   secciones y el resumen de actividad tocable (FR-001 a FR-005). */

import { leerCotizaciones } from '../almacenamiento.js';
import { ESTADOS, contarPorEstado } from '../estado.js';
import { mostrarVista } from '../app.js';

const SECCIONES = [
  { vista: 'cotizacion', etiqueta: 'Cotizaciones' },
  { vista: 'clientes', etiqueta: 'Clientes' },
  { vista: 'servicios', etiqueta: 'Catálogo' },
  { vista: 'perfil', etiqueta: 'Perfil' }
];

let el = {};

/* ---------- Accesos directos (FR-002) ---------- */

function pintarAccesos() {
  el.accesos.innerHTML = '';

  for (const { vista, etiqueta } of SECCIONES) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'boton inicio-accesos__boton';
    boton.textContent = etiqueta;
    boton.addEventListener('click', () => mostrarVista(vista));
    el.accesos.append(boton);
  }
}

/* ---------- Resumen de actividad (FR-003, FR-004, FR-005) ---------- */

const ETIQUETA_ESTADO = {
  Borrador: 'Borrador',
  Enviada: 'Enviada',
  Aceptada: 'Aceptada',
  Rechazada: 'Rechazada',
  Vencida: 'Vencida'
};

function pintarResumen() {
  const cotizaciones = leerCotizaciones();
  const conteo = contarPorEstado(cotizaciones, new Date());

  el.resumenVacio.hidden = conteo.total > 0;
  el.resumen.innerHTML = '';
  el.resumen.hidden = conteo.total === 0;

  if (conteo.total === 0) return;

  for (const estado of ESTADOS) {
    const fila = document.createElement('button');
    fila.type = 'button';
    fila.className = `inicio-resumen__fila inicio-resumen__fila--${estado.toLowerCase()}`;

    const etiqueta = document.createElement('span');
    etiqueta.textContent = ETIQUETA_ESTADO[estado];

    const cifra = document.createElement('span');
    cifra.className = 'inicio-resumen__cifra';
    cifra.textContent = String(conteo[estado]);

    fila.append(etiqueta, cifra);
    fila.setAttribute(
      'aria-label',
      `Ver cotizaciones en estado ${ETIQUETA_ESTADO[estado]}: ${conteo[estado]}`
    );
    fila.addEventListener('click', () => filtrarCotizaciones(estado));

    el.resumen.append(fila);
  }

  const total = document.createElement('p');
  total.className = 'inicio-resumen__total';
  total.textContent = `Total: ${conteo.total}`;
  el.resumen.append(total);
}

/** Tocar una cifra lleva al listado de Cotizaciones ya filtrado (FR-005). */
function filtrarCotizaciones(estado) {
  mostrarVista('cotizacion', { filtroEstado: estado });
}

/* ---------- Ciclo de vida de la vista ---------- */

export function iniciar() {
  el = {
    accesos: document.getElementById('inicio-accesos'),
    resumen: document.getElementById('inicio-resumen'),
    resumenVacio: document.getElementById('inicio-resumen-vacio')
  };

  pintarAccesos();
}

export function alEntrar() {
  pintarResumen();
}
