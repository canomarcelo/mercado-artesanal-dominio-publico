function leerConfiguracion(entorno = process.env) {
 
  const puerto = Number(entorno.PORT ?? 3500);
 
  if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) {
    throw new Error("PORT debe ser un entero entre 1 y 65535");
  }
  const formatoRegistro = entorno.NODE_ENV === "production" ? "combined" : "dev";

  return { puerto, formatoRegistro };
}

// se agrega en la unidad 7 
function leerUriMongo(entorno = process.env) {
  
  const uri = entorno.MONGODB_URI?.trim();
  
  if (!uri) {
    throw new Error("Falta MONGODB_URI en el entorno.");
  }
  if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) { // Validación de URI de MongoDB si comienza con "mongodb://" o "mongodb+srv://"
    throw new Error(
      "MONGODB_URI debe comenzar con mongodb:// o mongodb+srv://.",
    );
  }
  return uri;
}

module.exports = { leerConfiguracion, leerUriMongo };
