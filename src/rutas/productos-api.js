const { exigirSesion } = require("../middleware/autenticacion"); // nuevo unidad 14

const express = require("express");

const { validarProducto } = require("../middleware/productos");
const { validarReemplazoProducto, validarActualizacionProducto } = require("../middleware/cambios-productos");

function crearRouterProductosApi(controlador) {
    
    const router = express.Router();
    router.get("/:id/autor", exigirSesion, controlador.autorApi); // agregado unidad 15
    router.get("/", controlador.listarApi);
    router.get("/consulta", controlador.consultarApi); // Nueva funcion Unidad 13
    router.get("/:id", controlador.obtenerApi);
    router.post("/", exigirSesion, validarProducto, controlador.crearApi); // moficada unidad 14
    router.delete("/:id",exigirSesion, controlador.eliminarApi); // moficada unidad 14

    router.put("/:id",exigirSesion, validarProducto, validarReemplazoProducto, controlador.reemplazarApi); // moficada unidad 14

    router.patch("/:id",exigirSesion, validarActualizacionProducto, controlador.actualizarApi); // modificada unidad 14

    return router;
}

module.exports = { crearRouterProductosApi };
