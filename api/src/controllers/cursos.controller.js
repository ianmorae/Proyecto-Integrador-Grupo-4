// cursos.controller.js: recibe las peticiones de /api/v1/cursos y responde.
const crypto = require('crypto');
const cursos = require('../data/cursos');
const escuelas = require('../data/escuelas');

// Estados que puede tener un curso.
const ESTADOS = ['Borrador', 'En desarrollo', 'Aprobado', 'En producción', 'Inactivo'];

// Revisa los datos recibidos. Devuelve un mensaje de error o null.
// Un borrador solo necesita la escuela, el código (o la casilla de DC) y el nombre oficial.
function validar(datos) {
  if (!datos.escuela) {
    return 'Falta la escuela';
  }

  // HU-13: la escuela debe existir en el catálogo.
  if (!escuelas.some((escuela) => escuela.codigo === datos.escuela)) {
    return 'La escuela no existe';
  }

  if (!datos.codigoDc && (!datos.codigo || datos.codigo.trim() === '')) {
    return 'Falta el código del curso';
  }

  if (!datos.nombreOficial || datos.nombreOficial.trim() === '') {
    return 'Falta el nombre oficial del curso';
  }

  // HU-13: el nombre en Power Campus admite como máximo 40 caracteres.
  if (datos.nombrePowerCampus && datos.nombrePowerCampus.trim().length > 40) {
    return 'El nombre en Power Campus no puede superar 40 caracteres';
  }

  if (datos.ecommerce && !['Sí', 'No'].includes(datos.ecommerce)) {
    return 'E-commerce debe ser Sí o No';
  }

  if (datos.estado && !ESTADOS.includes(datos.estado)) {
    return 'Estado no válido';
  }

  return null;
}

// Devuelve la fecha de hoy con el formato AAAA-MM-DD.
function fechaDeHoy() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');

  return hoy.getFullYear() + '-' + mes + '-' + dia;
}

// Busca un curso por su id. Devuelve undefined si no existe.
function buscar(id) {
  return cursos.find((curso) => curso._id === id);
}

// HU-07: Comprueba si el curso pertenece a una escuela del Director.
function perteneceASuEscuela(curso, usuario) {
  // El Administrador puede acceder a todos los cursos.
  if (usuario.rol === 'Administrador') {
    return true;
  }

  // Busca la escuela que dirige el usuario.
  const escuela = escuelas.find(
    (e) => e.codigo === curso.escuela &&
      e.director === usuario.correo
  );

  return Boolean(escuela);
}

// GET /api/v1/cursos
// El Director solamente consulta los cursos de su escuela.
function listar(req, res) {
  const usuario = req.session.usuario;

  if (usuario.rol === 'Director de Escuela') {
    const cursosPropios = cursos.filter(
      (curso) => perteneceASuEscuela(curso, usuario)
    );

    return res.json(cursosPropios);
  }

  // Los demás roles autorizados consultan la lista completa.
  res.json(cursos);
}

// GET /api/v1/cursos/:id
function obtener(req, res) {
  const curso = buscar(req.params.id);

  if (!curso) {
    return res.status(404).json({
      mensaje: 'El curso no existe'
    });
  }

  const usuario = req.session.usuario;

  // El Director solamente puede consultar cursos de su escuela.
  if (
    usuario.rol === 'Director de Escuela' &&
    !perteneceASuEscuela(curso, usuario)
  ) {
    return res.status(403).json({
      mensaje: 'No tienes permiso para consultar este curso.'
    });
  }

  res.json(curso);
}

// POST /api/v1/cursos
function crear(req, res) {
  const error = validar(req.body || {});
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

    const usuario = req.session.usuario;

  // El Director solamente puede registrar cursos en su propia escuela.
  if (usuario.rol === 'Director de Escuela') {
    const escuelaPropia = escuelas.some(
      (escuela) => escuela.codigo === req.body.escuela &&
        escuela.director === usuario.correo
    );

    if (!escuelaPropia) {
      return res.status(403).json({
        mensaje: 'No puedes registrar cursos para otra escuela.'
      });
    }
  }

  // Solo se toman los campos del esquema de la colección cursos.
  const {
    escuela, codigo, codigoDc, nombreOficial, nombrePowerCampus, ecommerce,
    periodo, estado, areaSfia, tematica, creditos, horasClase,
    horasExtraclase, totalHoras, modalidad, nivel, metodologia,
    requisitosIndispensables, requisitosDeseables, programa, moneda,
    certificacion, casaCertificadora, competencia, capacidades, descripcionCorta,
    metaDescripcion, descripcionLarga, perfilIngreso, perfilSalida, palabrasClave,
    metadata, documentoWord, documentoPdf
  } = req.body;

  // HU-13: si el código lo asigna Desarrollo Curricular, queda vacío.
  const codigoLimpio = codigoDc === true || !codigo ? '' : codigo.trim();

  const repetido = cursos.some(
    (curso) => codigoLimpio !== '' && curso.codigo.toLowerCase() === codigoLimpio.toLowerCase()
  );
  if (repetido) {
    return res.status(409).json({ mensaje: 'El código ya existe en otro curso.' });
  }

  const curso = {
    _id: crypto.randomUUID(),
    escuela,
    codigo: codigoLimpio,
    codigoDc: codigoDc === true,
    nombreOficial: nombreOficial.trim(),
    nombrePowerCampus: nombrePowerCampus ? nombrePowerCampus.trim() : '',
    ecommerce,
    periodo,
    estado: estado || 'Borrador',
    areaSfia,
    tematica,
    fechaModificacion: fechaDeHoy(),
    creditos,
    horasClase,
    horasExtraclase,
    totalHoras,
    modalidad,
    nivel,
    metodologia,
    requisitosIndispensables,
    requisitosDeseables,
    programa,
    moneda,
    certificacion,
    casaCertificadora,
    competencia,
    capacidades,
    descripcionCorta,
    metaDescripcion,
    descripcionLarga,
    perfilIngreso,
    perfilSalida,
    palabrasClave,
    metadata,
    documentoWord,
    documentoPdf
  };

  cursos.push(curso);
  res.status(201).json({ mensaje: 'Curso registrado correctamente', curso });
}

// PATCH /api/v1/cursos/:id/estado
// Cambia el curso a Inactivo sin eliminarlo.
function cambiarEstado(req, res) {
  const curso = buscar(req.params.id);

  if (!curso) {
    return res.status(404).json({
      mensaje: 'El curso no existe.'
    });
  }

  const { estado } = req.body;

  // HU-20 únicamente permite pasar el curso a Inactivo.
  if (estado !== 'Inactivo') {
    return res.status(400).json({
      mensaje: 'El estado solicitado no es válido.'
    });
  }

  const usuario = req.session.usuario;

  // El Director de Escuela solamente puede inactivar
  // cursos pertenecientes a sus propias escuelas.
  if (usuario.rol === 'Director de Escuela') {
    const escuela = escuelas.find(
      (e) => e.codigo === curso.escuela
    );

    if (!escuela || escuela.director !== usuario.correo) {
      return res.status(403).json({
        mensaje: 'No tienes permiso para modificar este curso.'
      });
    }
  }

  // Se modifica el estado sin eliminar el registro.
  curso.estado = 'Inactivo';

  res.json({
    mensaje: 'El curso ahora está Inactivo.',
    curso
  });
}

module.exports = {listar, obtener, crear, cambiarEstado};
