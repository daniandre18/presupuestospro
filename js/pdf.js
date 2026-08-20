/* Documento PDF de la cotización — contracts/pdf.md.
   Es lo único que ve el cliente final del independiente, así que se construye
   con texto real (jsPDF + AutoTable), no con una foto de la pantalla: nítido,
   liviano para enviar por WhatsApp y seleccionable. */

import { calcularTotales, calcularImporteLinea, formatearMoneda, formatearFecha, formatearCantidad } from './calculos.js';
import { mostrarAviso } from './app.js';

const MARGEN = 15; // mm

/* jsPDF dibuja directamente y no puede leer variables CSS: estos valores son
   los mismos hex de css/estilos.css, en RGB, con la variable que representan
   (contracts/diseno.md, "Paridad con el PDF"). Es la única excepción a "un
   solo lugar" para la paleta — inevitable porque jsPDF no consume CSS. */
const COLOR_TEXTO = [28, 28, 28]; // --color-texto #1c1c1c
const COLOR_APAGADO = [92, 92, 92]; // --color-apagado #5c5c5c
const COLOR_PRINCIPAL = [11, 92, 138]; // --color-principal #0b5c8a
const COLOR_FONDO_SUAVE = [245, 245, 245]; // --color-fondo-suave #f5f5f5
const COLOR_BORDE = [214, 214, 214]; // --color-borde #d6d6d6

/**
 * construirDocumentoPdf(cotizacion, perfil) → objeto jsPDF ya dibujado, sin guardar.
 * La misma función que usa tanto la descarga individual (generarPdf) como la
 * exportación en .zip (spec 003, js/exportar.js), para que un PDF nunca pueda
 * divergir del otro (spec 003, research.md decisión #2).
 * Recalcula los totales para que el documento refleje siempre el estado más
 * reciente, conservando el número de cotización (FR-010, spec 001).
 */
export function construirDocumentoPdf(cotizacion, perfil = null) {
  const constructor = window.jspdf?.jsPDF;
  if (!constructor) return null;

  const totales = calcularTotales(cotizacion);
  const doc = new constructor({ unit: 'mm', format: 'a4' });
  const anchoPagina = doc.internal.pageSize.getWidth();
  const derecha = anchoPagina - MARGEN;

  let y = dibujarEncabezado(doc, cotizacion, perfil, derecha);
  y = dibujarCliente(doc, cotizacion, y);
  y = dibujarLineas(doc, cotizacion, y);
  dibujarTotales(doc, cotizacion, totales, y, derecha);

  return doc;
}

/**
 * generarPdf(cotizacion, perfil) → descarga "Cotizacion-AAAA-NNN.pdf".
 * Sin líneas no se genera nada y se avisa en pantalla (FR-011).
 */
export function generarPdf(cotizacion, perfil = null) {
  if (!cotizacion) {
    mostrarAviso('No hay ninguna cotización abierta para descargar.');
    return false;
  }

  if (!Array.isArray(cotizacion.lineas) || cotizacion.lineas.length === 0) {
    mostrarAviso('Añade al menos una línea a la cotización antes de descargar el PDF.');
    return false;
  }

  const doc = construirDocumentoPdf(cotizacion, perfil);
  if (!doc) {
    mostrarAviso('No se pudo cargar el generador de PDF. Revisa tu conexión e inténtalo de nuevo.');
    return false;
  }

  doc.save(`Cotizacion-${cotizacion.numero}.pdf`);
  return true;
}

/* ---------- Encabezado: emisor e identificación del documento ---------- */

function dibujarEncabezado(doc, cotizacion, perfil, derecha) {
  let yIzquierda = MARGEN + 4;

  if (perfil) {
    // Con perfil: la marca del independiente a la izquierda…
    if (perfil.logoBase64) {
      yIzquierda = dibujarLogo(doc, perfil.logoBase64, yIzquierda);
    } else {
      // Sin logo, el nombre o razón social hace de encabezado (FR-016).
      doc.setFont('helvetica', 'bold').setFontSize(15).setTextColor(...COLOR_PRINCIPAL);
      doc.text(perfil.nombreORazonSocial || '', MARGEN, yIzquierda);
      yIzquierda += 7;
    }

    doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...COLOR_APAGADO);
    for (const linea of datosEmisor(perfil)) {
      doc.text(linea, MARGEN, yIzquierda);
      yIzquierda += 5;
    }

    // …y la identificación del documento a la derecha.
    let yDerecha = MARGEN + 4;
    doc.setFont('helvetica', 'bold').setFontSize(16).setTextColor(...COLOR_PRINCIPAL);
    doc.text('COTIZACIÓN', derecha, yDerecha, { align: 'right' });
    yDerecha += 7;

    doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...COLOR_TEXTO);
    for (const linea of datosDocumento(cotizacion)) {
      doc.text(linea, derecha, yDerecha, { align: 'right' });
      yDerecha += 5;
    }

    yIzquierda = Math.max(yIzquierda, yDerecha);
  } else {
    // Sin perfil configurado: el documento se encabeza con "Cotización" y su
    // número, y el bloque del emisor se omite por completo (FR-017).
    doc.setFont('helvetica', 'bold').setFontSize(18).setTextColor(...COLOR_PRINCIPAL);
    doc.text(`Cotización ${cotizacion.numero}`, MARGEN, yIzquierda);
    yIzquierda += 8;

    doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...COLOR_TEXTO);
    doc.text(`Fecha de emisión: ${formatearFecha(cotizacion.fechaEmision)}`, MARGEN, yIzquierda);
    yIzquierda += 5;
    doc.text(`Válida hasta: ${formatearFecha(cotizacion.fechaValidez)}`, MARGEN, yIzquierda);
    yIzquierda += 5;
  }

  const y = yIzquierda + 4;
  doc.setDrawColor(...COLOR_BORDE).line(MARGEN, y, derecha, y);
  return y + 8;
}

function dibujarLogo(doc, logoBase64, y) {
  try {
    const propiedades = doc.getImageProperties(logoBase64);
    const anchoMaximo = 45;
    const altoMaximo = 20;
    const escala = Math.min(anchoMaximo / propiedades.width, altoMaximo / propiedades.height);
    const ancho = propiedades.width * escala;
    const alto = propiedades.height * escala;

    doc.addImage(logoBase64, propiedades.fileType, MARGEN, y - 4, ancho, alto);
    return y - 4 + alto + 5;
  } catch {
    // Si el logo guardado no se puede dibujar, el documento sigue saliendo:
    // nunca un error ni un espacio en blanco (FR-016).
    return y;
  }
}

function datosEmisor(perfil) {
  const lineas = [];
  if (perfil.logoBase64 && perfil.nombreORazonSocial) lineas.push(perfil.nombreORazonSocial);
  if (perfil.tipoDocumento && perfil.numeroDocumento) {
    lineas.push(`${perfil.tipoDocumento}: ${perfil.numeroDocumento}`);
  }
  if (perfil.telefono) lineas.push(`Teléfono: ${perfil.telefono}`);
  if (perfil.correo) lineas.push(`Correo: ${perfil.correo}`);
  return lineas;
}

function datosDocumento(cotizacion) {
  return [
    `N.º ${cotizacion.numero}`,
    `Fecha de emisión: ${formatearFecha(cotizacion.fechaEmision)}`,
    `Válida hasta: ${formatearFecha(cotizacion.fechaValidez)}`
  ];
}

/* ---------- Datos del cliente ---------- */

function dibujarCliente(doc, cotizacion, y) {
  const cliente = cotizacion.cliente || {};

  doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(...COLOR_PRINCIPAL);
  doc.text('Cliente', MARGEN, y);
  y += 6;

  doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...COLOR_TEXTO);
  const lineas = [cliente.nombreORazonSocial || 'Sin datos del cliente'];
  if (cliente.tipoPersoneria) lineas.push(cliente.tipoPersoneria);
  if (cliente.telefono) lineas.push(`Teléfono: ${cliente.telefono}`);
  if (cliente.correo) lineas.push(`Correo: ${cliente.correo}`);

  for (const linea of lineas) {
    doc.text(linea, MARGEN, y);
    y += 5;
  }

  return y + 4;
}

/* ---------- Tabla de líneas ---------- */

function dibujarLineas(doc, cotizacion, y) {
  const cuerpo = cotizacion.lineas.map((linea) => [
    linea.descripcion,
    formatearCantidad(linea.cantidad),
    formatearMoneda(linea.precioUnitario),
    formatearMoneda(calcularImporteLinea(linea))
  ]);

  doc.autoTable({
    startY: y,
    margin: { left: MARGEN, right: MARGEN },
    head: [['Descripción', 'Cantidad', 'Precio unitario', 'Importe']],
    body: cuerpo,
    styles: { font: 'helvetica', fontSize: 10, cellPadding: 2.5, textColor: COLOR_TEXTO },
    headStyles: { fillColor: COLOR_PRINCIPAL, textColor: 255, halign: 'left' },
    alternateRowStyles: { fillColor: COLOR_FONDO_SUAVE },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { halign: 'right', cellWidth: 22 },
      2: { halign: 'right', cellWidth: 32 },
      3: { halign: 'right', cellWidth: 32 }
    }
  });

  return doc.lastAutoTable.finalY + 8;
}

/* ---------- Desglose de totales ---------- */

function dibujarTotales(doc, cotizacion, totales, y, derecha) {
  const etiquetaX = derecha - 55;

  const filas = [
    ['Base gravable', formatearMoneda(totales.baseGravable)],
    ['IVA (19 %)', formatearMoneda(totales.iva)]
  ];

  if (totales.retencion > 0) {
    filas.push([
      `Retención en la fuente (${formatearCantidad(cotizacion.tarifaRetencion)} %)`,
      `-${formatearMoneda(totales.retencion)}`
    ]);
  }

  doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...COLOR_TEXTO);
  for (const [etiqueta, valor] of filas) {
    doc.text(etiqueta, etiquetaX, y);
    doc.text(valor, derecha, y, { align: 'right' });
    y += 6;
  }

  // Reforzado (T024, FR-019): línea de acento en el color principal y mayor
  // tamaño para el Total a pagar, igual que en pantalla (T020).
  doc.setDrawColor(...COLOR_PRINCIPAL).line(etiquetaX, y - 2, derecha, y - 2);
  y += 3;

  doc.setFont('helvetica', 'bold').setFontSize(15).setTextColor(...COLOR_PRINCIPAL);
  doc.text('Total a pagar', etiquetaX, y);
  doc.text(formatearMoneda(totales.total), derecha, y, { align: 'right' });
  y += 10;

  doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...COLOR_APAGADO);
  doc.text('Valores en pesos colombianos (COP).', MARGEN, y);
  y += 4;
  doc.text(
    `Esta cotización es válida hasta el ${formatearFecha(cotizacion.fechaValidez)}.`,
    MARGEN,
    y
  );
}
