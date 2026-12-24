const mongoose = require("mongoose");

const productoSchema = new mongoose.Schema(
  {
    propietario: { // nuevo campo T15 para almacenar el ID del usuario propietario del producto
      type: mongoose.Schema.Types.ObjectId,
      ref: "Usuario",
      required: true,
      immutable: true,
    },
    nombre: { type: String, required: true, trim: true },
    categoria: { type: String, required: true, trim: true },
    precio: { type: Number, required: true, min: 1 },
    descripcion: { type: String, required: true, trim: true },
    disponible: { type: Boolean,  default: true },
  },
  { collection: "productos" },
);

const Producto = mongoose.model("Producto", productoSchema); // define el modelo de datos para la colección "productos" en MongoDB, utilizando el esquema definido anteriormente.

module.exports = { Producto };
