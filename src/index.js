const { leerConfiguracion } = require("./config/entorno"); // Importa la función leerConfiguracion desde el archivo config/entorno.js, que se encarga de leer las variables de entorno y devolver un objeto con la configuración de la aplicación.
const { conectarBaseDatos, desconectarBaseDatos, } = require("./config/base-datos"); // Importa las funciones conectarBaseDatos y desconectarBaseDatos desde el archivo config/base-datos.js, que se encargan de establecer y cerrar la conexión con la base de datos MongoDB.
const { CrearServicioProductosMongo } = require("./servicios/productos-mongo"); // Importa la función crearServicioProductosMongo desde el archivo servicios/productos-mongo.js, que se encarga de crear un servicio para interactuar con la colección "productos" en MongoDB.
const { Usuario } = require("./modelos/usuario"); // Unidad 14 Importa el modelo de usuario desde el archivo modelos/usuario.js, que define la estructura y validaciones del documento de usuario en la base de datos MongoDB.
const { crearApp } = require("./crear-app"); // Modificado Unidad17



async function main() {
  const { puerto, formatoRegistro } = leerConfiguracion();

  await conectarBaseDatos(); // se establece la conexión con la base de datos MongoDB utilizando la función conectarBaseDatos importada desde el archivo config/base-datos.js. Esta función devuelve una promesa que se resuelve cuando la conexión se ha establecido correctamente.
  await Usuario.init(); // Unidad 14: Se asegura de que los índices definidos en el esquema del modelo de usuario se creen en la base de datos antes de continuar con la ejecución del programa. Esto es importante para garantizar que las restricciones de unicidad y otras validaciones se apliquen correctamente al crear nuevos usuarios.
  const servicioProductos = CrearServicioProductosMongo(); // se crea un servicio para interactuar con la colección "productos" en MongoDB utilizando la función crearServicioProductosMongo importada desde el archivo servicios/productos-mongo.js. Esta función devuelve un objeto con métodos para listar, obtener por id y crear productos en la base de datos.
  
  const app = crearApp({ servicioProductos, formatoRegistro });

  const servidor = app.listen(puerto, () => {
    console.log(`Aplicacion Disponible en http://localhost:${puerto}`);
  });

  let cerrando = false;
  function cerrar() {
    if (cerrando) return;
    cerrando = true;
    servidor.close(async () => {
      try {
        await desconectarBaseDatos();
      } catch (error) {
        console.error("Error al cerrar", error.name);
        process.exitCode = 1;
      }
    });
  }
  process.once("SIGINT", cerrar);
  process.once("SIGTERM", cerrar);
  servidor.on("error", (error) => {
    console.error("No se pudo escuchar el puerto", error.code);
    process.exitCode = 1;
    desconectarBaseDatos().catch((fallo) => {
      console.error("Error al cerrar", fallo.name);
    });
  });
}

main().catch(async (error) => {
  console.error("No se pudo iniciar la aplicación:", error.name);
  console.error("Revisar entorno, DNS, red, acceso de Atlas y puerto.");
  console.error(error.message, error.code, error.syscall, error.stack);
  process.exitCode = 1;
  try {
    await desconectarBaseDatos();
  } catch (fallo) {
    console.error("Error al cerrar:", fallo.name);
  }
});
