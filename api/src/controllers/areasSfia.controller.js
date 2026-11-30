// areasSfia.controller.js: recibe las peticiones de /api/v1/areasSfia y responde.
const crypto = require('crypto');
const areasSfia = require('../data/areasSfia');
const cursos = require('../data/cursos');

// Revisa los datos recibidos. Devuelve un mensaje de error o null.
function validar(datos) {
  if (typeof datos.nombre !== 'string' || datos.nombre.trim() === '') {
    return 'Falta el nombre';
  }

  if (datos.descripcion !== undefined && typeof datos.descripcion !== 'string') {
    return 'La descripción debe ser texto';
  }

  return null;
}

// El código es el más alto del catálogo más uno.
function siguienteCodigo() {
  let mayor = 0;

  for (let i = 0; i < areasSfia.length; i++) {
    if (areasSfia[i].codigo > mayor) {
      mayor = areasSfia[i].codigo;
    }
  }

  return mayor + 1;
}

// Busca un área por su id. Devuelve undefined si no existe.
function buscar(id) {
  return areasSfia.find((area) => area._id === id);
}

// GET /api/v1/areasSfia
function listar(req, res) {
  res.json(areasSfia);
}

// POST /api/v1/areasSfia
function crear(req, res) {
  const error = validar(req.body);

  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const nombre = req.body.nombre.trim();
  const descripcion = req.body.descripcion
    ? req.body.descripcion.trim()
    : '';

  // Comprueba que no exista otra área con el mismo nombre.
  if (areasSfia.some(
    (otra) => otra.nombre.toLowerCase() === nombre.toLowerCase()
  )) {
    return res.status(409).json({
      mensaje: 'Ya existe un área SFIA con ese nombre'
    });
  }

  // Crea el área con un código automático.
  const area = {
    _id: crypto.randomUUID(),
    codigo: siguienteCodigo(),
    nombre,
    descripcion
  };

  areasSfia.push(area);

  res.status(201).json({
    mensaje: 'Área SFIA guardada con el código ' + area.codigo + '.',
    areaSfia: area
  });
}

// GET /api/v1/areasSfia/:id
function obtener(req, res) {
  const area = buscar(req.params.id);
  if (!area) {
    return res.status(404).json({ mensaje: 'El área SFIA no existe' });
  }
  res.json(area);
}

// PUT /api/v1/areasSfia/:id
function actualizar(req, res) {
  const area = buscar(req.params.id);
  if (!area) {
    return res.status(404).json({ mensaje: 'El área SFIA no existe' });
  }

  const error = validar(req.body || {});
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const nombre = req.body.nombre.trim();
  const descripcion = req.body.descripcion ? req.body.descripcion.trim() : '';

  // Comprueba que el nombre no pertenezca a otro registro.
  if (areasSfia.some((otra) => otra._id !== area._id && otra.nombre.toLowerCase() === nombre.toLowerCase())) {
    return res.status(409).json({ mensaje: 'Ya existe un área SFIA con ese nombre' });
  }

  // Actualiza los datos del registro.
  area.nombre = nombre;
  area.descripcion = descripcion;

  res.json({ mensaje: 'Área SFIA actualizada.', areaSfia: area });
}

// DELETE /api/v1/areasSfia/:id
function eliminar(req, res) {
  const indice = areasSfia.findIndex((area) => area._id === req.params.id);

  if (indice === -1) {
    return res.status(404).json({ mensaje: 'El área SFIA no existe' });
  }

  const area = areasSfia[indice];

  // No se elimina si algún curso lo usa.
  if (cursos.some((curso) => String(curso.areaSfia) === String(area.codigo))) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: hay cursos que usan esta área SFIA' });
  }

  areasSfia.splice(indice, 1);

  res.json({ mensaje: 'Área SFIA eliminada.', areaSfia: area });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };