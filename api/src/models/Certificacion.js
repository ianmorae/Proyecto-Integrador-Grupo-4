// Certificacion.js: el modelo de las certificaciones.
const mongoose = require('mongoose');

const certificacionSchema = new mongoose.Schema(
  {
    codigo: {
      type: String,
      required: [true, 'Falta el código'],
      unique: true,
      trim: true
    },
    nombre: {
      type: String,
      required: [true, 'Falta el nombre'],
      trim: true
    },
    // Código de la casa certificadora a la que pertenece.
    casa: {
      type: Number,
      required: [true, 'Falta la casa certificadora']
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Certificacion', certificacionSchema, 'certificaciones');
