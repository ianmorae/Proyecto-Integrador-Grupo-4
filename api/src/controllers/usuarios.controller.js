// usuarios.controller.js: recibe las peticiones de /api/v1/usuarios y responde.
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const usuarios = require('../data/usuarios');

// Roles del sistema (RF-14). Cada usuario tiene uno solo (HU-05).
const ROLES = ['Administrador', 'Rectoría', 'Vicerrectoría', 'Director de Escuela', 'Desarrollo Curricular'];

// Roles que solo puede tener un usuario (RF-15).
const ROLES_UNICOS = ['Administrador', 'Rectoría', 'Vicerrectoría'];

// Opciones de sexo del formulario (RF-08).
const SEXOS = ['Femenino', 'Masculino', 'Prefiere no decirlo'];

// Imágenes de perfil disponibles (RF-09).
const AVATARES = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10'];

// Política de contraseñas (RF-03): de 8 a 15 letras o números, con mayúscula, minúscula y número.
const POLITICA_CONTRASENA = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])[A-Za-z0-9]{8,15}$/;

// Mensaje para cada campo obligatorio.
const OBLIGATORIOS = {
  identificacion: 'Falta la identificación',
  nombre: 'Falta el nombre',
  primerApellido: 'Falta el primer apellido',
  segundoApellido: 'Falta el segundo apellido',
  fechaNacimiento: 'Falta la fecha de nacimiento',
  sexo: 'Falta el sexo',
  correoInstitucional: 'Falta el correo institucional',
  correoPersonal: 'Falta el correo personal',
  celular: 'Falta el celular',
  rol: 'Falta el rol',
  imagen: 'Falta la imagen de perfil'
};

// Revisa los datos recibidos. Devuelve un mensaje de error o null.
function validar(datos) {
  // Un campo falta si no llega, si no es texto o si solo tiene espacios.
  const faltante = Object.keys(OBLIGATORIOS).find(
    (campo) => typeof datos[campo] !== 'string' || datos[campo].trim() === ''
  );
  if (faltante) {
    return OBLIGATORIOS[faltante];
  }

  // Cédula costarricense: un dígito, guion, cuatro dígitos, guion y cuatro dígitos.
  if (!/^[1-9]-[0-9]{4}-[0-9]{4}$/.test(datos.identificacion)) {
    return 'La identificación debe tener el formato 1-1111-1111';
  }

  if (!/^[^\s@]+@ucenfotec\.ac\.cr$/i.test(datos.correoInstitucional)) {
    return 'El correo institucional debe terminar en @ucenfotec.ac.cr';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correoPersonal)) {
    return 'El correo personal no es válido';
  }

  if (!/^[0-9]{8}$/.test(datos.celular)) {
    return 'El celular debe tener 8 dígitos';
  }

  // La fecha llega como AAAA-MM-DD y no puede ser posterior a hoy.
  const fecha = new Date(datos.fechaNacimiento + 'T00:00:00');
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(datos.fechaNacimiento) ||
      Number.isNaN(fecha.getTime()) || fecha > new Date()) {
    return 'La fecha de nacimiento no es válida';
  }

  if (!SEXOS.includes(datos.sexo)) {
    return 'Sexo no válido';
  }

  if (!ROLES.includes(datos.rol)) {
    return 'Rol no válido';
  }

  if (!AVATARES.includes(datos.imagen)) {
    return 'Imagen de perfil no válida';
  }

  return null;
}

// Devuelve una copia del usuario sin la contraseña. El hash nunca sale de la API.
function sinContrasena(usuario) {
  const { contrasenaHash, ...datos } = usuario;
  return datos;
}

// Revisa si otro usuario ya tiene un rol que solo puede tener uno.
function rolOcupado(rol, id) {
  return ROLES_UNICOS.includes(rol) &&
    usuarios.some((otro) => otro.rol === rol && otro._id !== id);
}

// Busca un usuario por su id. Devuelve undefined si no existe.
function buscar(id) {
  return usuarios.find((usuario) => usuario._id === id);
}

// GET /api/v1/usuarios o GET /api/v1/usuarios?rol=Director de Escuela
function listar(req, res) {
  const { rol } = req.query;
  const resultado = rol
    ? usuarios.filter((usuario) => usuario.rol === rol)
    : usuarios;
  res.json(resultado.map(sinContrasena));
}

// GET /api/v1/usuarios/:id
function obtener(req, res) {
  const usuario = buscar(req.params.id);
  if (!usuario) {
    return res.status(404).json({ mensaje: 'El usuario no existe' });
  }
  res.json(sinContrasena(usuario));
}

// POST /api/v1/usuarios
function crear(req, res) {
  // Si la petición llega sin cuerpo, se usa un objeto vacío para responder 400 y no 500.
  const datos = req.body || {};

  const error = validar(datos);
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const {
    identificacion, nombre, primerApellido, segundoApellido, fechaNacimiento,
    sexo, correoInstitucional, correoPersonal, celular, rol, imagen, contrasena
  } = datos;

  // La contraseña solo se pide al registrar (RF-03).
  if (!contrasena || !POLITICA_CONTRASENA.test(contrasena)) {
    return res.status(400).json({
      mensaje: 'La contraseña debe tener entre 8 y 15 caracteres, con mayúscula, minúscula y número'
    });
  }

  if (usuarios.some((usuario) => usuario.identificacion === identificacion)) {
    return res.status(409).json({ mensaje: 'Ya existe un usuario con esa identificación' });
  }

  if (usuarios.some((usuario) => usuario.correoInstitucional.toLowerCase() === correoInstitucional.toLowerCase())) {
    return res.status(409).json({ mensaje: 'Ya existe un usuario con ese correo institucional' });
  }

  if (rolOcupado(rol, null)) {
    return res.status(409).json({ mensaje: `Ya existe un usuario con el rol ${rol}` });
  }

  // Se guarda solo el hash de la contraseña, nunca la contraseña.
  const usuario = {
    _id: crypto.randomUUID(),
    identificacion,
    nombre,
    primerApellido,
    segundoApellido,
    fechaNacimiento,
    sexo,
    correoInstitucional,
    correoPersonal,
    celular,
    rol,
    imagen,
    contrasenaHash: bcrypt.hashSync(contrasena, 10),
    estado: 'Activo'
  };

  usuarios.push(usuario);
  res.status(201).json({ mensaje: 'Usuario registrado', usuario: sinContrasena(usuario) });
}

// PUT /api/v1/usuarios/:id
function actualizar(req, res) {
  // Si la petición llega sin cuerpo, se usa un objeto vacío para responder 400 y no 500.
  const datos = req.body || {};

  const usuario = buscar(req.params.id);
  if (!usuario) {
    return res.status(404).json({ mensaje: 'El usuario no existe' });
  }

  const error = validar(datos);
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const {
    identificacion, nombre, primerApellido, segundoApellido, fechaNacimiento,
    sexo, correoInstitucional, correoPersonal, celular, rol, imagen
  } = datos;

  const identificacionRepetida = usuarios.some(
    (otro) => otro.identificacion === identificacion && otro._id !== usuario._id
  );
  if (identificacionRepetida) {
    return res.status(409).json({ mensaje: 'Ya existe un usuario con esa identificación' });
  }

  const correoRepetido = usuarios.some(
    (otro) => otro.correoInstitucional.toLowerCase() === correoInstitucional.toLowerCase() &&
      otro._id !== usuario._id
  );
  if (correoRepetido) {
    return res.status(409).json({ mensaje: 'Ya existe un usuario con ese correo institucional' });
  }

  if (rolOcupado(rol, usuario._id)) {
    return res.status(409).json({ mensaje: `Ya existe un usuario con el rol ${rol}` });
  }

  // El _id, el estado y la contraseña no cambian al editar:
  // el administrador no conoce ni cambia la contraseña de otros usuarios.
  usuario.identificacion = identificacion;
  usuario.nombre = nombre;
  usuario.primerApellido = primerApellido;
  usuario.segundoApellido = segundoApellido;
  usuario.fechaNacimiento = fechaNacimiento;
  usuario.sexo = sexo;
  usuario.correoInstitucional = correoInstitucional;
  usuario.correoPersonal = correoPersonal;
  usuario.celular = celular;
  usuario.rol = rol;
  usuario.imagen = imagen;

  // Si el usuario se edita a sí mismo, se actualiza también su sesión.
  if (req.session.usuario && req.session.usuario.id === usuario._id) {
    req.session.usuario = datosSesion(usuario);
  }

  res.json({ mensaje: 'Usuario actualizado', usuario: sinContrasena(usuario) });
}

// PATCH /api/v1/usuarios/:id/estado
// El usuario no se elimina: se activa o se desactiva (RF-22).
function cambiarEstado(req, res) {
  // Si la petición llega sin cuerpo, se usa un objeto vacío para responder 400 y no 500.
  const datos = req.body || {};

  const usuario = buscar(req.params.id);
  if (!usuario) {
    return res.status(404).json({ mensaje: 'El usuario no existe' });
  }

  const { estado } = datos;
  if (estado !== 'Activo' && estado !== 'Inactivo') {
    return res.status(400).json({ mensaje: 'Estado no válido' });
  }

  // El administrador no puede desactivarse a sí mismo.
  if (req.session.usuario && req.session.usuario.id === usuario._id) {
    return res.status(400).json({ mensaje: 'No puedes cambiar el estado de tu propio usuario' });
  }

  usuario.estado = estado;
  res.json({
    mensaje: `El usuario ${usuario.nombre} ahora está ${estado.toLowerCase()}`,
    usuario: sinContrasena(usuario)
  });
}

// Datos del usuario que se guardan en la sesión (los mismos que usa sesiones.controller.js).
function datosSesion(usuario) {
  return {
    id: usuario._id,
    nombre: usuario.nombre,
    apellidos: `${usuario.primerApellido || ''} ${usuario.segundoApellido || ''}`.trim(),
    correo: usuario.correoInstitucional,
    rol: usuario.rol,
    imagen: usuario.imagen || 'A1'
  };
}

// GET /api/v1/perfil
// Cualquier usuario con sesión consulta sus propios datos (RF-09).
function obtenerPerfil(req, res) {
  const usuario = buscar(req.session.usuario.id);
  if (!usuario) {
    return res.status(404).json({ mensaje: 'El usuario no existe' });
  }
  res.json(sinContrasena(usuario));
}

// PATCH /api/v1/perfil/imagen
// Cualquier usuario con sesión cambia su propia imagen de perfil (RF-10).
function cambiarImagenPerfil(req, res) {
  // Si la petición llega sin cuerpo, se usa un objeto vacío para responder 400 y no 500.
  const datos = req.body || {};

  const usuario = buscar(req.session.usuario.id);
  if (!usuario) {
    return res.status(404).json({ mensaje: 'El usuario no existe' });
  }

  const { imagen } = datos;
  if (!AVATARES.includes(imagen)) {
    return res.status(400).json({ mensaje: 'Imagen de perfil no válida' });
  }

  usuario.imagen = imagen;
  req.session.usuario = datosSesion(usuario);

  res.json({ mensaje: 'Imagen de perfil actualizada', usuario: sinContrasena(usuario) });
}

module.exports = {
  listar,
  obtener,
  crear,
  actualizar,
  cambiarEstado,
  obtenerPerfil,
  cambiarImagenPerfil
};
