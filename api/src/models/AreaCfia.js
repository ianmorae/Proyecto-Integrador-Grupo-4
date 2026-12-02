// AreaCfia.js: el modelo de las áreas CFIA. Define la forma y las reglas.
const mongoose = require('mongoose');

const areaCfiaSchema = new mongoose.Schema(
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

module.exports = mongoose.model('AreaCfia', areaCfiaSchema, 'areasCfia');
