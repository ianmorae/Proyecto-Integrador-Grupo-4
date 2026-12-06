// Notificacion.js: el modelo de las notificaciones del sistema (HU-17).
const mongoose = require('mongoose');

const notificacionSchema = new mongoose.Schema(
  {
    // Correo institucional del usuario que recibe la notificación.
    destinatario: {
      type: String,
      required: [true, 'Falta el destinatario'],
      trim: true,
      lowercase: true
    },
    // Qué pasó con el curso: Envío a revisión, Aprobación o Publicación.
    tipo: {
      type: String,
      default: ''
    },
    mensaje: {
      type: String,
      required: [true, 'Falta el mensaje'],
      trim: true
    },
    // Identificador del curso al que se refiere, para abrir su detalle.
    curso: {
      type: String,
      default: ''
    },
    leida: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notificacion', notificacionSchema, 'notificaciones');
