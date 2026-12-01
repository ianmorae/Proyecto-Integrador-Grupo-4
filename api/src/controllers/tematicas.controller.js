// tematicas.controller.js: recibe las peticiones de /api/v1/tematicas y responde.
const Tematica = require('../models/Tematica');
const cursos = require('../data/cursos');

// Compara nombres sin importar mayúsculas y minúsculas.
const SIN_MAYUSCULAS = { locale: 'es', strength: 2 };

// El código es el más alto del catálogo más uno.
async function siguienteCodigo() {
  const ultima = await Tematica.findOne().sort({ codigo: -1 });
  return ultima ? ultima.codigo + 1 : 1;
}

// Indica si otra temática ya usa ese nombre.
async function nombreRepetido(nombre, id) {
  const otra = await Tematica.findOne({ nombre: String(nombre).trim() }).collation(SIN_MAYUSCULAS);
  return otra !== null && String(otra._id) !== String(id);
}

// GET /api/v1/tematicas
async function listar(req, res) {
  const tematicas = await Tematica.find().sort({ codigo: 1 });
  res.json(tematicas);
}

// GET /api/v1/tematicas/:id
async function obtener(req, res) {
  const tematica = await Tematica.findById(req.params.id);
  if (!tematica) {
    return res.status(404).json({ mensaje: 'La temática no existe' });
  }
  res.json(tematica);
}

// POST /api/v1/tematicas
async function crear(req, res) {
  const { nombre, descripcion } = req.body || {};

  if (nombre && await nombreRepetido(nombre)) {
    return res.status(409).json({ mensaje: 'Ya existe una temática con ese nombre' });
  }

  const tematica = await Tematica.create({
    codigo: await siguienteCodigo(), nombre, descripcion
  });
  res.status(201).json({ mensaje: 'Temática guardada con el código ' + tematica.codigo + '.', tematica });
}

// PUT /api/v1/tematicas/:id
async function actualizar(req, res) {
  const { nombre = '', descripcion = '' } = req.body || {};

  if (nombre && await nombreRepetido(nombre, req.params.id)) {
    return res.status(409).json({ mensaje: 'Ya existe una temática con ese nombre' });
  }

  const tematica = await Tematica.findByIdAndUpdate(
    req.params.id,
    { nombre, descripcion },
    { returnDocument: 'after', runValidators: true }
  );
  if (!tematica) {
    return res.status(404).json({ mensaje: 'La temática no existe' });
  }
  res.json({ mensaje: 'Temática actualizada.', tematica });
}

// DELETE /api/v1/tematicas/:id
async function eliminar(req, res) {
  const tematica = await Tematica.findById(req.params.id);
  if (!tematica) {
    return res.status(404).json({ mensaje: 'La temática no existe' });
  }

  // No se elimina si algún curso la usa.
  if (cursos.some((curso) => String(curso.tematica) === String(tematica.codigo))) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: hay cursos que usan esta temática' });
  }

  await Tematica.findByIdAndDelete(req.params.id);
  res.json({ mensaje: 'Temática eliminada.', tematica });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
