// casasCertificadoras.controller.js: recibe las peticiones de /api/v1/casasCertificadoras y responde.
const crypto = require('crypto');
const casas = require('../data/casasCertificadoras');
const cursos = require('../data/cursos');
const certificaciones = require('../data/certificaciones');

// Revisa los datos recibidos. Devuelve un mensaje de error o null.
function validar(datos) {
  if (datos.codigo === undefined || datos.codigo === null || datos.codigo === '') {
    return 'Falta el código';
  }

  const codigo = Number(datos.codigo);
  if (!Number.isInteger(codigo) || codigo < 1) {
    return 'El código debe ser un número entero mayor o igual a 1';
  }

  if (typeof datos.nombre !== 'string' || datos.nombre.trim() === '') {
    return 'Falta el nombre';
  }

  return null;
}

// Indica si algún curso o certificación usa el código de la casa.
function casaEnUso(codigo) {
  return cursos.some((curso) => String(curso.casaCertificadora) === String(codigo)) ||
    certificaciones.some((certificacion) => String(certificacion.casa) === String(codigo));
}

// Busca una casa certificadora por su id. Devuelve undefined si no existe.
function buscar(id) {
  return casas.find((casa) => casa._id === id);
}

// GET /api/v1/casasCertificadoras
function listar(req, res) {
  res.json(casas);
}

// GET /api/v1/casasCertificadoras/:id
function obtener(req, res) {
  const casa = buscar(req.params.id);
  if (!casa) {
    return res.status(404).json({ mensaje: 'La casa certificadora no existe' });
  }
  res.json(casa);
}

// POST /api/v1/casasCertificadoras
function crear(req, res) {
  const error = validar(req.body || {});
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const codigo = Number(req.body.codigo);
  const nombre = req.body.nombre.trim();

  if (casas.some((casa) => casa.codigo === codigo)) {
    return res.status(409).json({ mensaje: 'Ya existe una casa certificadora con ese código' });
  }

  if (casas.some((casa) => casa.nombre.toLowerCase() === nombre.toLowerCase())) {
    return res.status(409).json({ mensaje: 'Ya existe una casa certificadora con ese nombre' });
  }

  const casa = {
    _id: crypto.randomUUID(),
    codigo,
    nombre
  };

  casas.push(casa);
  res.status(201).json({ mensaje: 'Casa certificadora guardada.', casaCertificadora: casa });
}

// PUT /api/v1/casasCertificadoras/:id
function actualizar(req, res) {
  const casa = buscar(req.params.id);

  if (!casa) {
    return res.status(404).json({
      mensaje: 'La casa certificadora no existe'
    });
  }

  const error = validar(req.body || {});

  if (error) {
    return res.status(400).json({
      mensaje: error
    });
  }

  const codigo = Number(req.body.codigo);

  // El código no cambia si los cursos o las certificaciones lo usan.
  if (codigo !== casa.codigo && casaEnUso(casa.codigo)) {
    return res.status(409).json({
      mensaje: 'No se puede cambiar el código: hay cursos o certificaciones que usan esta casa certificadora'
    });
  }
  const nombre = req.body.nombre.trim();

  // Comprueba que el código no pertenezca a otra casa.
  const otros = casas.filter(
    (otra) => otra._id !== casa._id
  );

  if (otros.some((otra) => otra.codigo === codigo)) {
    return res.status(409).json({
      mensaje: 'Ya existe una casa certificadora con ese código'
    });
  }

  // Comprueba que el nombre no pertenezca a otra casa.
  if (otros.some(
    (otra) => otra.nombre.toLowerCase() === nombre.toLowerCase()
  )) {
    return res.status(409).json({
      mensaje: 'Ya existe una casa certificadora con ese nombre'
    });
  }

  // Actualiza los datos de la casa certificadora.
  casa.codigo = codigo;
  casa.nombre = nombre;

  res.json({
    mensaje: 'Casa certificadora actualizada.',
    casaCertificadora: casa
  });
}

// DELETE /api/v1/casasCertificadoras/:id
function eliminar(req, res) {
  const indice = casas.findIndex((casa) => casa._id === req.params.id);

  if (indice === -1) {
    return res.status(404).json({ mensaje: 'La casa certificadora no existe' });
  }

  const casa = casas[indice];

  // No se elimina si algún curso o certificación la usa.
  if (casaEnUso(casa.codigo)) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: hay cursos o certificaciones que usan esta casa certificadora' });
  }

  casas.splice(indice, 1);

  res.json({ mensaje: 'Casa certificadora eliminada.', casaCertificadora: casa });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
