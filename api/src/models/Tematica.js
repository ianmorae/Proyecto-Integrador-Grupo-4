// Tematica.js: el modelo de las temáticas. Define la forma y las reglas.
const mongoose = require('mongoose');

const tematicaSchema = new mongoose.Schema(
  {
    codigo: {
      type: Number,
      required: true,
      unique: true
    },
    nombre: {
      type: String,
      required: [true, 'Falta el nombre'],
      trim: true
    },
    descripcion: {
      type: String,
      default: '',
      trim: true
    }
  },
  { timestamps: true }
);

// El tercer dato es el nombre exacto de la colección en MongoDB.
module.exports = mongoose.model('Tematica', tematicaSchema, 'tematicas');
