// certificaciones.controller.js: recibe las peticiones de /api/v1/certificaciones y responde.
const Certificacion = require('../models/Certificacion');
const CasaCertificadora = require('../models/CasaCertificadora');
const cursos = require('../data/cursos');

// Compara textos sin importar mayúsculas y minúsculas.
const SIN_MAYUSCULAS = { locale: 'es', strength: 2 };

// Revisa las reglas que el esquema no cubre. Devuelve { estado, mensaje } o null.
async function revisar(certificacion) {
  if (certificacion.nombre.toLowerCase() === 'no tiene') {
    return { estado: 400, mensaje: 'La opción «No tiene» ya está incluida' };
  }

  // La certificación pertenece a una casa certificadora registrada.
  if (await CasaCertificadora.exists({ codigo: certificacion.casa }) === null) {
    return { estado: 400, mensaje: 'La casa certificadora no existe' };
  }

  const conCodigo = await Certificacion.findOne({ codigo: certificacion.codigo }).collation(SIN_MAYUSCULAS);
  if (conCodigo && String(conCodigo._id) !== String(certificacion._id)) {
    return { estado: 409, mensaje: 'Ya existe una certificación con ese código' };
  }

  const conNombre = await Certificacion.findOne({ nombre: certificacion.nombre }).collation(SIN_MAYUSCULAS);
  if (conNombre && String(conNombre._id) !== String(certificacion._id)) {
    return { estado: 409, mensaje: 'Ya existe una certificación con ese nombre' };
  }

  return null;
}

// La casa debe llegar como un solo valor, no como una lista u objeto.
function casaValida(casa) {
  return casa === undefined || typeof casa === 'number' || typeof casa === 'string';
}

// GET /api/v1/certificaciones
async function listar(req, res) {
  const certificaciones = await Certificacion.find().sort({ codigo: 1 });
  res.json(certificaciones);
}

// GET /api/v1/certificaciones/:id
async function obtener(req, res) {
  const certificacion = await Certificacion.findById(req.params.id);
  if (!certificacion) {
    return res.status(404).json({ mensaje: 'La certificación no existe' });
  }
  res.json(certificacion);
}

// POST /api/v1/certificaciones
async function crear(req, res) {
  const { codigo, nombre, casa } = req.body || {};

  if (!casaValida(casa)) {
    return res.status(400).json({ mensaje: 'La casa certificadora no es válida' });
  }

  // Primero se validan los datos con el esquema y después las demás reglas.
  const certificacion = new Certificacion({ codigo, nombre, casa });
  await certificacion.validate();

  const error = await revisar(certificacion);
  if (error) {
    return res.status(error.estado).json({ mensaje: error.mensaje });
  }

  await certificacion.save();
  res.status(201).json({ mensaje: 'Certificación guardada.', certificacion });
}

// PUT /api/v1/certificaciones/:id
async function actualizar(req, res) {
  const { codigo = '', nombre = '', casa = '' } = req.body || {};

  const certificacion = await Certificacion.findById(req.params.id);
  if (!certificacion) {
    return res.status(404).json({ mensaje: 'La certificación no existe' });
  }

  if (!casaValida(casa)) {
    return res.status(400).json({ mensaje: 'La casa certificadora no es válida' });
  }

  certificacion.codigo = codigo;
  certificacion.nombre = nombre;
  certificacion.casa = casa;
  await certificacion.validate();

  const error = await revisar(certificacion);
  if (error) {
    return res.status(error.estado).json({ mensaje: error.mensaje });
  }

  await certificacion.save();
  res.json({ mensaje: 'Certificación actualizada.', certificacion });
}

// DELETE /api/v1/certificaciones/:id
async function eliminar(req, res) {
  const certificacion = await Certificacion.findById(req.params.id);
  if (!certificacion) {
    return res.status(404).json({ mensaje: 'La certificación no existe' });
  }

  // No se elimina si algún curso la usa.
  if (cursos.some((curso) => curso.certificacion === certificacion.codigo)) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: hay cursos que usan esta certificación' });
  }

  await Certificacion.findByIdAndDelete(req.params.id);
  res.json({ mensaje: 'Certificación eliminada.', certificacion });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
