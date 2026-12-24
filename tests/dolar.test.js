const test = require("node:test");
const assert = require("node:assert/strict");
const { cotizarPrecio } = require("../src/servicios/dolar");
const ejemplo = require("../src/servicios/dolar-ejemplo.json");
test("convierte ARS 15000 con venta 1500 y conserva fecha y fuente", async () => {
  const resultado = await cotizarPrecio(15000, {
    modo: "externo",
    solicitar: async () => Response.json(ejemplo),
  });
  assert.deepEqual(resultado, {
    disponible: true,
    precioUsd: 10,
    venta: 1500,
    fechaActualizacion: ejemplo.fechaActualizacion,
    fuente: "DolarAPI",
  });
});
test("un error HTTP deja la conversión sin valor", async () => {
  const resultado = await cotizarPrecio(15000, {
    modo: "externo",
    solicitar: async () => new Response(null, { status: 503 }),
  });
  assert.deepEqual(resultado, {
    disponible: false,
    mensaje: "DolarAPI no está disponible.",
  });
});
test("rechaza una cotización de venta igual a cero", async () => {
  const resultado = await cotizarPrecio(15000, {
    modo: "externo",
    solicitar: async () => Response.json({ ...ejemplo, venta: 0 }),
  });
  assert.equal(resultado.disponible, false);
});
test("reconoce un tiempo de espera agotado", async () => {
  const resultado = await cotizarPrecio(15000, {
    modo: "externo",
    solicitar: async () => {
      throw new DOMException("Tiempo agotado", "TimeoutError");
    },
  });
  assert.equal(resultado.mensaje, "DolarAPI tardó demasiado.");
});
test("el modo local identifica el ejemplo y redondea los centavos", async () => {
  const resultado = await cotizarPrecio(1000, { modo: "local" });
  assert.equal(resultado.fuente, "ejemplo-local");
  assert.equal(resultado.precioUsd, 0.67);
});
