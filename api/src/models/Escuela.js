// Escuela.js: el modelo de las escuelas (RF-23).
const mongoose = require('mongoose');

const escuelaSchema = new mongoose.Schema(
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
    // Correo institucional del usuario con el rol Director de Escuela.
    director: {
      type: String,
      required: [true, 'Falta el director'],
      trim: true,
      lowercase: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Escuela', escuelaSchema, 'escuelas');
