function leerCriterios(query) {

      const permitidos = ["q", "categoria", "orden", "pagina", "limite"]; // parametros permitidos

      for (const campo of Object.keys(query)) { // verifico que no haya parámetros no permitidos
        if (!permitidos.includes(campo)) {
            const error = new Error("Parámetro no permitido.");
            error.codigo = "ENTRADA_INVALIDA";
            throw error;
        }
        if (typeof query[campo] !== "string") {
            const error = new Error("Enviá un solo texto por parámetro.");
            error.codigo = "ENTRADA_INVALIDA";
            throw error;
        }
      }

      const q = (query.q ?? "").trim();
      const categoria = (query.categoria ?? "").trim();
      const orden = query.orden ?? "nombre";
      
      if (q.length > 60 || categoria.length > 80) {
        const error = new Error("Criterio demasiado largo.");
        error.codigo = "ENTRADA_INVALIDA";
        throw error;
      }
      
      if (!["nombre", "precio-asc", "precio-desc"].includes(orden)) {
        const error = new Error("Orden no permitido.");
        error.codigo = "ENTRADA_INVALIDA";
        throw error;
        }
     
    let pagina = 1;
    if (query.pagina !== undefined) {
        pagina = Number(query.pagina);
        if (!Number.isInteger(pagina) || pagina < 1 || pagina > 1000) {
            const error = new Error("Página fuera de rango.");
            error.codigo = "ENTRADA_INVALIDA";
            throw error;
        }
    }
    
    let limite = 2;
    if (query.limite !== undefined) {
        limite = Number(query.limite);
        if (!Number.isInteger(limite) || limite < 1 || limite > 20) {
            const error = new Error("Límite fuera de rango.");
            error.codigo = "ENTRADA_INVALIDA";
            throw error;
        }
    }

     return { q, categoria, orden, pagina, limite };
}

module.exports = { leerCriterios };
