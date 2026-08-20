/* Módulo de nombre de archivo seguro — contracts/exportar.md, FR-005, FR-006.
   Función pura, sin DOM ni `localStorage`, igual que js/calculos.js,
   js/numeracion.js y js/estado.js: se prueba con node --test sin necesitar
   un navegador. Vive separada de js/exportar.js porque ese módulo sí importa
   js/pdf.js (que a su vez depende de js/app.js para mostrar avisos), y eso
   impediría probar esta función de forma aislada. */

const CARACTERES_CONFLICTIVOS = /[/\\:*?"<>|]/g;

/**
 * nombreArchivoSeguro(texto) → texto sin caracteres inválidos para un nombre
 * de archivo. La barra "/" es el caso crítico: una librería de zip la
 * interpreta como separador de carpetas si no se sanitiza antes.
 */
export function nombreArchivoSeguro(texto) {
  if (!texto || !texto.trim()) return 'Sin cliente';
  return texto.replace(CARACTERES_CONFLICTIVOS, '-');
}
