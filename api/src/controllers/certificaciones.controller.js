// certificaciones.controller.js: recibe las peticiones de /api/v1/certificaciones y responde.
const crypto = require('crypto');
const certificaciones = require('../data/certificaciones');
const casas = require('../data/casasCertificadoras');
const cursos = require('../data/cursos');

// Revisa los datos recibidos. Devuelve un mensaje de error o null.
function validar(datos) {
  if (typeof datos.codigo !== 'string' || datos.codigo.trim() === '') {
    return 'Falta el código';
  }

  if (typeof datos.nombre !== 'string' || datos.nombre.trim() === '') {
    return 'Falta el nombre';
  }

  if (datos.nombre.trim().toLowerCase() === 'no tiene') {
    return 'La opción «No tiene» ya está incluida';
  }

  // La certificación pertenece a una casa certificadora registrada.
  if (datos.casa === undefined || datos.casa === null || datos.casa === '') {
    return 'Falta la casa certificadora';
  }

  if (typeof datos.casa !== 'number' && typeof datos.casa !== 'string') {
    return 'La casa certificadora no es válida';
  }

  if (!buscarCasa(datos.casa)) {
    return 'La casa certificadora no existe';
  }

  return null;
}

// Busca una casa certificadora por su código. Devuelve undefined si no existe.
function buscarCasa(codigo) {
  return casas.find((casa) => String(casa.codigo) === String(codigo));
}

// Busca una certificación por su id. Devuelve undefined si no existe.
function buscar(id) {
  return certificaciones.find((certificacion) => certificacion._id === id);
}

// GET /api/v1/certificaciones
function listar(req, res) {
  res.json(certificaciones);
}

// GET /api/v1/certificaciones/:id
function obtener(req, res) {
  const certificacion = buscar(req.params.id);
  if (!certificacion) {
    return res.status(404).json({ mensaje: 'La certificación no existe' });
  }
  res.json(certificacion);
}

// POST /api/v1/certificaciones
function crear(req, res) {
  const error = validar(req.body || {});
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const codigo = req.body.codigo.trim();
  const nombre = req.body.nombre.trim();

  if (certificaciones.some((otra) => otra.codigo.toLowerCase() === codigo.toLowerCase())) {
    return res.status(409).json({ mensaje: 'Ya existe una certificación con ese código' });
  }

  if (certificaciones.some((otra) => otra.nombre.toLowerCase() === nombre.toLowerCase())) {
    return res.status(409).json({ mensaje: 'Ya existe una certificación con ese nombre' });
  }

  const certificacion = {
    _id: crypto.randomUUID(),
    codigo,
    nombre,
    casa: buscarCasa(req.body.casa).codigo
  };

  certificaciones.push(certificacion);
  res.status(201).json({ mensaje: 'Certificación guardada.', certificacion });
}

// PUT /api/v1/certificaciones/:id
function actualizar(req, res) {
  const certificacion = buscar(req.params.id);

  if (!certificacion) {
    return res.status(404).json({
      mensaje: 'La certificación no existe'
    });
  }

  const error = validar(req.body || {});

  if (error) {
    return res.status(400).json({
      mensaje: error
    });
  }

  const codigo = req.body.codigo.trim();
  const nombre = req.body.nombre.trim();

  // Excluye la certificación que se está editando.
  const otras = certificaciones.filter(
    (otra) => otra._id !== certificacion._id
  );

  // Comprueba que el código no esté repetido.
  if (otras.some(
    (otra) => otra.codigo.toLowerCase() === codigo.toLowerCase()
  )) {
    return res.status(409).json({
      mensaje: 'Ya existe una certificación con ese código'
    });
  }

  // Comprueba que el nombre no esté repetido.
  if (otras.some(
    (otra) => otra.nombre.toLowerCase() === nombre.toLowerCase()
  )) {
    return res.status(409).json({
      mensaje: 'Ya existe una certificación con ese nombre'
    });
  }

  // Actualiza los datos de la certificación.
  certificacion.codigo = codigo;
  certificacion.nombre = nombre;
  certificacion.casa = buscarCasa(req.body.casa).codigo;

  res.json({
    mensaje: 'Certificación actualizada.',
    certificacion
  });
}

// DELETE /api/v1/certificaciones/:id
function eliminar(req, res) {
  const indice = certificaciones.findIndex((certificacion) => certificacion._id === req.params.id);

  if (indice === -1) {
    return res.status(404).json({ mensaje: 'La certificación no existe' });
  }

  const certificacion = certificaciones[indice];

  // No se elimina si algún curso la usa.
  if (cursos.some((curso) => curso.certificacion === certificacion.codigo)) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: hay cursos que usan esta certificación' });
  }

  certificaciones.splice(indice, 1);

  res.json({ mensaje: 'Certificación eliminada.', certificacion });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };