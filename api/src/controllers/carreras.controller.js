// carreras.controller.js: recibe las peticiones de /api/v1/carreras y responde.
const Carrera = require('../models/Carrera');
const Escuela = require('../models/Escuela');
const Curso = require('../models/Curso');

// Compara textos sin importar mayúsculas y minúsculas.
const SIN_MAYUSCULAS = { locale: 'es', strength: 2 };

// Revisa las reglas que el esquema no cubre. Devuelve { estado, mensaje } o null.
async function revisar(carrera) {
  // La carrera debe pertenecer a una escuela registrada.
  if (await Escuela.exists({ codigo: carrera.escuela }) === null) {
    return { estado: 400, mensaje: 'La escuela no existe' };
  }

  const otra = await Carrera.findOne({ codigo: carrera.codigo }).collation(SIN_MAYUSCULAS);
  if (otra && String(otra._id) !== String(carrera._id)) {
    return { estado: 409, mensaje: 'Ya existe una carrera con ese código' };
  }

  return null;
}

// Indica si algún curso usa el código de la carrera.
async function carreraEnUso(codigo) {
  return await Curso.exists({ carrera: codigo }) !== null;
}

// GET /api/v1/carreras o GET /api/v1/carreras?escuela=ESC-01
async function listar(req, res) {
  const { escuela } = req.query;
  const filtro = escuela ? { escuela: String(escuela) } : {};
  const carreras = await Carrera.find(filtro).sort({ codigo: 1 });
  res.json(carreras);
}

// GET /api/v1/carreras/:id
async function obtener(req, res) {
  const carrera = await Carrera.findById(req.params.id);
  if (!carrera) {
    return res.status(404).json({ mensaje: 'La carrera no existe' });
  }
  res.json(carrera);
}

// POST /api/v1/carreras
async function crear(req, res) {
  const { codigo, nombre, escuela } = req.body || {};

  // Primero se validan los datos con el esquema y después las demás reglas.
  const carrera = new Carrera({ codigo, nombre, escuela });
  await carrera.validate();

  const error = await revisar(carrera);
  if (error) {
    return res.status(error.estado).json({ mensaje: error.mensaje });
  }

  await carrera.save();
  res.status(201).json({ mensaje: 'Carrera registrada', carrera });
}

// PUT /api/v1/carreras/:id
async function actualizar(req, res) {
  const { codigo = '', nombre = '', escuela = '' } = req.body || {};

  const carrera = await Carrera.findById(req.params.id);
  if (!carrera) {
    return res.status(404).json({ mensaje: 'La carrera no existe' });
  }

  const codigoAnterior = carrera.codigo;
  carrera.codigo = codigo;
  carrera.nombre = nombre;
  carrera.escuela = escuela;
  await carrera.validate();

  // El código no cambia si algún curso lo usa.
  if (carrera.codigo !== codigoAnterior && await carreraEnUso(codigoAnterior)) {
    return res.status(409).json({ mensaje: 'No se puede cambiar el código: hay cursos que usan esta carrera' });
  }

  const error = await revisar(carrera);
  if (error) {
    return res.status(error.estado).json({ mensaje: error.mensaje });
  }

  await carrera.save();
  res.json({ mensaje: 'Carrera actualizada', carrera });
}

// DELETE /api/v1/carreras/:id
async function eliminar(req, res) {
  const carrera = await Carrera.findById(req.params.id);
  if (!carrera) {
    return res.status(404).json({ mensaje: 'La carrera no existe' });
  }

  // No se elimina si algún curso la usa.
  if (await carreraEnUso(carrera.codigo)) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: hay cursos que usan esta carrera' });
  }

  await Carrera.findByIdAndDelete(req.params.id);
  res.json({ mensaje: 'Carrera eliminada', carrera });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
