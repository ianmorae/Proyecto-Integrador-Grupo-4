// cursos.controller.js: recibe las peticiones de /api/v1/cursos y responde.
const crypto = require('crypto');
const cursos = require('../data/cursos');
const escuelas = require('../data/escuelas');

// Estados que puede tener un curso.
const ESTADOS = ['Borrador', 'En desarrollo', 'Aprobado', 'En producción', 'Activo', 'Inactivo'];

// HU-14: modalidades en las que se imparte un curso.
const MODALIDADES = ['Virtual', 'En vivo', 'Presencial', 'Híbrida'];

// HU-11: monedas en las que se puede expresar el precio de un curso.
const MONEDAS = ['Colones', 'Dólares'];

// Indica si un campo llegó vacío.
function estaVacio(valor) {
  return valor === undefined || valor === null || valor === '';
}

// Indica si un valor es un número entero mayor o igual al mínimo.
function esEnteroDesde(valor, minimo) {
  return Number.isInteger(Number(valor)) && Number(valor) >= minimo;
}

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

  // HU-14: la carga académica, si se envía, debe ser numérica.
  if (!estaVacio(datos.creditos) && !esEnteroDesde(datos.creditos, 1)) {
    return 'Los créditos deben ser un número entero mayor o igual a 1';
  }

  if (!estaVacio(datos.horasClase) && !esEnteroDesde(datos.horasClase, 1)) {
    return 'Las horas clase deben ser un número entero mayor o igual a 1';
  }

  if (!estaVacio(datos.horasExtraclase) && !esEnteroDesde(datos.horasExtraclase, 0)) {
    return 'Las horas extraclase deben ser un número entero mayor o igual a 0';
  }

  if (datos.modalidad && !MODALIDADES.includes(datos.modalidad)) {
    return 'La modalidad debe ser Virtual, En vivo, Presencial o Híbrida';
  }

  if (datos.moneda && !MONEDAS.includes(datos.moneda)) {
    return 'La moneda debe ser Colones o Dólares';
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
    periodo, estado, areaSfia, areaCfia, tematica, creditos, horasClase,
    horasExtraclase, modalidad, nivel, metodologia,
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

  // HU-14: el total de horas lo calcula el API como la suma de ambas.
  let totalHoras = '';
  if (!estaVacio(horasClase) && !estaVacio(horasExtraclase)) {
    totalHoras = Number(horasClase) + Number(horasExtraclase);
  }

  // HU-14: sin certificación no hay casa certificadora.
  const casa = certificacion === 'No tiene' ? '' : casaCertificadora;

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
    areaCfia,
    tematica,
    fechaModificacion: fechaDeHoy(),
    creditos: estaVacio(creditos) ? '' : Number(creditos),
    horasClase: estaVacio(horasClase) ? '' : Number(horasClase),
    horasExtraclase: estaVacio(horasExtraclase) ? '' : Number(horasExtraclase),
    totalHoras,
    modalidad,
    nivel,
    metodologia,
    requisitosIndispensables,
    requisitosDeseables,
    programa,
    moneda,
    certificacion,
    casaCertificadora: casa,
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
// Permite cambiar un curso entre Activo e Inactivo.
function cambiarEstado(req, res) {
  const curso = buscar(req.params.id);

  if (!curso) {
    return res.status(404).json({
      mensaje: 'El curso no existe.'
    });
  }

  const { estado } = req.body;

  // Solamente permite los estados Activo e Inactivo.
  if (!['Activo', 'Inactivo'].includes(estado)) {
    return res.status(400).json({
      mensaje: 'El estado solicitado no es válido.'
    });
  }

  // El curso solamente puede alternar entre ambos estados.
  if (!['Activo', 'Inactivo'].includes(curso.estado)) {
    return res.status(400).json({
      mensaje: 'El curso debe estar Activo o Inactivo para cambiar su estado.'
    });
  }

  const usuario = req.session.usuario;

  // El Director solamente puede modificar cursos de su escuela.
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

  curso.estado = estado;

  res.json({
    mensaje: 'El estado del curso se cambió a ' + estado + ' correctamente.',
    curso
  });
}

module.exports = {listar, obtener, crear, cambiarEstado};
