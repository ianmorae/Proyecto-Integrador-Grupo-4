// usuarios.controller.js: recibe las peticiones de /api/v1/usuarios y /api/v1/perfil y responde.
const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');
const Rol = require('../models/Rol');

// Roles que solo puede tener un usuario (RF-15).
const ROLES_UNICOS = ['Administrador', 'Rectoría', 'Vicerrectoría'];

// Imágenes de perfil disponibles (RF-09).
const AVATARES = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10'];

// Política de contraseñas (RF-03): de 8 a 15 letras o números, con mayúscula, minúscula y número.
const POLITICA_CONTRASENA = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])[A-Za-z0-9]{8,15}$/;

// Revisa si otro usuario ya tiene un rol que solo puede tener uno.
async function rolOcupado(rol, id) {
  if (!ROLES_UNICOS.includes(rol)) {
    return false;
  }
  const otro = await Usuario.findOne({ rol });
  return otro !== null && String(otro._id) !== String(id);
}

// El rol tiene que existir en la colección roles (RF-14, documento de diseño).
async function rolNoExiste(rol) {
  return !(await Rol.exists({ nombre: String(rol) }));
}

// Datos del usuario que se guardan en la sesión (los mismos que usa sesiones.controller.js).
function datosSesion(usuario) {
  return {
    id: String(usuario._id),
    nombre: usuario.nombre,
    apellidos: `${usuario.primerApellido || ''} ${usuario.segundoApellido || ''}`.trim(),
    correo: usuario.correoInstitucional,
    rol: usuario.rol,
    imagen: usuario.imagen || 'A1'
  };
}

// Indica si el usuario es el que tiene la sesión abierta.
function esLaSesion(req, usuario) {
  return req.session.usuario && req.session.usuario.id === String(usuario._id);
}

// GET /api/v1/usuarios o GET /api/v1/usuarios?rol=Director de Escuela
async function listar(req, res) {
  const { rol } = req.query;
  const filtro = rol ? { rol: String(rol) } : {};
  const usuarios = await Usuario.find(filtro).sort({ _id: 1 });
  res.json(usuarios);
}

// GET /api/v1/usuarios/:id
async function obtener(req, res) {
  const usuario = await Usuario.findById(req.params.id);
  if (!usuario) {
    return res.status(404).json({ mensaje: 'El usuario no existe' });
  }
  res.json(usuario);
}

// POST /api/v1/usuarios
async function crear(req, res) {
  const {
    identificacion, nombre, primerApellido, segundoApellido, fechaNacimiento,
    sexo, correoInstitucional, correoPersonal, celular, rol, imagen, contrasena
  } = req.body || {};

  const usuario = new Usuario({
    identificacion, nombre, primerApellido, segundoApellido, fechaNacimiento,
    sexo, correoInstitucional, correoPersonal, celular, rol, imagen
  });

  // Primero se revisan los datos con las reglas del esquema.
  await usuario.validate();

  // La contraseña solo se pide al registrar (RF-03).
  if (typeof contrasena !== 'string' || !POLITICA_CONTRASENA.test(contrasena)) {
    return res.status(400).json({
      mensaje: 'La contraseña debe tener entre 8 y 15 caracteres, con mayúscula, minúscula y número'
    });
  }

  if (await rolNoExiste(usuario.rol)) {
    return res.status(400).json({ mensaje: 'Rol no válido' });
  }

  if (await rolOcupado(usuario.rol, null)) {
    return res.status(409).json({ mensaje: `Ya existe un usuario con el rol ${usuario.rol}` });
  }

  // Se guarda solo el hash de la contraseña, nunca la contraseña.
  usuario.contrasenaHash = await bcrypt.hash(contrasena, 10);

  // Si la identificación o el correo se repiten, manejarErrores responde 409.
  await usuario.save();
  res.status(201).json({ mensaje: 'Usuario registrado', usuario });
}

// PUT /api/v1/usuarios/:id
async function actualizar(req, res) {
  const {
    identificacion = '', nombre = '', primerApellido = '', segundoApellido = '', fechaNacimiento = '',
    sexo = '', correoInstitucional = '', correoPersonal = '', celular = '', rol = '', imagen = ''
  } = req.body || {};

  if (rol !== '' && await rolNoExiste(rol)) {
    return res.status(400).json({ mensaje: 'Rol no válido' });
  }

  if (await rolOcupado(rol, req.params.id)) {
    return res.status(409).json({ mensaje: `Ya existe un usuario con el rol ${rol}` });
  }

  // El estado y la contraseña no cambian al editar:
  // el administrador no conoce ni cambia la contraseña de otros usuarios.
  const usuario = await Usuario.findByIdAndUpdate(
    req.params.id,
    {
      identificacion, nombre, primerApellido, segundoApellido, fechaNacimiento,
      sexo, correoInstitucional, correoPersonal, celular, rol, imagen
    },
    { returnDocument: 'after', runValidators: true }
  );
  if (!usuario) {
    return res.status(404).json({ mensaje: 'El usuario no existe' });
  }

  // Si el usuario se edita a sí mismo, se actualiza también su sesión.
  if (esLaSesion(req, usuario)) {
    req.session.usuario = datosSesion(usuario);
  }

  res.json({ mensaje: 'Usuario actualizado', usuario });
}

// PATCH /api/v1/usuarios/:id/estado
// El usuario no se elimina: se activa o se desactiva (RF-22).
// Cierra las sesiones abiertas de un usuario (RF-07: un usuario inactivo pierde el acceso).
// express-session guarda las sesiones en su almacén (req.sessionStore): se buscan las de ese usuario
// y se borran, así su próxima petición responde 401 y vuelve al inicio de sesión.
function cerrarSesionesDe(almacen, idUsuario) {
  return new Promise((resolve) => {
    almacen.all((error, sesiones) => {
      if (error || !sesiones) {
        return resolve();
      }

      Object.keys(sesiones).forEach((id) => {
        const usuarioSesion = sesiones[id].usuario;

        if (usuarioSesion && String(usuarioSesion.id) === String(idUsuario)) {
          almacen.destroy(id, () => {});
        }
      });

      resolve();
    });
  });
}

async function cambiarEstado(req, res) {
  const { estado } = req.body || {};

  const usuario = await Usuario.findById(req.params.id);
  if (!usuario) {
    return res.status(404).json({ mensaje: 'El usuario no existe' });
  }

  if (estado !== 'Activo' && estado !== 'Inactivo') {
    return res.status(400).json({ mensaje: 'Estado no válido' });
  }

  // El administrador no puede desactivarse a sí mismo.
  if (esLaSesion(req, usuario)) {
    return res.status(400).json({ mensaje: 'No puedes cambiar el estado de tu propio usuario' });
  }

  usuario.estado = estado;
  await usuario.save();

  // Al inactivarlo, si tenía la sesión abierta, se le cierra en ese momento.
  if (estado === 'Inactivo') {
    await cerrarSesionesDe(req.sessionStore, usuario._id);
  }

  res.json({
    mensaje: `El usuario ${usuario.nombre} ahora está ${estado.toLowerCase()}`,
    usuario
  });
}

// GET /api/v1/perfil
// Cualquier usuario con sesión consulta sus propios datos (RF-09).
async function obtenerPerfil(req, res) {
  const usuario = await Usuario.findById(req.session.usuario.id);
  if (!usuario) {
    return res.status(404).json({ mensaje: 'El usuario no existe' });
  }
  res.json(usuario);
}

// PATCH /api/v1/perfil/imagen
// Cualquier usuario con sesión cambia su propia imagen de perfil (RF-10).
async function cambiarImagenPerfil(req, res) {
  const { imagen } = req.body || {};

  if (!AVATARES.includes(imagen)) {
    return res.status(400).json({ mensaje: 'Imagen de perfil no válida' });
  }

  const usuario = await Usuario.findByIdAndUpdate(
    req.session.usuario.id,
    { imagen },
    { returnDocument: 'after', runValidators: true }
  );
  if (!usuario) {
    return res.status(404).json({ mensaje: 'El usuario no existe' });
  }

  req.session.usuario = datosSesion(usuario);
  res.json({ mensaje: 'Imagen de perfil actualizada', usuario });
}

module.exports = {
  listar,
  obtener,
  crear,
  actualizar,
  cambiarEstado,
  obtenerPerfil,
  cambiarImagenPerfil,
  datosSesion
};
