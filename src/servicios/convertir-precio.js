function convertirPrecio(precio, dato, fuente) {
  if (
    dato?.moneda !== "USD" ||
    dato.casa !== "oficial" ||
    !Number.isFinite(dato.venta) ||
    dato.venta <= 0 ||
    typeof dato.fechaActualizacion !== "string" ||
    !Number.isFinite(Date.parse(dato.fechaActualizacion))
  ) {
    return { disponible: false, mensaje: "Cotización inválida." };
  }
  return {
    disponible: true,
    precioUsd: Number((precio / dato.venta).toFixed(2)),
    venta: dato.venta,
    fechaActualizacion: dato.fechaActualizacion,
    fuente,
  };
}

module.exports = { convertirPrecio };