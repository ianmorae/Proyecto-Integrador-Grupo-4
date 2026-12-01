// NivelComplejidad.js: el modelo de los niveles de complejidad.
const mongoose = require('mongoose');

// Niveles que se pueden elegir en el formulario.
const OPCIONES_NIVEL = ['Básico', 'Intermedio', 'Avanzado', 'Certificación', 'Nivel variable'];

const nivelSchema = new mongoose.Schema(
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
    nivel: {
      type: String,
      required: [true, 'Falta el nivel'],
      enum: {
        values: OPCIONES_NIVEL,
        message: 'El nivel debe ser Básico, Intermedio, Avanzado, Certificación o Nivel variable'
      }
    },
    descripcion: {
      type: String,
      required: [true, 'Falta la descripción'],
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('NivelComplejidad', nivelSchema, 'nivelesComplejidad');
