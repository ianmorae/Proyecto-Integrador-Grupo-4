// areasSfia.controller.js: recibe las peticiones de /api/v1/areasSfia y responde.
const AreaSfia = require('../models/AreaSfia');
const cursos = require('../data/cursos');

// Compara nombres sin importar mayúsculas y minúsculas.
const SIN_MAYUSCULAS = { locale: 'es', strength: 2 };

// El código es el más alto del catálogo más uno.
async function siguienteCodigo() {
  const ultima = await AreaSfia.findOne().sort({ codigo: -1 });
  return ultima ? ultima.codigo + 1 : 1;
}

// Indica si otra área ya usa ese nombre.
async function nombreRepetido(nombre, id) {
  const otra = await AreaSfia.findOne({ nombre: String(nombre).trim() }).collation(SIN_MAYUSCULAS);
  return otra !== null && String(otra._id) !== String(id);
}

// GET /api/v1/areasSfia
async function listar(req, res) {
  const areas = await AreaSfia.find().sort({ codigo: 1 });
  res.json(areas);
}

// GET /api/v1/areasSfia/:id
async function obtener(req, res) {
  const area = await AreaSfia.findById(req.params.id);
  if (!area) {
    return res.status(404).json({ mensaje: 'El área SFIA no existe' });
  }
  res.json(area);
}

// POST /api/v1/areasSfia
async function crear(req, res) {
  const { nombre, descripcion } = req.body || {};

  if (nombre && await nombreRepetido(nombre)) {
    return res.status(409).json({ mensaje: 'Ya existe un área SFIA con ese nombre' });
  }

  const area = await AreaSfia.create({
    codigo: await siguienteCodigo(), nombre, descripcion
  });
  res.status(201).json({ mensaje: 'Área SFIA guardada con el código ' + area.codigo + '.', areaSfia: area });
}

// PUT /api/v1/areasSfia/:id
async function actualizar(req, res) {
  const { nombre = '', descripcion = '' } = req.body || {};

  if (nombre && await nombreRepetido(nombre, req.params.id)) {
    return res.status(409).json({ mensaje: 'Ya existe un área SFIA con ese nombre' });
  }

  const area = await AreaSfia.findByIdAndUpdate(
    req.params.id,
    { nombre, descripcion },
    { returnDocument: 'after', runValidators: true }
  );
  if (!area) {
    return res.status(404).json({ mensaje: 'El área SFIA no existe' });
  }
  res.json({ mensaje: 'Área SFIA actualizada.', areaSfia: area });
}

// DELETE /api/v1/areasSfia/:id
async function eliminar(req, res) {
  const area = await AreaSfia.findById(req.params.id);
  if (!area) {
    return res.status(404).json({ mensaje: 'El área SFIA no existe' });
  }

  // No se elimina si algún curso la usa.
  if (cursos.some((curso) => String(curso.areaSfia) === String(area.codigo))) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: hay cursos que usan esta área SFIA' });
  }

  await AreaSfia.findByIdAndDelete(req.params.id);
  res.json({ mensaje: 'Área SFIA eliminada.', areaSfia: area });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
