const crypto = require('crypto');
const niveles = require('../data/nivelesComplejidad');

const opcionesNivel = ['Básico', 'Intermedio', 'Avanzado', 'Certificación', 'Nivel variable'];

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

function buscar(id) {
  return niveles.find((nivel) => nivel._id === id);
}

function siguienteCodigo() {
  let mayor = 0;

  for (let i = 0; i < niveles.length; i++) {
    if (niveles[i].codigo > mayor) {
      mayor = niveles[i].codigo;
    }
  }
  return mayor + 1;
}

function listar(req, res) {
  res.json(niveles);
}

function obtener(req, res) {
  const nivel = buscar(req.params.id);
  if (!nivel) {
    return res.status(404).json({ mensaje: 'El nivel de complejidad no existe' });
  }
  res.json(nivel);
}

function crear(req, res) {
  const error = validar(req.body || {});
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const nombre = req.body.nombre.trim();

  if (niveles.some((otro) => otro.nombre.toLowerCase() === nombre.toLowerCase())) {
    return res.status(409).json({ mensaje: 'Ya existe un nivel de complejidad con ese nombre' });
  }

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

module.exports = { listar, obtener, crear };
