// casasCertificadoras.controller.js: recibe las peticiones de /api/v1/casasCertificadoras y responde.
const CasaCertificadora = require('../models/CasaCertificadora');
const Certificacion = require('../models/Certificacion');
const cursos = require('../data/cursos');

// Compara nombres sin importar mayúsculas y minúsculas.
const SIN_MAYUSCULAS = { locale: 'es', strength: 2 };

// Indica si algún curso o certificación usa el código de la casa.
async function casaEnUso(codigo) {
  const enCursos = cursos.some((curso) => String(curso.casaCertificadora) === String(codigo));
  return enCursos || await Certificacion.exists({ casa: codigo }) !== null;
}

// Revisa que el código y el nombre no los tenga otra casa. Devuelve el mensaje o null.
async function revisarRepetidos(codigo, nombre, id) {
  const conCodigo = await CasaCertificadora.findOne({ codigo: Number(codigo) });
  if (conCodigo && String(conCodigo._id) !== String(id)) {
    return 'Ya existe una casa certificadora con ese código';
  }

  const conNombre = await CasaCertificadora.findOne({ nombre: String(nombre).trim() }).collation(SIN_MAYUSCULAS);
  if (conNombre && String(conNombre._id) !== String(id)) {
    return 'Ya existe una casa certificadora con ese nombre';
  }

  return null;
}

// GET /api/v1/casasCertificadoras
async function listar(req, res) {
  const casas = await CasaCertificadora.find().sort({ codigo: 1 });
  res.json(casas);
}

// GET /api/v1/casasCertificadoras/:id
async function obtener(req, res) {
  const casa = await CasaCertificadora.findById(req.params.id);
  if (!casa) {
    return res.status(404).json({ mensaje: 'La casa certificadora no existe' });
  }
  res.json(casa);
}

// POST /api/v1/casasCertificadoras
async function crear(req, res) {
  const { codigo, nombre } = req.body || {};

  // Primero se validan los datos con el esquema y después se buscan repetidos.
  const casa = new CasaCertificadora({ codigo, nombre });
  await casa.validate();

  const repetido = await revisarRepetidos(casa.codigo, casa.nombre);
  if (repetido) {
    return res.status(409).json({ mensaje: repetido });
  }

  await casa.save();
  res.status(201).json({ mensaje: 'Casa certificadora guardada.', casaCertificadora: casa });
}

// PUT /api/v1/casasCertificadoras/:id
async function actualizar(req, res) {
  const { codigo = '', nombre = '' } = req.body || {};

  const casa = await CasaCertificadora.findById(req.params.id);
  if (!casa) {
    return res.status(404).json({ mensaje: 'La casa certificadora no existe' });
  }

  const codigoAnterior = casa.codigo;
  casa.codigo = codigo;
  casa.nombre = nombre;
  await casa.validate();

  // El código no cambia si los cursos o las certificaciones lo usan.
  if (casa.codigo !== codigoAnterior && await casaEnUso(codigoAnterior)) {
    return res.status(409).json({
      mensaje: 'No se puede cambiar el código: hay cursos o certificaciones que usan esta casa certificadora'
    });
  }

  const repetido = await revisarRepetidos(casa.codigo, casa.nombre, casa._id);
  if (repetido) {
    return res.status(409).json({ mensaje: repetido });
  }

  await casa.save();
  res.json({ mensaje: 'Casa certificadora actualizada.', casaCertificadora: casa });
}

// DELETE /api/v1/casasCertificadoras/:id
async function eliminar(req, res) {
  const casa = await CasaCertificadora.findById(req.params.id);
  if (!casa) {
    return res.status(404).json({ mensaje: 'La casa certificadora no existe' });
  }

  // No se elimina si algún curso o certificación la usa.
  if (await casaEnUso(casa.codigo)) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: hay cursos o certificaciones que usan esta casa certificadora' });
  }

  await CasaCertificadora.findByIdAndDelete(req.params.id);
  res.json({ mensaje: 'Casa certificadora eliminada.', casaCertificadora: casa });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
