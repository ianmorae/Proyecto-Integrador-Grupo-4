// reportes.controller.js: recibe las peticiones de /api/v1/reportes y responde (HU-23).
const mongoose = require('mongoose');
const Curso = require('../models/Curso');
const Escuela = require('../models/Escuela');
const Carrera = require('../models/Carrera');

// Estados y periodos que se cuentan en el reporte.
const ESTADOS = ['Borrador', 'En desarrollo', 'Aprobado', 'En producción', 'Inactivo'];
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

// Fecha de registro de un curso (campo fechaRegistro). En cursos viejos que no la tienen
// se usa createdAt o, si tampoco está, el _id: MongoDB guarda ahí el momento en que se creó el documento.
function fechaRegistro(curso) {
  return curso.fechaRegistro || curso.createdAt || curso._id.getTimestamp();
}

// Un año válido: cuatro dígitos.
function esAnio(valor) {
  return /^\d{4}$/.test(String(valor));
}

// GET /api/v1/reportes/historico?anio=&comparar=&escuela=&carrera=
// Reporte histórico (RF-69): cursos registrados por año, por mes y por carrera,
// y la comparación de un año con otro. Respeta las mismas escuelas por rol (RF-71).
async function generarHistorico(req, res) {
  const usuario = req.session.usuario;
  const { escuela, carrera } = req.query;
  const anio = req.query.anio || String(new Date().getFullYear());
  const comparar = req.query.comparar || String(Number(anio) - 1);

  if (!esAnio(anio) || !esAnio(comparar)) {
    return res.status(400).json({ mensaje: 'El año debe tener cuatro dígitos.' });
  }

  // 1. Escuelas que puede consultar la persona, igual que en el reporte por estado.
  const todas = await Escuela.find().sort({ codigo: 1 });
  if (escuela && !todas.some((e) => e.codigo === String(escuela))) {
    return res.status(400).json({ mensaje: 'La escuela no existe' });
  }

  let escuelas = todas;
  if (usuario.rol === 'Director de Escuela') {
    escuelas = todas.filter((e) => e.director === usuario.correo);
  }

  if (escuela && !escuelas.some((e) => e.codigo === String(escuela))) {
    return res.status(403).json({ mensaje: 'No tienes permiso para consultar esa escuela.' });
  }

  const codigos = escuela ? [String(escuela)] : escuelas.map((e) => e.codigo);

  // 2. Carreras de esas escuelas. Una carrera de otra escuela no se puede consultar.
  const carreras = await Carrera.find({ escuela: mongoose.trusted({ $in: codigos }) }).sort({ codigo: 1 });

  if (carrera && !carreras.some((c) => c.codigo === String(carrera))) {
    const existe = await Carrera.exists({ codigo: String(carrera) });
    return res.status(existe ? 403 : 400).json({
      mensaje: existe ? 'No tienes permiso para consultar esa carrera.' : 'La carrera no existe'
    });
  }

  // 3. Una sola consulta: los cursos de esas escuelas (y de la carrera, si se eligió).
  const filtro = { escuela: mongoose.trusted({ $in: codigos }) };
  if (carrera) {
    filtro.carrera = String(carrera);
  }
  const cursos = await Curso.find(filtro).select('carrera fechaRegistro createdAt');

  // 4. Se cuentan los cursos de cada año, de cada mes y de cada carrera.
  const porAnio = {};
  const porMes = [];
  for (let mes = 1; mes <= 12; mes++) {
    porMes.push({ mes, cantidad: 0, comparacion: 0 });
  }
  const porCarrera = carreras
    .filter((c) => !carrera || c.codigo === String(carrera))
    .map((c) => ({ codigo: c.codigo, nombre: c.nombre, cantidad: 0, comparacion: 0 }));

  cursos.forEach((curso) => {
    const fecha = fechaRegistro(curso);
    const anioCurso = String(fecha.getFullYear());
    const deLaCarrera = porCarrera.find((c) => c.codigo === curso.carrera);

    porAnio[anioCurso] = (porAnio[anioCurso] || 0) + 1;

    if (anioCurso === anio) {
      porMes[fecha.getMonth()].cantidad++;
      if (deLaCarrera) deLaCarrera.cantidad++;
    }
    if (anioCurso === comparar) {
      porMes[fecha.getMonth()].comparacion++;
      if (deLaCarrera) deLaCarrera.comparacion++;
    }
  });

  res.json({
    anio,
    comparar,
    total: porAnio[anio] || 0,
    totalComparacion: porAnio[comparar] || 0,
    porAnio: Object.keys(porAnio).sort().map((clave) => ({ anio: clave, cantidad: porAnio[clave] })),
    porMes,
    porCarrera
  });
}

module.exports = { generarReporte, generarHistorico };
