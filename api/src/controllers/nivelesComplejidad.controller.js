// nivelesComplejidad.controller.js: recibe las peticiones de /api/v1/nivelesComplejidad y responde.
const crypto = require('crypto');
const niveles = require('../data/nivelesComplejidad');
const cursos = require('../data/cursos');

// Niveles que se pueden elegir en el formulario.
const opcionesNivel = ['Básico', 'Intermedio', 'Avanzado', 'Certificación', 'Nivel variable'];

// Revisa los datos recibidos. Devuelve un mensaje de error o null.
function validar(datos) {
  if (typeof datos.nombre !== 'string' || datos.nombre.trim() === '') {
    return 'Falta el nombre';
  }

  if (!opcionesNivel.includes(datos.nivel)) {
    return 'El nivel debe ser Básico, Intermedio, Avanzado, Certificación o Nivel variable';
  }

  if (typeof datos.descripcion !== 'string' || datos.descripcion.trim() === '') {
    return 'Falta la descripción';
  }

  return null;
}

// Busca un nivel por su id. Devuelve undefined si no existe.
function buscar(id) {
  return niveles.find((nivel) => nivel._id === id);
}

// El código es el más alto del catálogo más uno.
function siguienteCodigo() {
  let mayor = 0;

  for (let i = 0; i < niveles.length; i++) {
    if (niveles[i].codigo > mayor) {
      mayor = niveles[i].codigo;
    }
  }
  return mayor + 1;
}

// GET /api/v1/nivelesComplejidad
function listar(req, res) {
  res.json(niveles);
}

// GET /api/v1/nivelesComplejidad/:id
function obtener(req, res) {
  const nivel = buscar(req.params.id);
  if (!nivel) {
    return res.status(404).json({ mensaje: 'El nivel de complejidad no existe' });
  }
  res.json(nivel);
}

// POST /api/v1/nivelesComplejidad
function crear(req, res) {
  const error = validar(req.body || {});
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const nombre = req.body.nombre.trim();

  // Comprueba que no exista otro nivel con el mismo nombre.
  if (niveles.some((otro) => otro.nombre.toLowerCase() === nombre.toLowerCase())) {
    return res.status(409).json({ mensaje: 'Ya existe un nivel de complejidad con ese nombre' });
  }

  // Crea el nivel con un código automático.
  const nivel = {
    _id: crypto.randomUUID(),
    codigo: siguienteCodigo(),
    nombre,
    nivel: req.body.nivel,
    descripcion: req.body.descripcion.trim()
  };

  niveles.push(nivel);
  res.status(201).json({ mensaje: 'Nivel de complejidad guardado con el código ' + nivel.codigo + '.', nivelComplejidad: nivel });
}

// PUT /api/v1/nivelesComplejidad/:id
function actualizar(req, res) {
  const nivel = buscar(req.params.id);
  if (!nivel) {
    return res.status(404).json({ mensaje: 'El nivel de complejidad no existe' });
  }

  // Si la petición llega sin cuerpo, se usa un objeto vacío para responder 400 y no 500.
  const datos = req.body || {};

  const error = validar(datos);
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const nombre = datos.nombre.trim();

  // Comprueba que el nombre no pertenezca a otro nivel.
  if (niveles.some((otro) => otro._id !== nivel._id && otro.nombre.toLowerCase() === nombre.toLowerCase())) {
    return res.status(409).json({ mensaje: 'Ya existe un nivel de complejidad con ese nombre' });
  }

  // Actualiza los datos del nivel.
  nivel.nombre = nombre;
  nivel.nivel = datos.nivel;
  nivel.descripcion = datos.descripcion.trim();

  res.json({ mensaje: 'Nivel de complejidad actualizado.', nivelComplejidad: nivel });
}

// DELETE /api/v1/nivelesComplejidad/:id
function eliminar(req, res) {
  const indice = niveles.findIndex((nivel) => nivel._id === req.params.id);

  if (indice === -1) {
    return res.status(404).json({ mensaje: 'El nivel de complejidad no existe' });
  }

  const nivel = niveles[indice];

  // No se elimina si algún curso lo usa.
  if (cursos.some((curso) => String(curso.nivel) === String(nivel.codigo))) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: hay cursos que usan este nivel de complejidad' });
  }

  niveles.splice(indice, 1);

  res.json({ mensaje: 'Nivel de complejidad eliminado.', nivelComplejidad: nivel });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
