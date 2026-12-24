const ejemplo = require("./dolar-ejemplo.json");
const url = "https://dolarapi.com/v1/dolares/oficial";

const { convertirPrecio } = require("../servicios/convertir-precio");

async function cotizarPrecio(precio, opciones = {}) {
  const modo = opciones.modo ?? process.env.DOLAR_MODO ?? "local";
  if (modo === "local") {
    return convertirPrecio(precio, ejemplo, "ejemplo-local");
  }
  if (modo !== "externo") throw new Error("Revisá DOLAR_MODO.");
  const solicitar = opciones.solicitar ?? globalThis.fetch;
  const signal = AbortSignal.timeout(3000);
  try {
    const respuesta = await solicitar(url, { signal });
    if (!respuesta.ok) {
      return { disponible: false, mensaje: "DolarAPI no está disponible." };
    }
    return convertirPrecio(precio, await respuesta.json(), "DolarAPI");
  } catch (error) {
    const mensaje =
      signal.aborted || error.name === "TimeoutError"
        ? "DolarAPI tardó demasiado."
        : "No se pudo leer la cotización.";
    return { disponible: false, mensaje };
  }
}
module.exports = { cotizarPrecio };
