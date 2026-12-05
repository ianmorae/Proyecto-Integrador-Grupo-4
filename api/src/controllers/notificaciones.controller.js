// notificaciones.controller.js: recibe las peticiones de /api/v1/notificaciones y responde (HU-17).
const mongoose = require('mongoose');
const Notificacion = require('../models/Notificacion');

// Cantidad máxima de notificaciones que se muestran en la campana.
const MAXIMO = 20;

// GET /api/v1/notificaciones
// Devuelve las notificaciones del usuario con la sesión abierta, de la más reciente a la más antigua.
async function listar(req, res) {
  const destinatario = req.session.usuario.correo;

  const notificaciones = await Notificacion.find({ destinatario })
    .sort({ createdAt: -1 })
    .limit(MAXIMO);

  const noLeidas = await Notificacion.countDocuments({ destinatario, leida: false });

  res.json({ noLeidas, notificaciones });
}

// PATCH /api/v1/notificaciones/:id/leida
// Marca una notificación como leída. Solo su destinatario puede hacerlo.
async function marcarLeida(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ mensaje: 'El identificador de la notificación no es válido.' });
  }

  const notificacion = await Notificacion.findOne({
    _id: req.params.id,
    destinatario: req.session.usuario.correo
  });

  if (!notificacion) {
    return res.status(404).json({ mensaje: 'La notificación no existe.' });
  }

  notificacion.leida = true;
  await notificacion.save();

  res.json({ mensaje: 'Notificación marcada como leída.', notificacion });
}

// PATCH /api/v1/notificaciones/leidas
// Marca como leídas todas las notificaciones del usuario.
async function marcarTodas(req, res) {
  await Notificacion.updateMany(
    { destinatario: req.session.usuario.correo, leida: false },
    { leida: true }
  );

  res.json({ mensaje: 'Todas las notificaciones se marcaron como leídas.' });
}

module.exports = { listar, marcarLeida, marcarTodas };
