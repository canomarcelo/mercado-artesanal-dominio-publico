const express = require("express");
const auth = require("../controladores/auth");
const { limitarIngreso } = require("../middleware/limite-ingreso"); // Agregado Unidad15

function crearRouterAuth() {
    const router = express.Router();
    router.get("/registro", auth.mostrarRegistro);
    router.get("/login", auth.mostrarLogin);
    router.post("/registro", auth.registrar);
    router.post("/login", limitarIngreso, auth.ingresar); // modificado Unidad15 "limitarIngreso" middleware agregado para limitar intentos de ingreso
    router.post("/salir", auth.salir);
    router.use(auth.manejarErrorAuth);
    return router;
}

function crearRouterAuthApi() {
    const router = express.Router();
    router.get("/csrf", (req, res) => res.json({ csrfToken: req.session.csrfToken }),); // Endpoint to get CSRF token Unidad 15
    router.get("/sesion", auth.verSesion);
    router.post("/registro", auth.registrar);
    router.post("/login", limitarIngreso,auth.ingresar); // modificado Unidad15 "limitarIngreso" middleware agregado para limitar intentos de ingreso
    router.post("/salir", auth.salir);
    router.use(auth.manejarErrorAuth);
    return router;
}

module.exports = { crearRouterAuth, crearRouterAuthApi };
