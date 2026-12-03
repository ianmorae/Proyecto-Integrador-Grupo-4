// escuelas.controller.js: recibe las peticiones de /api/v1/escuelas y responde.
const Escuela = require('../models/Escuela');
const Carrera = require('../models/Carrera');
const Usuario = require('../models/Usuario');
const Curso = require('../models/Curso');

// Compara textos sin importar mayúsculas y minúsculas.
const SIN_MAYUSCULAS = { locale: 'es', strength: 2 };

// Revisa las reglas que el esquema no cubre. Devuelve { estado, mensaje } o null.
async function revisar(escuela) {
  // El director debe ser un usuario con el rol Director de Escuela.
  const esDirector = await Usuario.exists({ correoInstitucional: escuela.director, rol: 'Director de Escuela' });
  if (esDirector === null) {
    return { estado: 400, mensaje: 'El director no es un usuario con el rol Director de Escuela' };
  }

  const otra = await Escuela.findOne({ codigo: escuela.codigo }).collation(SIN_MAYUSCULAS);
  if (otra && String(otra._id) !== String(escuela._id)) {
    return { estado: 409, mensaje: 'Ya existe una escuela con ese código' };
  }

  return null;
}

// Indica si alguna carrera o curso usa el código de la escuela.
async function escuelaEnUso(codigo) {
  const enCursos = await Curso.exists({ escuela: codigo }) !== null;
  return enCursos || await Carrera.exists({ escuela: codigo }) !== null;
}

// GET /api/v1/escuelas
async function listar(req, res) {
  const escuelas = await Escuela.find().sort({ codigo: 1 });
  res.json(escuelas);
}

// GET /api/v1/escuelas/:id
async function obtener(req, res) {
  const escuela = await Escuela.findById(req.params.id);
  if (!escuela) {
    return res.status(404).json({ mensaje: 'La escuela no existe' });
  }
  res.json(escuela);
}

// POST /api/v1/escuelas
async function crear(req, res) {
  const { codigo, nombre, director } = req.body || {};

  // Primero se validan los datos con el esquema y después las demás reglas.
  const escuela = new Escuela({ codigo, nombre, director });
  await escuela.validate();

  const error = await revisar(escuela);
  if (error) {
    return res.status(error.estado).json({ mensaje: error.mensaje });
  }

  await escuela.save();
  res.status(201).json({ mensaje: 'Escuela registrada', escuela });
}

// PUT /api/v1/escuelas/:id
async function actualizar(req, res) {
  const { codigo = '', nombre = '', director = '' } = req.body || {};

  const escuela = await Escuela.findById(req.params.id);
  if (!escuela) {
    return res.status(404).json({ mensaje: 'La escuela no existe' });
  }

  const codigoAnterior = escuela.codigo;
  escuela.codigo = codigo;
  escuela.nombre = nombre;
  escuela.director = director;
  await escuela.validate();

  // El código no cambia si alguna carrera o curso lo usa.
  if (escuela.codigo !== codigoAnterior && await escuelaEnUso(codigoAnterior)) {
    return res.status(409).json({ mensaje: 'No se puede cambiar el código: hay carreras o cursos que usan esta escuela' });
  }

  const error = await revisar(escuela);
  if (error) {
    return res.status(error.estado).json({ mensaje: error.mensaje });
  }

  await escuela.save();
  res.json({ mensaje: 'Escuela actualizada', escuela });
}

// DELETE /api/v1/escuelas/:id
async function eliminar(req, res) {
  const escuela = await Escuela.findById(req.params.id);
  if (!escuela) {
    return res.status(404).json({ mensaje: 'La escuela no existe' });
  }

  // No se elimina si alguna carrera o curso la usa.
  if (await escuelaEnUso(escuela.codigo)) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: hay carreras o cursos que usan esta escuela' });
  }

  await Escuela.findByIdAndDelete(req.params.id);
  res.json({ mensaje: 'Escuela eliminada', escuela });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
