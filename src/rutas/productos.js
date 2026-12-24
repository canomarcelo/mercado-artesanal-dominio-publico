const express = require("express");

const { exigirSesion } = require("../middleware/autenticacion"); // nuevo unidad 14
const { prepararAreaProductos, validarProducto, } = require("../middleware/productos");

function crearRouterProductos(controladorProductos) {
  
  const router = express.Router();
  router.get("/:id/autor", exigirSesion, controladorProductos.mostrarAutor); // agregado unidad 15
  router.use(prepararAreaProductos);  
  router.get("/", controladorProductos.listar);
  router.get("/nuevo", exigirSesion, controladorProductos.mostrarFormulario);
  router.get("/:id/editar",exigirSesion, controladorProductos.mostrarEdicion); // modificada unidad 14
  router.post("/:id/editar", exigirSesion, controladorProductos.guardarEdicion); // modificada unidad 14
  router.get("/:id", controladorProductos.mostrarDetalle);
  router.post("/", exigirSesion, validarProducto, controladorProductos.crear); // modificada unidad 14  
  router.get("/:id/disponibilidad", exigirSesion, controladorProductos.mostrarCambioParcial); // modificada unidad 14
  router.post("/:id/disponibilidad", exigirSesion, controladorProductos.guardarCambioParcial); // modificada unidad 14
  router.get("/:id/eliminar", exigirSesion, controladorProductos.mostrarEliminacion); // modificada unidad 14
  router.post("/:id/eliminar", exigirSesion, controladorProductos.eliminarWeb); // modificada unidad 14
  return router;
}

module.exports = { crearRouterProductos };
