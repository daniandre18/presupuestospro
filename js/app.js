/* Arranque de la aplicación y navegación entre las cuatro vistas.
   Al no haber backend ni recarga de página, "navegar" es mostrar una sección
   y ocultar las demás. */

import * as vistaInicio from './vistas/inicio.js';
import * as vistaCotizacion from './vistas/cotizacion.js';
import * as vistaPerfil from './vistas/perfil.js';
import * as vistaServicios from './vistas/catalogoServicios.js';
import * as vistaClientes from './vistas/catalogoClientes.js';

const VISTAS = {
  inicio: { seccion: 'vista-inicio', modulo: vistaInicio },
  cotizacion: { seccion: 'vista-cotizacion', modulo: vistaCotizacion },
  clientes: { seccion: 'vista-clientes', modulo: vistaClientes },
  servicios: { seccion: 'vista-servicios', modulo: vistaServicios },
  perfil: { seccion: 'vista-perfil', modulo: vistaPerfil }
};

let temporizadorAviso = null;

/* ---------- Avisos al independiente ----------
   Un único lugar para mostrar validaciones y, sobre todo, el aviso de guardado
   fallido: nada puede fallar en silencio dejándole creer que se guardó (FR-013). */

export function mostrarAviso(mensaje, tipo = 'error') {
  const caja = document.getElementById('aviso');
  if (!caja) return;

  caja.textContent = mensaje;
  caja.classList.toggle('aviso--ok', tipo === 'ok');
  caja.hidden = false;
  caja.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(ocultarAviso, tipo === 'ok' ? 4000 : 8000);
}

export function ocultarAviso() {
  const caja = document.getElementById('aviso');
  if (caja) caja.hidden = true;
}

/** Muestra el aviso cuando una operación de almacenamiento devuelve error (FR-013). */
export function avisarSiFalloGuardado(resultado) {
  if (resultado && resultado.ok === false) {
    mostrarAviso(resultado.mensaje);
    return true;
  }
  return false;
}

/* ---------- Navegación ---------- */

export function mostrarVista(nombre, opciones) {
  const destino = VISTAS[nombre] ? nombre : 'inicio';

  for (const [clave, vista] of Object.entries(VISTAS)) {
    const seccion = document.getElementById(vista.seccion);
    if (seccion) seccion.hidden = clave !== destino;
  }

  document.querySelectorAll('.menu__boton').forEach((boton) => {
    if (boton.dataset.vista === destino) boton.setAttribute('aria-current', 'page');
    else boton.removeAttribute('aria-current');
  });

  ocultarAviso();

  // Cada vista refresca sus datos al entrar (por ejemplo, los catálogos que
  // alimentan los selectores de la cotización, o el filtro de estado que
  // llega desde el resumen de Inicio — research.md decisión #7).
  const alEntrar = VISTAS[destino].modulo.alEntrar;
  if (typeof alEntrar === 'function') alEntrar(opciones);

  window.scrollTo({ top: 0 });
}

function iniciar() {
  document.querySelectorAll('.menu__boton').forEach((boton) => {
    boton.addEventListener('click', () => mostrarVista(boton.dataset.vista));
  });

  for (const vista of Object.values(VISTAS)) {
    if (typeof vista.modulo.iniciar === 'function') vista.modulo.iniciar();
  }

  mostrarVista('inicio');
}

document.addEventListener('DOMContentLoaded', iniciar);
