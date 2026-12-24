const express = require("express"); // Carga la librería externa Express, que es el framework web para Node.js.
const expressLayouts = require("express-ejs-layouts"); //Se encarga de importar el paquete o librería express-ejs-layouts en tu aplicación de Node.js.
const morgan = require("morgan"); // Importa la librería morgan, que es un middleware de registro de solicitudes HTTP para aplicaciones Express.
const path = require("node:path");

// exportar la funcion de servicio de productos
const { crearIdentificadorSolicitud, medirDuracion } = require("./middleware/solicitudes");

const { crearManejadorErrores } = require("./middleware/errores");

const { crearControladorProductos } = require("./controladores/productos"); // exportar la funcion de controlador de productos
const { crearRouterProductos } = require("./rutas/productos"); // exportar la funcion de router de productos
const { crearRouterProductosApi } = require("./rutas/productos-api"); // exportar la funcion de router de productos para la API

const { crearRouterAuth, crearRouterAuthApi } = require("./rutas/auth"); // agregado Unidad 14
const { crearSesion, compartirUsuario } = require("./config/sesion");// agregado Unidad 14

const { protegerFormularios } = require("./middleware/csrf"); // agregado Unidad 15
const helmet = require("helmet"); // agregado Unidad 15

function crearApp({ servicioProductos, formatoRegistro }) {
  
  const app = express();
  app.locals.usuario = null; // Inicializa la variable local "usuario" en el objeto "app.locals" con un valor nulo. Esto se utiliza para almacenar información del usuario autenticado en la aplicación.

  app.locals.csrfToken = ""; // Agregado Unidad 15
  const controladorProductos = crearControladorProductos(servicioProductos); // al controlador de productos le pasamos el servicio de productos, para que pueda usarlo en sus funciones.
  const productosRouter = crearRouterProductos(controladorProductos); // Crea un enrutador de productos utilizando la función crearRouterProductos y pasando el controlador de productos como argumento. Esto permite que todas las rutas relacionadas con productos estén organizadas en un solo enrutador.
  const productosApiRouter = crearRouterProductosApi(controladorProductos); // Crea un enrutador para la API de productos utilizando la función crearRouterProductosApi y pasando el controlador de productos como argumento.

  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "..", "views"));
  app.set("layout", "layouts/main");
  app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {"upgrade-insecure-requests": process.env.NODE_ENV === "production" ? [] : null,},
    }, strictTransportSecurity: process.env.NODE_ENV === "production", }), ); // Agregado Unidad 15
  app.use(morgan(formatoRegistro));
  app.use(crearIdentificadorSolicitud());
  app.use(medirDuracion);
  app.use(expressLayouts);
  app.use(express.static(path.join(__dirname, "..", "public")));
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());

  app.use(crearSesion()); // unidad 14: Configura la sesión en la aplicación Express utilizando la función crearSesion() importada desde el archivo config/sesion.js. Esto permite que la aplicación maneje sesiones de usuario.
  app.use(compartirUsuario); // unidad 14: Middleware que comparte la información del usuario autenticado en la aplicación. Se asegura de que la variable res.locals.usuario esté disponible en todas las vistas y rutas, y establece encabezados de control de caché para evitar el almacenamiento en caché de las respuestas.

  app.use(protegerFormularios); // unidad 15: Middleware que protege los formularios contra ataques CSRF.

  app.use("/auth", crearRouterAuth()); // unidad 14: Monta el enrutador de autenticación en la ruta /auth, de modo que todas las rutas definidas en crearRouterAuth estarán disponibles bajo /auth.
  app.use("/api/auth", crearRouterAuthApi()); // unidad 14: Monta el enrutador de autenticación para la API en la ruta /api/auth, de modo que todas las rutas definidas en crearRouterAuthApi estarán disponibles bajo /api/auth.

  app.get("/", (req, res) => {
    res.render("inicio", { titulo: "Mercado artesanal" });
  });
   
  app.use("/api/productos", productosApiRouter); // Monta el enrutador de productos en la ruta /api/productos, de modo que todas las rutas definidas en productosRouter estarán disponibles bajo /api/productos.
  app.use("/productos", productosRouter); // Monta el enrutador productosRouter en la ruta /productos, de modo que todas las rutas definidas en productosRouter estarán disponibles bajo /productos.

  app.use((req, res) => {
    if (req.path.startsWith("/api/")) {
      return res.status(404).json({ error: "Ruta no encontrada." });
    }
    res.status(404).render("no-encontrado", {
      titulo: "Página no encontrada",
      mensaje: "La dirección solicitada no existe.",
    });
  });

  app.use( crearManejadorErrores({ vistaFormulario: "productos/nuevo", tituloFormulario: "Nuevo producto", }),
  );

  return app;
}

module.exports = { crearApp };
