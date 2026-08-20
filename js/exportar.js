/* Exportar todas las cotizaciones en un único .zip — contracts/exportar.md.
   Reutiliza construirDocumentoPdf (js/pdf.js) para que un PDF dentro del .zip
   nunca pueda divergir del que se descarga de forma individual (research.md
   decisión #2). Solo lee datos, nunca escribe (FR-010). */

import { leerCotizaciones, leerPerfil, leerServicios, leerClientes } from './almacenamiento.js';
import { construirDocumentoPdf } from './pdf.js';
import { mostrarAviso } from './app.js';
import { nombreArchivoSeguro } from './nombreArchivo.js';

/** Fecha de hoy en formato AAAA-MM-DD, para el nombre del .zip (FR-007). */
function fechaDeHoy() {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

/** Cede el control al navegador antes de seguir, para que un indicador de
   progreso se pinte de verdad con volúmenes grandes (research.md decisión #4,
   FR-013). */
function cederControl() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/**
 * exportarTodo({ alEmpezar, alTerminar } = {}) → descarga
 * "presupuestospro-copia-AAAA-MM-DD.zip".
 * Sin cotizaciones no se genera nada y se avisa en pantalla (FR-012).
 */
export async function exportarTodo({ alEmpezar, alTerminar } = {}) {
  const cotizaciones = leerCotizaciones();

  if (cotizaciones.length === 0) {
    mostrarAviso('No hay ninguna cotización para exportar.');
    return false;
  }

  if (!window.JSZip) {
    mostrarAviso('No se pudo cargar el generador de .zip. Revisa tu conexión e inténtalo de nuevo.');
    return false;
  }

  if (typeof alEmpezar === 'function') alEmpezar();

  try {
    const perfil = leerPerfil();
    const zip = new window.JSZip();

    for (const cotizacion of cotizaciones) {
      // Una cotización sin líneas no tiene PDF que generar, igual que en la
      // descarga individual (spec 001, FR-011); sigue en el archivo de datos.
      if (!Array.isArray(cotizacion.lineas) || cotizacion.lineas.length === 0) continue;

      const doc = construirDocumentoPdf(cotizacion, perfil);
      const nombreCliente = nombreArchivoSeguro(cotizacion.cliente?.nombreORazonSocial);
      zip.file(`${cotizacion.numero} - ${nombreCliente}.pdf`, doc.output('arraybuffer'));

      await cederControl();
    }

    // Un único archivo de datos con todo lo necesario para restaurar la app
    // en el futuro (FR-008), tal como está guardado, sin transformar ni
    // validar nada (FR-009) — incluye también las cotizaciones sin líneas.
    const datos = { perfil, servicios: leerServicios(), clientes: leerClientes(), cotizaciones };
    zip.file('datos-presupuestospro.json', JSON.stringify(datos, null, 2));

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    descargarBlob(zipBlob, `presupuestospro-copia-${fechaDeHoy()}.zip`);
    return true;
  } finally {
    if (typeof alTerminar === 'function') alTerminar();
  }
}

function descargarBlob(blob, nombreArchivo) {
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreArchivo;
  enlace.click();
  URL.revokeObjectURL(url);
}
