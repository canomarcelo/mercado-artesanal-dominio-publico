// Este archivo va a recibir los errores que llegan al manejador
function crearManejadorErrores({ vistaFormulario, tituloFormulario }) {
  
  return function manejarErrores(error, req, res, next) {
    
    if (res.headersSent) {
      return next(error);
    }

    if ([401, 403, 404].includes(error.estadoPermiso)) { // agregado unidad 15 todo el if
      if (req.path.startsWith("/api/")) {
        return res.status(error.estadoPermiso).json({ error: error.message });
      }
      return res.status(error.estadoPermiso).render("no-encontrado", {
        titulo: "Acción no disponible",
        mensaje: error.message,
      });
    }


    const esValidacion = error.name === "ValidationError";
    const esEntrada = esValidacion || error.name === "CastError" || error.codigo === "ENTRADA_INVALIDA" ||  error.codigo === "ID_INVALIDO" || error.type === "entity.parse.failed";
    const estado = esEntrada ? 400 : 500;
    
    let mensaje = esEntrada ? "Revisá los datos enviados." : "No se pudo completar la operación.";
    
    if (error.codigo === "ID_INVALIDO") {
      mensaje = "El identificador debe tener 24 caracteres hexadecimales.";
    }
    
    console.error("Solicitud fallida:", res.locals.solicitudId, error && error.stack ? error.stack : error);
    
    if (req.path.startsWith("/api/")) {
      return res.status(estado).json({
        error: mensaje,
        campos: esValidacion ? Object.keys(error.errors) : [],
      });
    }

    /** agregado unidad 12 */
    if (esValidacion && req.method === "POST" && res.locals.formularioParcial) {
      return res.status(400).render("productos/disponibilidad", {
        titulo: "Cambiar disponibilidad",
        error: mensaje,
        id: res.locals.formularioParcial.id,
        valores: res.locals.formularioParcial.valores,
      });
    }
     /** fin validacion parcial unidad 12 */
    
    if (esValidacion && req.method === "POST" && res.locals.formularioEdicion) {
      return res.status(400).render("productos/editar", {
        titulo: "Editar producto",
        error: mensaje,
        id: res.locals.formularioEdicion.id,
        valores: res.locals.formularioEdicion.valores,
      });
    }
    
    if (esValidacion && req.method === "POST") {
      return res.status(400).render(vistaFormulario, {
        titulo: tituloFormulario,
        error: mensaje,
        valores: req.body ?? {},
      });
    }
    return res.status(estado).render("no-encontrado", {
      titulo: esEntrada ? "Solicitud inválida" : "Error del servicio",
      mensaje,
    });
  };
}
module.exports = { crearManejadorErrores };

