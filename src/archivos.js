/** Se utiliza para leer los datos que se encuentra nen formato JSON en
 * el archivo que se encuentra en ./datos/productos.son
 */

// importa el modulo nativo de node para el manejo del sistema de archivo, en su version basada en Promesas
const fs = require("node:fs/promises");

async function leerJson(ruta) {
  // funcion asincrona que resive un parametro

  // definimos una constante, se lee el contenido del arhivos y los datos se le asignaa la constante
  const contenido = await fs.readFile(ruta, "utf8");

  /* Convierte (o parsea) la cadena de texto con formato JSON 
    almacenada en la variable contenido y la transforma en un 
    tipo de dato nativo de JavaScript */
  return JSON.parse(contenido);
}

/**
 * utiliza el sistema de módulos CommonJS de Node.js ç
 * para exportar la función leerJson y permitir que sea
 * reutilizada en otros archivos de la aplicación.
 */
module.exports = { leerJson };
