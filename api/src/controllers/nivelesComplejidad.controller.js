// nivelesComplejidad.controller.js: recibe las peticiones de /api/v1/nivelesComplejidad y responde.
const NivelComplejidad = require('../models/NivelComplejidad');
const cursos = require('../data/cursos');

// Compara nombres sin importar mayúsculas y minúsculas.
const SIN_MAYUSCULAS = { locale: 'es', strength: 2 };

// El código es el más alto del catálogo más uno.
async function siguienteCodigo() {
  const ultimo = await NivelComplejidad.findOne().sort({ codigo: -1 });
  return ultimo ? ultimo.codigo + 1 : 1;
}

// Indica si otro nivel ya usa ese nombre.
async function nombreRepetido(nombre, id) {
  const otro = await NivelComplejidad.findOne({ nombre: String(nombre).trim() }).collation(SIN_MAYUSCULAS);
  return otro !== null && String(otro._id) !== String(id);
}

// GET /api/v1/nivelesComplejidad
async function listar(req, res) {
  const niveles = await NivelComplejidad.find().sort({ codigo: 1 });
  res.json(niveles);
}

// GET /api/v1/nivelesComplejidad/:id
async function obtener(req, res) {
  const nivelComplejidad = await NivelComplejidad.findById(req.params.id);
  if (!nivelComplejidad) {
    return res.status(404).json({ mensaje: 'El nivel de complejidad no existe' });
  }
  res.json(nivelComplejidad);
}

// POST /api/v1/nivelesComplejidad
async function crear(req, res) {
  const { nombre, nivel, descripcion } = req.body || {};

  if (nombre && await nombreRepetido(nombre)) {
    return res.status(409).json({ mensaje: 'Ya existe un nivel de complejidad con ese nombre' });
  }

  const nivelComplejidad = await NivelComplejidad.create({
    codigo: await siguienteCodigo(), nombre, nivel, descripcion
  });
  res.status(201).json({ mensaje: 'Nivel de complejidad guardado con el código ' + nivelComplejidad.codigo + '.', nivelComplejidad });
}

// PUT /api/v1/nivelesComplejidad/:id
async function actualizar(req, res) {
  const { nombre = '', nivel = '', descripcion = '' } = req.body || {};

  if (nombre && await nombreRepetido(nombre, req.params.id)) {
    return res.status(409).json({ mensaje: 'Ya existe un nivel de complejidad con ese nombre' });
  }

  const nivelComplejidad = await NivelComplejidad.findByIdAndUpdate(
    req.params.id,
    { nombre, nivel, descripcion },
    { returnDocument: 'after', runValidators: true }
  );
  if (!nivelComplejidad) {
    return res.status(404).json({ mensaje: 'El nivel de complejidad no existe' });
  }
  res.json({ mensaje: 'Nivel de complejidad actualizado.', nivelComplejidad });
}

// DELETE /api/v1/nivelesComplejidad/:id
async function eliminar(req, res) {
  const nivelComplejidad = await NivelComplejidad.findById(req.params.id);
  if (!nivelComplejidad) {
    return res.status(404).json({ mensaje: 'El nivel de complejidad no existe' });
  }

  // No se elimina si algún curso lo usa.
  if (cursos.some((curso) => String(curso.nivel) === String(nivelComplejidad.codigo))) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: hay cursos que usan este nivel de complejidad' });
  }

  await NivelComplejidad.findByIdAndDelete(req.params.id);
  res.json({ mensaje: 'Nivel de complejidad eliminado.', nivelComplejidad });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
