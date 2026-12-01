// metodologias.controller.js: recibe las peticiones de /api/v1/metodologias y responde.
const Metodologia = require('../models/Metodologia');
const cursos = require('../data/cursos');

// Compara nombres sin importar mayúsculas y minúsculas.
const SIN_MAYUSCULAS = { locale: 'es', strength: 2 };

// El código es el más alto del catálogo más uno.
async function siguienteCodigo() {
  const ultima = await Metodologia.findOne().sort({ codigo: -1 });
  return ultima ? ultima.codigo + 1 : 1;
}

// Indica si otra metodología ya usa ese nombre.
async function nombreRepetido(nombre, id) {
  const otra = await Metodologia.findOne({ nombre: String(nombre).trim() }).collation(SIN_MAYUSCULAS);
  return otra !== null && String(otra._id) !== String(id);
}

// GET /api/v1/metodologias
async function listar(req, res) {
  const metodologias = await Metodologia.find().sort({ codigo: 1 });
  res.json(metodologias);
}

// GET /api/v1/metodologias/:id
async function obtener(req, res) {
  const metodologia = await Metodologia.findById(req.params.id);
  if (!metodologia) {
    return res.status(404).json({ mensaje: 'La metodología no existe' });
  }
  res.json(metodologia);
}

// POST /api/v1/metodologias
async function crear(req, res) {
  const { nombre, descripcion } = req.body || {};

  if (nombre && await nombreRepetido(nombre)) {
    return res.status(409).json({ mensaje: 'Ya existe una metodología con ese nombre' });
  }

  const metodologia = await Metodologia.create({
    codigo: await siguienteCodigo(), nombre, descripcion
  });
  res.status(201).json({ mensaje: 'Metodología guardada con el código ' + metodologia.codigo + '.', metodologia });
}

// PUT /api/v1/metodologias/:id
async function actualizar(req, res) {
  const { nombre = '', descripcion = '' } = req.body || {};

  if (nombre && await nombreRepetido(nombre, req.params.id)) {
    return res.status(409).json({ mensaje: 'Ya existe una metodología con ese nombre' });
  }

  const metodologia = await Metodologia.findByIdAndUpdate(
    req.params.id,
    { nombre, descripcion },
    { returnDocument: 'after', runValidators: true }
  );
  if (!metodologia) {
    return res.status(404).json({ mensaje: 'La metodología no existe' });
  }
  res.json({ mensaje: 'Metodología actualizada.', metodologia });
}

// DELETE /api/v1/metodologias/:id
async function eliminar(req, res) {
  const metodologia = await Metodologia.findById(req.params.id);
  if (!metodologia) {
    return res.status(404).json({ mensaje: 'La metodología no existe' });
  }

  // No se elimina si algún curso la usa.
  if (cursos.some((curso) => String(curso.metodologia) === String(metodologia.codigo))) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: hay cursos que usan esta metodología' });
  }

  await Metodologia.findByIdAndDelete(req.params.id);
  res.json({ mensaje: 'Metodología eliminada.', metodologia });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
