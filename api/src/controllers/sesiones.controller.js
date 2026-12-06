const bcrypt = require('bcryptjs');
const { OAuth2Client } = require('google-auth-library');
const Usuario = require('../models/Usuario');
const { datosSesion } = require('./usuarios.controller');
const { permisosDe } = require('../config/permisos');

const clienteGoogle = new OAuth2Client();

// Devuelve la configuración pública necesaria para Google.
function configuracionGoogle(req, res) {
  res.json({
    clientId: process.env.GOOGLE_CLIENT_ID || ''
  });
}

// Iniciar sesión con correo y contraseña.
async function iniciarSesion(req, res) {
  const { correo, contrasena } = req.body || {};

  if (typeof correo !== 'string' || typeof contrasena !== 'string' || !correo.trim() || !contrasena) {
    return res.status(400).json({
      mensaje: 'Debes ingresar el correo y la contraseña.'
    });
  }

  // El hash no sale en las consultas: aquí se pide con select('+contrasenaHash').
  const usuario = await Usuario.findOne({
    correoInstitucional: correo.trim().toLowerCase()
  }).select('+contrasenaHash');

  if (!usuario || !usuario.contrasenaHash) {
    return res.status(401).json({
      mensaje: 'Correo o contraseña incorrectos.'
    });
  }

  const coincide = await bcrypt.compare(
    contrasena,
    usuario.contrasenaHash
  );

  if (!coincide) {
    return res.status(401).json({
      mensaje: 'Correo o contraseña incorrectos.'
    });
  }

  if (usuario.estado !== 'Activo') {
    return res.status(403).json({
      mensaje: 'Tu usuario está inactivo. Contacta al administrador.'
    });
  }

  req.session.usuario = datosSesion(usuario);

  res.json({
    mensaje: 'Inicio de sesión exitoso.',
    usuario: req.session.usuario,
    permisos: permisosDe(req.session.usuario.rol)
  });
}

// Iniciar sesión mediante una cuenta institucional de Google.
async function iniciarSesionGoogle(req, res) {
  try {
    const { credential } = req.body;

    if (!credential || !process.env.GOOGLE_CLIENT_ID) {
      return res.status(400).json({
        mensaje: 'No está configurada la autenticación de Google.'
      });
    }

    const ticket = await clienteGoogle.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const datosGoogle = ticket.getPayload();

    if (
      !datosGoogle ||
      !datosGoogle.email_verified ||
      !datosGoogle.email.toLowerCase().endsWith('@ucenfotec.ac.cr')
    ) {
      return res.status(401).json({
        mensaje: 'Debes utilizar una cuenta institucional de Google.'
      });
    }

    const usuario = await Usuario.findOne({
      correoInstitucional: datosGoogle.email.toLowerCase()
    });

    if (!usuario) {
      return res.status(401).json({
        mensaje: 'Tu cuenta no está registrada en el sistema.'
      });
    }

    if (usuario.estado !== 'Activo') {
      return res.status(403).json({
        mensaje: 'Tu usuario está inactivo. Contacta al administrador.'
      });
    }

    req.session.usuario = datosSesion(usuario);

    res.json({
      mensaje: 'Inicio de sesión exitoso.',
      usuario: req.session.usuario,
      permisos: permisosDe(req.session.usuario.rol)
    });

  } catch (error) {
    res.status(401).json({
      mensaje: 'No se pudo verificar tu cuenta de Google.'
    });
  }
}

// Consultar la sesión actual, con los permisos de su rol (Lab 19).
function obtenerSesion(req, res) {
  const usuario = req.session.usuario;

  res.json({
    usuario,
    permisos: usuario ? permisosDe(usuario.rol) : []
  });
}

// Cerrar la sesión.
function cerrarSesion(req, res) {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        mensaje: 'No se pudo cerrar la sesión.'
      });
    }

    res.clearCookie('sgc.sid');

    res.json({
      mensaje: 'Sesión cerrada correctamente.'
    });
  });
}

module.exports = {
  configuracionGoogle,
  iniciarSesion,
  iniciarSesionGoogle,
  obtenerSesion,
  cerrarSesion
};