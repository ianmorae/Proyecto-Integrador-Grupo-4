// Carrera.js: el modelo de las carreras (RF-24).
const mongoose = require('mongoose');

const carreraSchema = new mongoose.Schema(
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
    // Código de la escuela a la que pertenece.
    escuela: {
      type: String,
      required: [true, 'Falta la escuela'],
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Carrera', carreraSchema, 'carreras');
