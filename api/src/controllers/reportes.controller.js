// reportes.controller.js: recibe las peticiones de /api/v1/reportes y responde (HU-23).
const mongoose = require('mongoose');
const Curso = require('../models/Curso');
const Escuela = require('../models/Escuela');

// Estados y periodos que se cuentan en el reporte.
const ESTADOS = ['Borrador', 'En desarrollo', 'Aprobado', 'En producción', 'Activo', 'Inactivo'];
const PERIODOS = ['I cuatrimestre', 'II cuatrimestre', 'III cuatrimestre'];

// Cuenta los cursos que cumplen el filtro, más una condición extra.
function contar(filtro, extra) {
  return Curso.countDocuments({ ...filtro, ...extra });
}

// GET /api/v1/reportes?estado=&periodo=&escuela=
// Rectoría, Vicerrectoría y el Administrador ven toda la universidad (RF-17, RF-71).
// El Director de Escuela solo ve sus escuelas (RF-19, RF-71).
async function generarReporte(req, res) {
  const { estado, periodo, escuela } = req.query;
  const usuario = req.session.usuario;

  const todas = await Escuela.find().sort({ codigo: 1 });
  if (escuela && !todas.some((e) => e.codigo === String(escuela))) {
    return res.status(400).json({ mensaje: 'La escuela no existe' });
  }

  // Escuelas que entran en el reporte según el rol.
  let escuelas = todas;
  if (usuario.rol === 'Director de Escuela') {
    escuelas = todas.filter((e) => e.director === usuario.correo);
  }

  if (escuela && !escuelas.some((e) => e.codigo === String(escuela))) {
    return res.status(403).json({ mensaje: 'No tienes permiso para consultar esa escuela.' });
  }

  // Filtro de los cursos: los que elige la persona en la página.
  const filtro = {};
  if (estado) {
    filtro.estado = String(estado);
  }
  if (periodo) {
    filtro.periodo = String(periodo);
  }

  // Códigos de las escuelas que entran en el reporte: así el Director nunca ve cursos de otras.
  // trusted() deja usar $in con sanitizeFilter; los códigos vienen de la base de datos.
  const codigos = escuela ? [String(escuela)] : escuelas.map((e) => e.codigo);
  const enEscuelas = { escuela: mongoose.trusted({ $in: codigos }) };
  const elegidas = escuelas.filter((e) => codigos.includes(e.codigo));

  // Todas las consultas salen al mismo tiempo (Promise.all) y no una por una.
  const [cantidadesEscuela, cantidadesEstado, cantidadesPeriodo] = await Promise.all([
    Promise.all(elegidas.map((e) => contar(filtro, { escuela: e.codigo }))),
    Promise.all(ESTADOS.map((nombre) => contar(filtro, { ...enEscuelas, estado: nombre }))),
    Promise.all(PERIODOS.map((nombre) => contar(filtro, { ...enEscuelas, periodo: nombre })))
  ]);

  const porEscuela = elegidas.map((e, i) => ({ codigo: e.codigo, nombre: e.nombre, cantidad: cantidadesEscuela[i] }));
  const porEstado = ESTADOS.map((nombre, i) => ({ estado: nombre, cantidad: estado && estado !== nombre ? 0 : cantidadesEstado[i] }));
  const porPeriodo = PERIODOS.map((nombre, i) => ({ periodo: nombre, cantidad: periodo && periodo !== nombre ? 0 : cantidadesPeriodo[i] }));

  const total = porEscuela.reduce((suma, e) => suma + e.cantidad, 0);

  res.json({ total, porEstado, porPeriodo, porEscuela });
}

module.exports = { generarReporte };
