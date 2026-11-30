// tematicas.controller.js: recibe las peticiones de /api/v1/tematicas y responde.
const crypto = require('crypto');
const tematicas = require('../data/tematicas');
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

// Busca una temática por su id. Devuelve undefined si no existe.
function buscar(id) {
  return tematicas.find((tematica) => tematica._id === id);
}

// El código es el más alto del catálogo más uno.
function siguienteCodigo() {
  let mayor = 0;

  for (let i = 0; i < tematicas.length; i++) {
    if (tematicas[i].codigo > mayor) {
      mayor = tematicas[i].codigo;
    }
  }
  return mayor + 1;
}

// GET /api/v1/tematicas
function listar(req, res) {
  res.json(tematicas);
}

// GET /api/v1/tematicas/:id
function obtener(req, res) {
  const tematica = buscar(req.params.id);
  if (!tematica) {
    return res.status(404).json({ mensaje: 'La temática no existe' });
  }
  res.json(tematica);
}

// POST /api/v1/tematicas
function crear(req, res) {
  const error = validar(req.body);
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const nombre = req.body.nombre.trim();
  const descripcion = req.body.descripcion ? req.body.descripcion.trim() : '';

  if (tematicas.some((otra) => otra.nombre.toLowerCase() === nombre.toLowerCase())) {
    return res.status(409).json({ mensaje: 'Ya existe una temática con ese nombre' });
  }

  const tematica = {
    _id: crypto.randomUUID(),
    codigo: siguienteCodigo(),
    nombre,
    descripcion
  };

  tematicas.push(tematica);
  res.status(201).json({ mensaje: 'Temática guardada con el código ' + tematica.codigo + '.', tematica });
}

// PUT /api/v1/tematicas/:id
function actualizar(req, res) {
  const tematica = buscar(req.params.id);
  if (!tematica) {
    return res.status(404).json({ mensaje: 'La temática no existe' });
  }

  const error = validar(req.body || {});
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const nombre = req.body.nombre.trim();
  const descripcion = req.body.descripcion ? req.body.descripcion.trim() : '';

  // Comprueba que el nombre no pertenezca a otro registro.
  if (tematicas.some((otra) => otra._id !== tematica._id && otra.nombre.toLowerCase() === nombre.toLowerCase())) {
    return res.status(409).json({ mensaje: 'Ya existe una temática con ese nombre' });
  }

  // Actualiza los datos del registro.
  tematica.nombre = nombre;
  tematica.descripcion = descripcion;

  res.json({ mensaje: 'Temática actualizada.', tematica });
}

// DELETE /api/v1/tematicas/:id
function eliminar(req, res) {
  const indice = tematicas.findIndex((tematica) => tematica._id === req.params.id);

  if (indice === -1) {
    return res.status(404).json({ mensaje: 'La temática no existe' });
  }

  const tematica = tematicas[indice];

  // No se elimina si algún curso la usa.
  if (cursos.some((curso) => String(curso.tematica) === String(tematica.codigo))) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: hay cursos que usan esta temática' });
  }

  tematicas.splice(indice, 1);

  res.json({ mensaje: 'Temática eliminada.', tematica });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
