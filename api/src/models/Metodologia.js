// Metodologia.js: el modelo de las metodologías de aprendizaje.
const mongoose = require('mongoose');

const metodologiaSchema = new mongoose.Schema(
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
      required: [true, 'Falta la descripción'],
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Metodologia', metodologiaSchema, 'metodologias');
