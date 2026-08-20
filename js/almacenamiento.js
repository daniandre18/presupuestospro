/* Módulo de almacenamiento — contracts/almacenamiento.md
   Ningún otro archivo toca localStorage: si mañana cambia dónde se guardan los
   datos, se cambia aquí y las pantallas no se enteran.

   Las lecturas nunca fallan: si la clave no existe todavía devuelven null (perfil)
   o un arreglo vacío (listas).
   Las escrituras nunca lanzan una excepción sin capturar: devuelven
   { ok: true } o { ok: false, mensaje } para que la vista avise al independiente
   de que su cambio NO quedó guardado (FR-013). */

export const CLAVES = {
  perfil: 'presupuestospro:perfil',
  servicios: 'presupuestospro:servicios',
  clientes: 'presupuestospro:clientes',
  cotizaciones: 'presupuestospro:cotizaciones'
};

const LOGO_MAX_BYTES = 2 * 1024 * 1024; // 2 MB (FR-001)
const LOGO_TIPOS = ['data:image/png;base64,', 'data:image/jpeg;base64,', 'data:image/jpg;base64,'];

const MENSAJE_FALLO_GUARDADO =
  'No se pudo guardar el cambio: el almacenamiento del navegador está lleno o bloqueado. ' +
  'Este cambio NO quedó guardado.';

/* ---------- Lectura / escritura de bajo nivel ---------- */

function leer(clave, valorPorDefecto) {
  try {
    const crudo = localStorage.getItem(clave);
    if (crudo === null) return valorPorDefecto;
    const valor = JSON.parse(crudo);
    return valor === null || valor === undefined ? valorPorDefecto : valor;
  } catch {
    // Dato corrupto o almacenamiento inaccesible: se trata como "todavía no hay nada",
    // nunca como un error que rompa la pantalla.
    return valorPorDefecto;
  }
}

function escribir(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
    return { ok: true };
  } catch (error) {
    // Caso típico: QuotaExceededError (espacio agotado) o modo privado del navegador.
    return { ok: false, mensaje: MENSAJE_FALLO_GUARDADO, error };
  }
}

/* ---------- Utilidades ---------- */

export function nuevoId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

/** Valida el logo del perfil: solo PNG o JPG y máximo 2 MB (FR-001). */
export function validarLogo(logoBase64) {
  if (!logoBase64) return { ok: true };

  const tipoValido = LOGO_TIPOS.some((prefijo) => logoBase64.startsWith(prefijo));
  if (!tipoValido) {
    return { ok: false, mensaje: 'El logo debe ser un archivo PNG o JPG.' };
  }

  const base64 = logoBase64.slice(logoBase64.indexOf(',') + 1);
  const relleno = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  const bytes = Math.floor((base64.length * 3) / 4) - relleno;
  if (bytes > LOGO_MAX_BYTES) {
    return { ok: false, mensaje: 'El logo no puede pesar más de 2 MB.' };
  }

  return { ok: true };
}

/* ---------- Perfil del independiente ---------- */

export function leerPerfil() {
  return leer(CLAVES.perfil, null);
}

export function guardarPerfil(perfil) {
  // Validación defensiva del logo antes de escribir, para no llenar el
  // almacenamiento del navegador con una imagen enorme (T028).
  const revision = validarLogo(perfil?.logoBase64);
  if (!revision.ok) return revision;
  return escribir(CLAVES.perfil, perfil);
}

/* ---------- Catálogo de servicios ---------- */

export function leerServicios() {
  const servicios = leer(CLAVES.servicios, []);
  return Array.isArray(servicios) ? servicios : [];
}

export function guardarServicio(servicio) {
  const servicios = leerServicios();
  const indice = servicios.findIndex((s) => s.id === servicio.id);
  if (indice >= 0) servicios[indice] = servicio;
  else servicios.push(servicio);
  return escribir(CLAVES.servicios, servicios);
}

/** Solo toca el catálogo: las líneas ya copiadas dentro de cotizaciones no se alteran. */
export function eliminarServicio(id) {
  const servicios = leerServicios().filter((s) => s.id !== id);
  return escribir(CLAVES.servicios, servicios);
}

/* ---------- Catálogo de clientes ---------- */

export function leerClientes() {
  const clientes = leer(CLAVES.clientes, []);
  return Array.isArray(clientes) ? clientes : [];
}

export function guardarCliente(cliente) {
  const clientes = leerClientes();
  const indice = clientes.findIndex((c) => c.id === cliente.id);
  if (indice >= 0) clientes[indice] = cliente;
  else clientes.push(cliente);
  return escribir(CLAVES.clientes, clientes);
}

/** Solo toca el catálogo: los datos de cliente copiados en cotizaciones no se alteran. */
export function eliminarCliente(id) {
  const clientes = leerClientes().filter((c) => c.id !== id);
  return escribir(CLAVES.clientes, clientes);
}

/* ---------- Cotizaciones ---------- */

export function leerCotizaciones() {
  const cotizaciones = leer(CLAVES.cotizaciones, []);
  return Array.isArray(cotizaciones) ? cotizaciones : [];
}

/** Nueva → se añade; existente (mismo id) → se reemplaza conservando su número (FR-010). */
export function guardarCotizacion(cotizacion) {
  const cotizaciones = leerCotizaciones();
  const indice = cotizaciones.findIndex((c) => c.id === cotizacion.id);
  if (indice >= 0) cotizaciones[indice] = cotizacion;
  else cotizaciones.push(cotizacion);
  return escribir(CLAVES.cotizaciones, cotizaciones);
}
