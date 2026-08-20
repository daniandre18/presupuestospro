/* Vista del perfil de marca del independiente (FR-001).
   Se completa una sola vez y sus datos salen solos en todos los PDF. */

import { leerPerfil, guardarPerfil, validarLogo } from '../almacenamiento.js';
import { mostrarAviso, avisarSiFalloGuardado } from '../app.js';

let el = {};
let logoActual = null;

function cargar() {
  const perfil = leerPerfil();
  logoActual = perfil?.logoBase64 || null;

  el.nombre.value = perfil?.nombreORazonSocial || '';
  el.tipoDocumento.value = perfil?.tipoDocumento || 'NIT';
  el.numeroDocumento.value = perfil?.numeroDocumento || '';
  el.telefono.value = perfil?.telefono || '';
  el.correo.value = perfil?.correo || '';

  pintarLogo();
}

function pintarLogo() {
  el.logoPrevia.hidden = !logoActual;
  el.botonQuitarLogo.hidden = !logoActual;
  if (logoActual) el.logoPrevia.src = logoActual;
}

/** Solo PNG o JPG de máximo 2 MB; si no cumple, se rechaza con aviso (FR-001). */
function elegirLogo(archivo) {
  if (!archivo) return;

  const lector = new FileReader();
  lector.onload = () => {
    const revision = validarLogo(lector.result);
    if (!revision.ok) {
      mostrarAviso(revision.mensaje);
      el.logo.value = '';
      return;
    }

    logoActual = lector.result;
    pintarLogo();
    mostrarAviso('Logo cargado. Guarda el perfil para conservarlo.', 'ok');
  };
  lector.onerror = () => mostrarAviso('No se pudo leer el archivo del logo.');
  lector.readAsDataURL(archivo);
}

function quitarLogo() {
  logoActual = null;
  el.logo.value = '';
  pintarLogo();
  mostrarAviso('Logo quitado. Guarda el perfil para aplicar el cambio.', 'ok');
}

function guardar(evento) {
  evento.preventDefault();

  const nombre = el.nombre.value.trim();
  const numeroDocumento = el.numeroDocumento.value.trim();

  if (!nombre) {
    mostrarAviso('Escribe tu nombre o razón social.');
    return;
  }
  if (!numeroDocumento) {
    mostrarAviso('Escribe tu número de documento.');
    return;
  }

  const perfil = {
    nombreORazonSocial: nombre,
    tipoDocumento: el.tipoDocumento.value,
    numeroDocumento,
    telefono: el.telefono.value.trim(),
    correo: el.correo.value.trim(),
    logoBase64: logoActual || ''
  };

  const resultado = guardarPerfil(perfil);
  if (avisarSiFalloGuardado(resultado)) return;

  mostrarAviso('Perfil guardado. Tus cotizaciones saldrán con estos datos.', 'ok');
}

export function iniciar() {
  el = {
    formulario: document.getElementById('form-perfil'),
    nombre: document.getElementById('perfil-nombre'),
    tipoDocumento: document.getElementById('perfil-tipo-documento'),
    numeroDocumento: document.getElementById('perfil-numero-documento'),
    telefono: document.getElementById('perfil-telefono'),
    correo: document.getElementById('perfil-correo'),
    logo: document.getElementById('perfil-logo'),
    logoPrevia: document.getElementById('perfil-logo-previa'),
    botonQuitarLogo: document.getElementById('btn-quitar-logo')
  };

  el.formulario.addEventListener('submit', guardar);
  el.logo.addEventListener('change', () => elegirLogo(el.logo.files[0]));
  el.botonQuitarLogo.addEventListener('click', quitarLogo);

  cargar();
}

export function alEntrar() {
  cargar();
}
