// notificaciones.js: crea las notificaciones que se envían al cambiar el estado de un curso (HU-17).
const Notificacion = require('../models/Notificacion');
const Usuario = require('../models/Usuario');
const Escuela = require('../models/Escuela');
const { enviarCorreo } = require('./correo');
const eventos = require('./eventos');

// Guarda una notificación para cada correo recibido.
async function guardar(correos, tipo, mensaje, curso) {
  const destinatarios = [...new Set(correos.filter(Boolean))];

  if (destinatarios.length === 0) {
    return;
  }

  await Notificacion.insertMany(
    destinatarios.map((correo) => ({
      destinatario: correo,
      tipo,
      mensaje,
      curso: String(curso._id)
    }))
  );

  // Lab 17: avisa al instante a las páginas abiertas de los destinatarios.
  eventos.avisar(destinatarios, 'notificacion', { mensaje, curso: String(curso._id) });

  // Lab 18: también se envía por correo. No se espera para no hacer lenta la respuesta.
  enviarCorreo(destinatarios, mensaje, curso).catch((error) => {
    console.error('No se pudo enviar el correo:', error.message);
  });
}

// Notifica a todos los usuarios activos que tienen el rol indicado.
async function notificarRol(rol, tipo, mensaje, curso) {
  const usuarios = await Usuario.find({ rol, estado: 'Activo' });
  await guardar(usuarios.map((usuario) => usuario.correoInstitucional), tipo, mensaje, curso);
}

// Notifica al Director de la escuela del curso.
async function notificarDirector(tipo, mensaje, curso) {
  const escuela = await Escuela.findOne({ codigo: curso.escuela });

  if (escuela) {
    await guardar([escuela.director], tipo, mensaje, curso);
  }
}

// Avisa según el estado al que pasó el curso.
// Si algo falla, solo se registra en la terminal: el cambio de estado ya se guardó.
async function notificarCambioEstado(curso) {
  try {
    const nombre = '«' + curso.nombreOficial + '»';

    if (curso.estado === 'En desarrollo') {
      await notificarRol('Desarrollo Curricular', 'Envío a revisión', 'El curso ' + nombre + ' fue enviado a revisión.', curso);
    }

    if (curso.estado === 'Aprobado') {
      await notificarDirector('Aprobación', 'El curso ' + nombre + ' fue aprobado por Desarrollo Curricular.', curso);

      // RF-18 y RF-63: Vicerrectoría recibe el aviso para trasladar el curso a Power Campus.
      await notificarRol('Vicerrectoría', 'Aprobación', 'El curso ' + nombre + ' fue aprobado y está listo para trasladarlo a Power Campus.', curso);
    }

    if (curso.estado === 'En producción') {
      await notificarDirector('Publicación', 'El curso ' + nombre + ' fue publicado y está en producción.', curso);
    }
  } catch (error) {
    console.error('No se pudo crear la notificación:', error.message);
  }
}

module.exports = { notificarCambioEstado };
