// CasaCertificadora.js: el modelo de las casas certificadoras.
const mongoose = require('mongoose');

const casaSchema = new mongoose.Schema(
  {
    codigo: {
      type: Number,
      required: [true, 'Falta el código'],
      unique: true,
      min: [1, 'El código debe ser un número entero mayor o igual a 1'],
      validate: {
        validator: Number.isInteger,
        message: 'El código debe ser un número entero mayor o igual a 1'
      }
    },
    nombre: {
      type: String,
      required: [true, 'Falta el nombre'],
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('CasaCertificadora', casaSchema, 'casasCertificadoras');
