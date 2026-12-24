const mongoose = require("mongoose"); // importación de la librería mongoose para trabajar con MongoDB en Node.js
const { Producto } = require("../modelos/producto"); // importación del modelo de datos Producto desde el archivo ../modelos/producto.js


function representarProducto(documento) {
    return {
        id: documento._id.toString(),
        propietario: documento.propietario?.toString() ?? null, // T15
        nombre: documento.nombre,
        categoria: documento.categoria,
        precio: documento.precio,
        descripcion: documento.descripcion,
        disponible: documento.disponible,
    };
}// función que toma un documento de MongoDB y lo transforma en un objeto con las propiedades id, nombre, categoria, precio, descripcion y disponible.


// Funcion agregada en la unidad 13
function escaparTexto(texto) { // función que toma un texto y devuelve una versión escapada del mismo, donde los caracteres especiales de expresiones regulares se preceden con una barra invertida (\). Esto es útil para evitar problemas al usar el texto en consultas de MongoDB que utilizan expresiones regulares. 
    
    const especiales = "\\^$.*+?()[]{}|";
    let literal = "";
    for (const caracter of texto) {
        if (especiales.includes(caracter)) literal += "\\";
        literal += caracter;
    }
    return literal;
}

function comprobarId(id) { // Funcion nueva Unidad 9 - función que valida si el id proporcionado es un ObjectId válido o una cadena hexadecimal de 24 caracteres. Si no lo es, lanza un error con el código "ID_INVALIDO".
    
    if (!mongoose.isObjectIdOrHexString(id)) {
    const error = new Error("Identificador inválido");
    error.codigo = "ID_INVALIDO";
    throw error;
  }
}


function CrearServicioProductosMongo() {

async function obtenerAutor(id, usuarioId) { // agregada en unidad 15
    
    await comprobarPropiedad(id, usuarioId);
    const documento = await Producto.findOne({
        _id: id,
        propietario: usuarioId,
    }).populate("propietario", "email").lean();
    
    if (!documento?.propietario) return null;
    return {
        id: documento.propietario._id.toString(),
        email: documento.propietario.email,};
}

async function listar(categoria) { // filtra por categoria
        const filtro = {};
        if (categoria !== undefined) { // si no es undefined, se valida que sea un string no vacío y se agrega al filtro para la consulta a la base de datos.
            if (typeof categoria !== "string" || !categoria.trim()) { // si no es un string o es un string vacío, se lanza un error con el código "FILTRO_INVALIDO".
                const error = new Error("Categoría inválida");// se crea un objeto de error con el mensaje "Categoría inválida"
                error.codigo = "FILTRO_INVALIDO";// se agrega una propiedad codigo al objeto de error con el valor "FILTRO_INVALIDO"
                throw error; // se lanza el error creado anteriormente, lo que interrumpe la ejecución de la función listar y propaga el error hacia el llamador.
            }

            filtro.categoria = categoria.trim(); // si la categoría es válida, se agrega al objeto filtro con la propiedad categoria y el valor de la categoría sin espacios en blanco al inicio y al final.
        }

        const documentos = await Producto.find(filtro).lean(); // se realiza una consulta a la colección "productos" de MongoDB utilizando el modelo Producto y el objeto filtro. El método lean() se utiliza para obtener los documentos como objetos JavaScript simples en lugar de instancias de Mongoose, lo que mejora el rendimiento.
        return documentos.map(representarProducto);
 }// función que devuelve un objeto con métodos para listar, obtener por id y crear productos en MongoDB. El método listar acepta un parámetro opcional categoria para filtrar los productos por categoría. El método obtenerPorId acepta un parámetro id para buscar un producto por su identificador. El método crear acepta un objeto datos con las propiedades nombre, categoria, precio y descripcion para crear un nuevo producto en la base de datos.

async function obtenerPorId(id) {
    
    if (!mongoose.isObjectIdOrHexString(id)) { // se valida que el id sea un ObjectId válido o una cadena hexadecimal de 24 caracteres. Si no lo es, se lanza un error con el código "ID_INVALIDO".
        const error = new Error("Identificador inválido");
        error.codigo = "ID_INVALIDO";
        throw error;
    }
    const documento = await Producto.findById(id).lean();
    return documento ? representarProducto(documento) : null;
  }


async function crear(datos, usuarioId) {
    
    comprobarId(usuarioId);

    const documento = await Producto.create({
        propietario: usuarioId,
        nombre: datos.nombre,
        categoria: datos.categoria,
        precio: datos.precio,
        descripcion: datos.descripcion,
    });
    return representarProducto(documento);
}

async function reemplazar(id, datos, usuarioId) { // Modificado Unidad 15
    
    await comprobarPropiedad(id, usuarioId); // agrega en unidad 15
    
    //comprobarId(id);
    const reemplazo = {
        propietario: usuarioId,
        nombre: datos.nombre,
        categoria: datos.categoria,
        precio: datos.precio,
        descripcion: datos.descripcion,
        disponible: datos.disponible,
  };
  const documento = await Producto.findOneAndReplace(
    { _id: id, propietario: usuarioId }, reemplazo, 
    { runValidators: true, returnDocument: "after", upsert: false });
  
    return documento ? representarProducto(documento) : null;
}// fin de reemplazar


async function actualizar(id, datos,usuarioId) { // Moficada Unidad 15
       
        //comprobarId(id); no esta en la unidad 15

        await comprobarPropiedad(id, usuarioId); // agrega en unidad 15
        const cambios = {};
        for (const campo of ["precio", "disponible"]) {
            if (Object.hasOwn(datos, campo)) 
                cambios[campo] = datos[campo];
        }
        if (Object.keys(cambios).length === 0) {
            const error = new Error("Actualización vacía");
            error.codigo = "ENTRADA_INVALIDA";
            throw error;
        }
        
        const documento = await Producto.findOneAndUpdate( 
            { _id: id, propietario: usuarioId }, // agrega en unidad 15 filtro propietario
            { $set: cambios },
            { runValidators: true, returnDocument: "after", upsert: false } 
        );
        
        return documento ? representarProducto(documento) : null;
} // fin de actualizar


async function eliminar(id, usuarioId) { // Modificada Unidad 15
  
    await comprobarPropiedad(id, usuarioId);
  //comprobarId(id);
  const resultado = await Producto.deleteOne( { _id: id, propietario: usuarioId, } ); // Unidad 15 agrega filtro propietario
  return resultado.deletedCount === 1;
}

// Funcion agregada en la unidad 13
async function buscar(criterios) {
    
    const filtro = {};
    if (criterios.q !== "") {
        filtro.nombre = { $regex: escaparTexto(criterios.q), $options: "i" };
    }
    
    if (criterios.categoria !== "") {
        filtro.categoria = criterios.categoria;
    }
    
    let ordenMongo = { nombre: 1, _id: 1 };
    if (criterios.orden === "precio-asc") {
        ordenMongo = { precio: 1, _id: 1 };
    }
    if (criterios.orden === "precio-desc") {
        ordenMongo = { precio: -1, _id: 1 };
    }

    const total = await Producto.countDocuments(filtro);
    const salto = (criterios.pagina - 1) * criterios.limite;    
    const documentos = await Producto.find(filtro).sort(ordenMongo).skip(salto).limit(criterios.limite).lean();
    
    return {
        datos: documentos.map(representarProducto),
        pagina: criterios.pagina,
        limite: criterios.limite,
        total,
        paginas: Math.ceil(total / criterios.limite)
    };
}// fin funcion Nueva funcion Unidad 13

async function consultar(categoria, orden = "nombre"){ // Nueva funcion Unidad 10

    const filtro = {};
    if(categoria !== undefined){
        filtro.categoria = categoria.trim();
    }

    let ordenMongo = { nombre: 1, _id: 1 };
    if(orden === "precio-asc"){
        ordenMongo = { precio: 1, _id: 1 };
    }
    if(orden === "precio-desc"){
        ordenMongo = { precio: -1, _id: 1 };
    }
    
    const documentos = await Producto.find(filtro).sort(ordenMongo).lean();
    return documentos.map(representarProducto);
}

async function comprobarPropiedad(id, usuarioId) { // Agregada en Unidad 15
    

/* console.log("Dentro de comprobarPropiedad" + {
  usuarioIdPresente: typeof usuarioId === "string" && usuarioId.length > 0,
  usuarioIdValido: mongoose.isObjectIdOrHexString(usuarioId),
}); */ // bloque de control 

    comprobarId(id);
    
    if (!mongoose.isObjectIdOrHexString(usuarioId)) {
        const error = new Error("Iniciá sesión para continuar.");
        error.estadoPermiso = 401;
        throw error;
    }
    
    const documento = await Producto.findById(id).lean();
    if (!documento) {
        const error = new Error("El registro no existe.");
        error.estadoPermiso = 404;
        throw error;
    }
    
    if (documento.propietario?.toString() !== usuarioId) {
        const error = new Error("Solo la cuenta creadora puede realizar esta acción.",);
        error.estadoPermiso = 403;
        throw error;
    }
    
    return documento;
}



    return { listar, 
        obtenerPorId, 
        crear,
        obtenerAutor, // agregada en unidad 15
        reemplazar, 
        actualizar, 
        eliminar, 
        consultar, 
        buscar, 
        comprobarPropiedad }; 
} 

module.exports = { CrearServicioProductosMongo };
