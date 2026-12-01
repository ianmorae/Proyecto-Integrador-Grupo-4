// areasCfia.controller.js: recibe las peticiones de /api/v1/areasCfia y responde.
const crypto = require('crypto');
const areasCfia = require('../data/areasCfia');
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

  for (let i = 0; i < areasCfia.length; i++) {
    if (areasCfia[i].codigo > mayor) {
      mayor = areasCfia[i].codigo;
    }
  }

  return mayor + 1;
}

// Busca un área por su id. Devuelve undefined si no existe.
function buscar(id) {
  return areasCfia.find((area) => area._id === id);
}

// GET /api/v1/areasCfia
function listar(req, res) {
  res.json(areasCfia);
}

// POST /api/v1/areasCfia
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
  if (areasCfia.some(
    (otra) => otra.nombre.toLowerCase() === nombre.toLowerCase()
  )) {
    return res.status(409).json({
      mensaje: 'Ya existe un área CFIA con ese nombre'
    });
  }

  // Crea el área con un código automático.
  const area = {
    _id: crypto.randomUUID(),
    codigo: siguienteCodigo(),
    nombre,
    descripcion
  };

  areasCfia.push(area);

  res.status(201).json({
    mensaje: 'Área CFIA guardada con el código ' + area.codigo + '.',
    areaCfia: area
  });
}

// GET /api/v1/areasCfia/:id
function obtener(req, res) {
  const area = buscar(req.params.id);
  if (!area) {
    return res.status(404).json({ mensaje: 'El área CFIA no existe' });
  }
  res.json(area);
}

// PUT /api/v1/areasCfia/:id
function actualizar(req, res) {
  const area = buscar(req.params.id);
  if (!area) {
    return res.status(404).json({ mensaje: 'El área CFIA no existe' });
  }

  const error = validar(req.body || {});
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const nombre = req.body.nombre.trim();
  const descripcion = req.body.descripcion ? req.body.descripcion.trim() : '';

  // Comprueba que el nombre no pertenezca a otro registro.
  if (areasCfia.some((otra) => otra._id !== area._id && otra.nombre.toLowerCase() === nombre.toLowerCase())) {
    return res.status(409).json({ mensaje: 'Ya existe un área CFIA con ese nombre' });
  }

  // Actualiza los datos del registro.
  area.nombre = nombre;
  area.descripcion = descripcion;

  res.json({ mensaje: 'Área CFIA actualizada.', areaCfia: area });
}

// DELETE /api/v1/areasCfia/:id
function eliminar(req, res) {
  const indice = areasCfia.findIndex((area) => area._id === req.params.id);

  if (indice === -1) {
    return res.status(404).json({ mensaje: 'El área CFIA no existe' });
  }

  const area = areasCfia[indice];

  // No se elimina si algún curso lo usa.
  if (cursos.some((curso) => String(curso.areaCfia) === String(area.codigo))) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: hay cursos que usan esta área CFIA' });
  }

  areasCfia.splice(indice, 1);

  res.json({ mensaje: 'Área CFIA eliminada.', areaCfia: area });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };