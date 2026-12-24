const { URLSearchParams } = require("node:url");
const { leerCriterios } = require("../servicios/criterios-productos");
const { cotizarPrecio } = require("../servicios/dolar"); // agregado Unidad16

function crearControladorProductos(servicioProductos) {
  
  async function listar(req, res) {

    const criterios = leerCriterios(req.query);
    const resultado = await servicioProductos.buscar(criterios);

    function enlacePagina(pagina) {
      const parametro = new URLSearchParams({
        q: criterios.q,
        categoria: criterios.categoria,
        orden: criterios.orden,
        limite: String(criterios.limite),
        pagina: String(pagina)
      });
      
      return `/productos?${parametro.toString()}`;
    }
    res.render("productos/lista", { 
      titulo: "Productos artesanales", 
      productos: resultado.datos,
      criterios, 
      resultado, 
      enlacePagina });
  } // Fin Metdodo listar modificado Unidad 13

// Nueva funcion Unidad 13
async function consultarApi(req, res) {
  
  const criterios = leerCriterios(req.query);
  const resultado = await servicioProductos.buscar(criterios);
  res.json(resultado);
}// fin funcion consultarApi


  function mostrarFormulario(req, res) {
    res.render("productos/nuevo", {
      titulo: "Nuevo producto",
      error: null,
      valores: {},
    });
  } // Fin Metodo mostrarFormulario

  async function mostrarDetalle(req, res) {
    const producto = await servicioProductos.obtenerPorId(req.params.id);
    if (!producto) {
      return res.status(404).render("no-encontrado", {
        titulo: "Producto no encontrado",
        mensaje: "No existe un producto con ese identificador.",
      });
    }
    const cotizacion = await cotizarPrecio(producto.precio); // agregado Unidad16
    res.render("productos/detalle", { titulo: producto.nombre, producto, cotizacion }); // modificado Unidad16
  }

  async function crear(req, res) {
    await servicioProductos.crear(req.productoValidado, req.session.usuario.id); // agrega el segundo parametro unidad15    
    res.redirect("/productos");
  }

  
  async function mostrarEdicion(req, res) {
    
    await servicioProductos.comprobarPropiedad(req.params.id, req.session.usuario.id); // Agregado Unidad 15
    
    const producto = await servicioProductos.obtenerPorId(req.params.id);
    if (!producto) {
      return res.status(404).render("no-encontrado", {
        titulo: "Producto no encontrado",
        mensaje: "No existe el producto que querés editar.",
      });
    }
    res.render("productos/editar", { titulo: "Editar producto", error: null, id: producto.id, valores: { ...producto, disponible: String(producto.disponible) },  });
  }

async function mostrarAutor(req, res) {// Nueva funcion Unidad 15
  const autor = await servicioProductos.obtenerAutor(req.params.id,req.session.usuario.id,);
  res.render("productos/autor", { titulo: "Cuenta creadora", autor });
}



// Este metodo va guardar la edicion del producto Unidad 11
async function guardarEdicion(req, res) {
  
  await servicioProductos.comprobarPropiedad(req.params.id, req.session.usuario.id); // Agregado Unidad 15
  const producto = await servicioProductos.obtenerPorId(req.params.id); // Busca el producto por el ID

  if (!producto) { // Verifica se se encontrol el producto, si no se lo encontro retorna un error.
    return res.status(404).render("no-encontrado", {
      titulo: "Producto no encontrado",
      mensaje: "El producto ya no existe. No se guardaron cambios.",
    });
  }

  const datos = req.body ?? {}; // obtiene los datos del cuerpo de la solicitud
  
  const valores = { // realiza un tipo validacion, valida si los datos son del tipo string
    nombre: typeof datos.nombre === "string" ? datos.nombre : "",
    categoria: typeof datos.categoria === "string" ? datos.categoria : "",
    precio: typeof datos.precio === "string" ? datos.precio : "",
    descripcion: typeof datos.descripcion === "string" ? datos.descripcion : "",
    disponible: typeof datos.disponible === "string" ? datos.disponible : "",
  };

  const permitidos = ["nombre", "categoria", "precio", "descripcion", "disponible", ]; // Lista de campos permitidos
  
  let hayCamposExtra = false;
  for (const campo of Object.keys(datos)) { // se verifica si estan los campos permitidos de la lista anterior
    if (!permitidos.includes(campo)) hayCamposExtra = true;
  }

  const precio = valores.precio.trim() === "" ? NaN : Number(valores.precio); // pasa el precion que es string a numero
  const disponibilidadValida =  valores.disponible === "true" || valores.disponible === "false"; // validad si disponible contiene true o false
  
  if ( hayCamposExtra || !valores.nombre.trim() || !valores.categoria.trim() || !valores.descripcion.trim() || !Number.isFinite(precio) || precio < 1 || !disponibilidadValida ) {
    return res.status(400).render("productos/editar", {// validad si los campos tiene sus tipo de datos correspondiente y cumples con las reglas, sino retona error
      titulo: "Editar producto",
      error:
        "Completá los textos, un precio de al menos 1 y la disponibilidad.",
      id: producto.id,
      valores,
    });
  }

  res.locals.formularioEdicion = { id: producto.id, valores };
  
  const reemplazo = { // se crera un arreglo con todos los datos validados que se quiere actualizar
    nombre: valores.nombre.trim(),
    categoria: valores.categoria.trim(),
    precio,
    descripcion: valores.descripcion.trim(),
    disponible: valores.disponible === "true",
  };

  const actualizado = await servicioProductos.reemplazar(producto.id, reemplazo); // llama al servicio para reempladar dos datos del producto

  if (!actualizado) { // si verifica que la operacion se llevo a cabo, sino emite un error
    return res.status(404).render("no-encontrado", {
      titulo: "Producto no encontrado",
      mensaje: "El producto ya no existe. No se guardaron cambios.",
    });
  }
 
  res.redirect(303, `/productos/${actualizado.id}`); // si todo salio bien se redireciona y se envia el id del producto que se actualizo
} // fin de la funcione nuevas

/***  Nueva Funcion agregada Unidad 12   ****/
async function mostrarCambioParcial(req, res) {

  await servicioProductos.comprobarPropiedad(req.params.id, req.session.usuario.id); // Agregado Unidad 15
  
  const producto = await servicioProductos.obtenerPorId(req.params.id);
  
  if (!producto) {
    return res.status(404).render("no-encontrado", {
      titulo: "Recurso no encontrado",
      mensaje: "No existe el registro solicitado. No se guardaron cambios.",
    });
  }
  res.render("productos/disponibilidad", {
    titulo: "Cambiar disponibilidad",
    error: null,
    id: producto.id,
    valores: { disponible: String(producto.disponible) },
  });
} // fin de la funcione nuevas

async function guardarCambioParcial(req, res) { // Nueva Funcion agregada Unidad 12
  
  
  await servicioProductos.comprobarPropiedad(req.params.id, req.session.usuario.id); // agrega el segundo parametro unidad15

  const producto = await servicioProductos.obtenerPorId(req.params.id);
  if (!producto) {
    return res.status(404).render("no-encontrado", {
      titulo: "Recurso no encontrado",
      mensaje: "No existe el registro solicitado. No se guardaron cambios.",
    });
  }
  
  const datos = req.body ?? {};
  const valores = { disponible: typeof datos.disponible === "string" ? datos.disponible : "", };
  const campoValido =  valores.disponible === "true" || valores.disponible === "false";
  
  if (Object.keys(datos).length !== 1 || !campoValido) {
    return res.status(400).render("productos/disponibilidad", {
      titulo: "Cambiar disponibilidad",
      error: "Enviá únicamente disponible con una de las opciones indicadas.",
      id: producto.id,
      valores,
    });
  }
  res.locals.formularioParcial = { id: producto.id, valores };
  const cambios = { disponible: valores.disponible === "true" };
  const actualizado = await servicioProductos.actualizar(producto.id, cambios , req.session.usuario.id); // agrega el segundo parametro unidad15
  if (!actualizado) {
    return res.status(404).render("no-encontrado", {
      titulo: "Recurso no encontrado",
      mensaje: "No existe el registro solicitado. No se guardaron cambios.",
    });
  }
  res.redirect(303, `/productos/${actualizado.id}`);
} // fin de la funcione nuevas

async function mostrarEliminacion(req, res) {
  
  await servicioProductos.comprobarPropiedad(req.params.id, req.session.usuario.id);// agrega el segundo parametro unidad15
  const producto = await servicioProductos.obtenerPorId(req.params.id);
  
  if (!producto) {
    return res.status(404).render("no-encontrado", {
      titulo: "Recurso no encontrado",
      mensaje: "No existe el registro solicitado. No se guardaron cambios.",
    });
  }
  res.render("productos/eliminar", {
    titulo: "Confirmar eliminación",
    error: null,
    producto,
  });
}

async function eliminarWeb(req, res) {

  await servicioProductos.comprobarPropiedad(req.params.id, req.session.usuario.id);// agrega el segundo parametro unidad15

  const producto = await servicioProductos.obtenerPorId(req.params.id);
  if (!producto) {
    return res.status(404).render("no-encontrado", {
      titulo: "Recurso no encontrado",
      mensaje: "No existe el registro solicitado. No se guardaron cambios.",
    });
  }
  const datos = req.body ?? {};
  if (Object.keys(datos).length !== 1 || datos.confirmar !== "si") {
    return res.status(400).render("productos/eliminar", {
      titulo: "Confirmar eliminación",
      error: "La eliminación requiere confirmar desde este formulario.",
      producto,
    });
  }
  const eliminado = await servicioProductos.eliminar(producto.id, req.session.usuario.id,); // agrega el segundo parametro unidad15
  if (!eliminado) {
    return res.status(404).render("no-encontrado", {
      titulo: "Recurso no encontrado",
      mensaje: "No existe el registro solicitado. No se guardaron cambios.",
    });
  }
  res.redirect(303, "/productos");
}


/** Fin de funciones nuevas Unidad 12 */
async function listarApi(req, res) { // Modificada Unidad 10
  
    const permitidos = ["categoria", "orden"];

    for(const campo of Object.keys(req.query)){
      if(!permitidos.includes(campo)){
        return res.status(400).json({ error:"Párametro no permitido"});
      }
    }

    const categoria = req.query.categoria;
    if(categoria !== undefined){
      if(typeof categoria !== "string" || categoria.trim() ===""){
        return res.status(400).json( {error: "El texto de categoria debe tener contenido"} );
      }
    }

    let orden = "nombre";
    if(req.query.orden !== undefined){
      orden = req.query.orden;
      if(orden !== "nombre" && orden !== "precio-asc" && orden !== "precio-desc"){
        return res.status(400).json( {error: "Orden no permitido"} );        
      }
    }

    const resultado = await servicioProductos.consultar(categoria, orden);
    res.json(resultado);    
  } // Fin Metodo listarApi (Modificada Unidad 10)

async function obtenerApi(req, res) {

    const producto = await servicioProductos.obtenerPorId(req.params.id);
    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }

    const cotizacion = await cotizarPrecio(producto.precio); // Agregado Unidad16
    res.json({ ...producto, cotizacion }); // Modificado Unidad16
  } // Fin Metodo obtenerApi


async function autorApi(req, res) { // Nueva funcion Unidad 15

  const autor = await servicioProductos.obtenerAutor(req.params.id,req.session.usuario.id,);
  res.json({ autor });
}


async function crearApi(req, res) {

    const producto = await servicioProductos.crear(req.productoValidado, req.session.usuario.id); // agrega el segundo parametro unidad15
    res.location(`/api/productos/${producto.id}`).status(201).json(producto);
  } // Fin Metodo crearApi

async function eliminarApi(req, res) { 

  const eliminado = await servicioProductos.eliminar(req.params.id,req.session.usuario.id,);// agrega el segundo parametro unidad15
  
  if (!eliminado) {
    return res.status(404).json({ error: "Recurso no encontrado." });
  }
  res.status(204).end();
}// Fin Metodo eliminarApi


async function reemplazarApi(req, res) { 
  
  await servicioProductos.comprobarPropiedad(req.params.id, req.session.usuario.id); // Agregado Unidad 15
  const producto = await servicioProductos.reemplazar(req.params.id, req.cambiosValidos,req.session.usuario.id,);// agrega el segundo parametro unidad15
  if (!producto) {
    return res.status(404).json({ error: "Recurso no encontrado." });
  }
  res.json(producto);
}// Fin Metodo reemplazarApi


async function actualizarApi(req, res) { 
  
  console.log("COntrolador actualizarApi comienzo");
  await servicioProductos.comprobarPropiedad(req.params.id, req.session.usuario.id); // Agregado Unidad 15
  const producto = await servicioProductos.actualizar(req.params.id, req.cambiosValidos, req.session.usuario.id); // agrega el segundo parametro unidad15
  if (!producto) {
    return res.status(404).json({ error: "Recurso no encontrado." });
  }
  console.log("COntrolador actualizarApi Fin");
  res.json(producto);
}// Fin Metodo actualizarApi


  // se devuelve un objeto con los métodos listar, mostrarFormulario, mostrarDetalle, crear, 
  // listarApi, obtenerApi y crearApi para manejar las rutas relacionadas con productos.
  return { 
    listar, 
    autorApi, // nueva funcion Unidad 15
    mostrarAutor, // nueva funcion Unidad 15
    consultarApi,
    mostrarFormulario, mostrarDetalle, crear, listarApi, obtenerApi, crearApi, eliminarApi, reemplazarApi, actualizarApi,
    mostrarEdicion,
    guardarEdicion,
    mostrarCambioParcial, 
    guardarCambioParcial, 
    mostrarEliminacion, 
    eliminarWeb, 
   }; 
}

module.exports = { crearControladorProductos };
