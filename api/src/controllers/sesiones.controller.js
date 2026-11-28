const bcrypt = require('bcryptjs');
const { OAuth2Client } = require('google-auth-library');
const usuarios = require('../data/usuarios');

const clienteGoogle = new OAuth2Client();

function datosPublicos(usuario) {
  return {
    id: usuario._id,
    nombre: usuario.nombre,
    apellidos: `${usuario.primerApellido || ''} ${usuario.segundoApellido || ''}`.trim(),
    correo: usuario.correoInstitucional,
    rol: usuario.rol,
    imagen: usuario.imagen || 'A1'
  };
}

// Devuelve la configuración pública necesaria para Google.
function configuracionGoogle(req, res) {
  res.json({
    clientId: process.env.GOOGLE_CLIENT_ID || ''
  });
}

// Iniciar sesión con correo y contraseña.
async function iniciarSesion(req, res) {
  const { correo, contrasena } = req.body;

  if (!correo || !contrasena) {
    return res.status(400).json({
      mensaje: 'Debes ingresar el correo y la contraseña.'
    });
  }

  const usuario = usuarios.find(
    (u) => u.correoInstitucional.toLowerCase() === correo.trim().toLowerCase()
  );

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

  req.session.usuario = datosPublicos(usuario);

  res.json({
    mensaje: 'Inicio de sesión exitoso.',
    usuario: req.session.usuario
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

    const usuario = usuarios.find(
      (u) => u.correoInstitucional.toLowerCase() ===
        datosGoogle.email.toLowerCase()
    );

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

    req.session.usuario = datosPublicos(usuario);

    res.json({
      mensaje: 'Inicio de sesión exitoso.',
      usuario: req.session.usuario
    });

  } catch (error) {
    res.status(401).json({
      mensaje: 'No se pudo verificar tu cuenta de Google.'
    });
  }
}

// Consultar la sesión actual.
function obtenerSesion(req, res) {
  res.json({
    usuario: req.session.usuario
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