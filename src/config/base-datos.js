
const mongoose = require("mongoose");
const dns = require("node:dns");
const { leerUriMongo } = require("./entorno");
// Corrección utilizada en el aula para las consultas DNS de Atlas.

dns.setServers(["8.8.8.8", "1.1.1.1"]);


async function conectarBaseDatos() { // con esta funcion conectamos a la base de datos.
  
  await mongoose.connect(leerUriMongo(), {  
    serverSelectionTimeoutMS: 5000,
  });

}


async function desconectarBaseDatos() { // con esta funcion desconectamos de la base de datos.
  
  await mongoose.disconnect();

}

module.exports = { conectarBaseDatos, desconectarBaseDatos };
