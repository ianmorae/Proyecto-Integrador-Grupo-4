// cursos.controller.js: recibe las peticiones de /api/v1/cursos y responde.
const Curso = require('../models/Curso');
const mongoose = require('mongoose');
const Escuela = require('../models/Escuela');
const Carrera = require('../models/Carrera');
const Certificacion = require('../models/Certificacion');
const { notificarCambioEstado } = require('../services/notificaciones');

// Estados que puede tener un curso.
// Estados de un curso (rúbrica y documento de diseño): un solo campo, sin estados de más.
const ESTADOS = ['Borrador', 'En desarrollo', 'Aprobado', 'En producción', 'Inactivo'];

// HU-14: modalidades en las que se imparte un curso.
const MODALIDADES = ['Virtual', 'En vivo', 'Presencial', 'Híbrida'];

// HU-11: monedas en las que se puede expresar el precio de un curso.
const MONEDAS = ['Colones', 'Dólares'];

// Campos del curso que, si se envían, deben ser texto.
const CAMPOS_TEXTO = [
  'escuela', 'carrera', 'codigo', 'nombreOficial', 'nombrePowerCampus', 'ecommerce', 'periodo',
  'estado', 'areaSfia', 'areaCfia', 'tematica', 'modalidad', 'nivel', 'metodologia',
  'requisitosIndispensables', 'requisitosDeseables', 'programa', 'moneda', 'certificacion',
  'casaCertificadora', 'competencia', 'capacidades', 'descripcionCorta', 'metaDescripcion',
  'descripcionLarga', 'perfilIngreso', 'perfilSalida', 'palabrasClave', 'metadata'
];

// Indica si un campo llegó vacío.
function estaVacio(valor) {
  return valor === undefined || valor === null || valor === '';
}

// Indica si un valor es un número entero mayor o igual al mínimo.
function esEnteroDesde(valor, minimo) {
  return Number.isInteger(Number(valor)) && Number(valor) >= minimo;
}

// Busca una certificación por su código. «No tiene» o vacío devuelven null.
async function buscarCertificacion(codigo) {
  if (!codigo || codigo === 'No tiene') {
    return null;
  }
  return Certificacion.findOne({ codigo });
}

// RF-46: tamaño máximo de cada documento adjunto (3 MB).
const TAMANO_MAXIMO_DOCUMENTO = 3 * 1024 * 1024;

// Revisa un documento adjunto: nombre con la extensión correcta y contenido en base64.
function documentoValido(documento, extensiones) {
  if (estaVacio(documento)) {
    return true;
  }

  if (typeof documento !== 'object' || typeof documento.nombre !== 'string' ||
    typeof documento.contenido !== 'string') {
    return false;
  }

  // El base64 ocupa 4 caracteres por cada 3 bytes del archivo.
  const base64 = documento.contenido.split(',')[1] || '';
  const tamano = base64.length * 3 / 4;

  const nombre = documento.nombre.toLowerCase();
  return extensiones.some((extension) => nombre.endsWith(extension)) &&
    documento.contenido.startsWith('data:') && tamano <= TAMANO_MAXIMO_DOCUMENTO;
}

// La lista no trae el contenido de los documentos, para no ser pesada.
const SIN_CONTENIDO = '-documentoWord.contenido -documentoPdf.contenido';

// Compara códigos sin importar mayúsculas y minúsculas.
const SIN_MAYUSCULAS = { locale: 'es', strength: 2 };

// Revisa los datos recibidos. Devuelve un mensaje de error o null.
// Un borrador solo necesita la escuela, el código (o la casilla de DC) y el nombre oficial.
async function validar(datos) {
  for (const campo of CAMPOS_TEXTO) {
    if (!estaVacio(datos[campo]) && typeof datos[campo] !== 'string') {
      return 'El campo ' + campo + ' debe ser texto';
    }
  }

  if (!datos.escuela) {
    return 'Falta la escuela';
  }

  // HU-13: la escuela debe existir en el catálogo.
  if (await Escuela.exists({ codigo: datos.escuela }) === null) {
    return 'La escuela no existe';
  }

  // La carrera es opcional, pero si se envía debe pertenecer a la escuela.
  if (datos.carrera && await Carrera.exists({ codigo: datos.carrera, escuela: datos.escuela }) === null) {
    return 'La carrera no pertenece a la escuela';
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

  // HU-14: la certificación debe existir y pertenecer a la casa certificadora elegida.
  if (datos.certificacion && datos.certificacion !== 'No tiene') {
    const certificacion = await buscarCertificacion(datos.certificacion);

    if (!certificacion) {
      return 'La certificación no existe';
    }

    if (datos.casaCertificadora && datos.casaCertificadora !== String(certificacion.casa)) {
      return 'La certificación no pertenece a la casa certificadora elegida';
    }
  }

  // HU-15: la descripción corta admite 250 caracteres y la meta-descripción 155.
  if (datos.descripcionCorta && datos.descripcionCorta.trim().length > 250) {
    return 'La descripción corta no puede superar 250 caracteres';
  }

  if (datos.metaDescripcion && datos.metaDescripcion.trim().length > 155) {
    return 'La meta-descripción no puede superar 155 caracteres';
  }

  // RF-46: los documentos deben ser Word (.doc o .docx) y PDF (.pdf).
  if (!documentoValido(datos.documentoWord, ['.doc', '.docx'])) {
    return 'El documento Word debe ser un archivo .doc o .docx de 3 MB como máximo';
  }

  if (!documentoValido(datos.documentoPdf, ['.pdf'])) {
    return 'El documento PDF debe ser un archivo .pdf de 3 MB como máximo';
  }

  return null;
}

// HU-16: revisa que el curso tenga todos los campos
// obligatorios antes de enviarlo a revisión.
// Campos obligatorios para enviar a revisión, con el nombre que ve el usuario en el formulario.
const CAMPOS_REVISION = {
  escuela: 'Escuela',
  nombreOficial: 'Nombre oficial',
  nombrePowerCampus: 'Nombre en Power Campus',
  periodo: 'Periodo',
  ecommerce: 'Apertura en e-commerce',
  tematica: 'Temática',
  creditos: 'Créditos',
  horasClase: 'Horas de clase',
  horasExtraclase: 'Horas extraclase',
  modalidad: 'Modalidad',
  nivel: 'Nivel de complejidad',
  metodologia: 'Metodología de aprendizaje',
  requisitosIndispensables: 'Requisitos indispensables',
  programa: 'Programa',
  moneda: 'Moneda',
  certificacion: 'Certificación',
  competencia: 'Competencia',
  capacidades: 'Capacidades específicas',
  descripcionCorta: 'Descripción corta',
  metaDescripcion: 'Meta-descripción',
  descripcionLarga: 'Descripción larga',
  perfilIngreso: 'Perfil de ingreso',
  perfilSalida: 'Perfil de salida',
  palabrasClave: 'Palabras clave',
  metadata: 'Metadata'
};

function validarCursoCompleto(datos) {
  const camposObligatorios = Object.keys(CAMPOS_REVISION);

  if (!datos.codigoDc && (!datos.codigo || datos.codigo.trim() === '')) {
    return 'Falta el código del curso.';
  }

  for (const campo of camposObligatorios) {
    if (datos[campo] === undefined ||
        datos[campo] === null ||
        String(datos[campo]).trim() === '') {
      return 'Falta completar el campo: ' + CAMPOS_REVISION[campo] + '.';
    }
  }

  if (!datos.documentoWord || !datos.documentoWord.contenido) {
    return 'Debes adjuntar el documento Word.';
  }

  if (!datos.documentoPdf || !datos.documentoPdf.contenido) {
    return 'Debes adjuntar el documento PDF.';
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

// HU-07: devuelve los códigos de las escuelas que dirige el usuario.
async function escuelasDelDirector(usuario) {
  const escuelas = await Escuela.find({ director: usuario.correo });
  return escuelas.map((escuela) => escuela.codigo);
}

// GET /api/v1/cursos
// El Director solamente consulta los cursos de su escuela.
async function listar(req, res) {
  const usuario = req.session.usuario;

  const cursos = await Curso.find().select(SIN_CONTENIDO).sort({ _id: 1 });

  if (usuario.rol === 'Director de Escuela') {
    const propias = await escuelasDelDirector(usuario);
    const cursosPropios = cursos.filter(
      (curso) => propias.includes(curso.escuela)
    );

    return res.json(cursosPropios);
  }

  // Los demás roles autorizados consultan la lista completa.
  res.json(cursos);
}

// GET /api/v1/cursos/:id
async function obtener(req, res) {
  const curso = await Curso.findById(req.params.id);

  if (!curso) {
    return res.status(404).json({
      mensaje: 'El curso no existe'
    });
  }

  const usuario = req.session.usuario;

  // El Director solamente puede consultar cursos de su escuela.
  if (
    usuario.rol === 'Director de Escuela' &&
    !(await escuelasDelDirector(usuario)).includes(curso.escuela)
  ) {
    return res.status(403).json({
      mensaje: 'No tienes permiso para consultar este curso.'
    });
  }

  res.json(curso);
}


// HU-18: muestra los cursos que están pendientes de revisión.
async function listarPendientes(req, res) {
  const cursos = await Curso.find({
    estado: 'En desarrollo'
  })
    .select(SIN_CONTENIDO)
    .sort({ _id: 1 });

  res.json(cursos);
}


// HU-18: permite editar un curso durante su revisión.
async function actualizar(req, res) {
  const datos = req.body || {};

  const curso = await Curso.findById(req.params.id);

  if (!curso) {
    return res.status(404).json({
      mensaje: 'El curso no existe.'
    });
  }

  const usuario = req.session.usuario;

  // El Director solamente puede editar sus propios borradores.
  if (usuario.rol === 'Director de Escuela') {
    const propias = await escuelasDelDirector(usuario);

    if (!propias.includes(curso.escuela)) {
      return res.status(403).json({
        mensaje: 'No puedes editar cursos de otra escuela.'
      });
    }

    if (curso.estado !== 'Borrador') {
      return res.status(403).json({
        mensaje: 'Solo puedes editar cursos en estado Borrador.'
      });
    }
  }

  // Desarrollo Curricular solamente edita cursos en revisión.
  if (usuario.rol === 'Desarrollo Curricular' &&
      curso.estado !== 'En desarrollo') {
    return res.status(400).json({
      mensaje: 'El curso no está pendiente de revisión.'
    });
  }

  // No se permite cambiar el estado mediante esta ruta.
  const datosActualizados = { ...datos };
  delete datosActualizados._id;
  delete datosActualizados.estado;
  delete datosActualizados.aprobadoPor;
  delete datosActualizados.fechaAprobacion;

  const combinado = {
    ...curso.toObject(),
    ...datosActualizados
  };

  const error = await validar(combinado);

  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const codigo = combinado.codigoDc ? '' : combinado.codigo.trim();

  // El código repetido se busca entre los otros cursos: el id se compara aquí,
  // porque sanitizeFilter no deja usar $ne en la consulta.
  if (codigo !== '') {
    const repetido = await Curso.findOne({
      codigo
    }).collation(SIN_MAYUSCULAS);

    if (repetido && String(repetido._id) !== String(curso._id)) {
      return res.status(409).json({
        mensaje: 'El código ya existe en otro curso.'
      });
    }
  }

  // Actualiza únicamente los datos recibidos.
  curso.set(datosActualizados);

  // HU-14: la casa certificadora se obtiene de la certificación.
  const certificacionElegida = await buscarCertificacion(
    combinado.certificacion
  );

  curso.casaCertificadora = certificacionElegida
    ? String(certificacionElegida.casa)
    : '';

  curso.codigo = codigo;
  curso.fechaModificacion = fechaDeHoy();

  // El total de horas se calcula en el servidor.
  if (!estaVacio(combinado.horasClase) &&
      !estaVacio(combinado.horasExtraclase)) {
    curso.totalHoras =
      Number(combinado.horasClase) +
      Number(combinado.horasExtraclase);
  }

  await curso.save();

  res.json({
    mensaje: 'Curso actualizado correctamente.',
    curso
  });
}


// HU-16: cambia el estado de Borrador a En desarrollo.
async function enviarRevision(req, res) {
  const curso = await Curso.findById(req.params.id);

  if (!curso) {
    return res.status(404).json({
      mensaje: 'El curso no existe.'
    });
  }

  const usuario = req.session.usuario;

  if (usuario.rol === 'Director de Escuela') {
    const propias = await escuelasDelDirector(usuario);

    if (!propias.includes(curso.escuela)) {
      return res.status(403).json({
        mensaje: 'No puedes enviar cursos de otra escuela.'
      });
    }
  }

  if (curso.estado !== 'Borrador') {
    return res.status(400).json({
      mensaje: 'Solamente se pueden enviar borradores a revisión.'
    });
  }

  const errorValidacion = await validar(curso.toObject());

  if (errorValidacion) {
    return res.status(400).json({
      mensaje: errorValidacion
    });
  }

  const errorCompleto = validarCursoCompleto(curso);

  if (errorCompleto) {
    return res.status(400).json({
      mensaje: errorCompleto
    });
  }

  curso.estado = 'En desarrollo';
  curso.fechaModificacion = fechaDeHoy();

  await curso.save();

  // HU-17: avisa a Desarrollo Curricular que hay un curso para revisar.
  await notificarCambioEstado(curso);

  res.json({
    mensaje: 'El curso fue enviado a revisión correctamente.',
    curso
  });
}

// HU-19: Desarrollo Curricular aprueba un curso.
async function aprobar(req, res) {
  const curso = await Curso.findById(req.params.id);

  if (!curso) {
    return res.status(404).json({
      mensaje: 'El curso no existe.'
    });
  }

  if (curso.estado !== 'En desarrollo') {
    return res.status(400).json({
      mensaje: 'Solamente se pueden aprobar cursos en revisión.'
    });
  }

  // Para aprobar debe existir un código asignado.
  if (!curso.codigo || curso.codigo.trim() === '') {
    return res.status(400).json({
      mensaje: 'Debes asignar el código antes de aprobar el curso.'
    });
  }

  const repetido = await Curso.findOne({
    codigo: curso.codigo
  }).collation(SIN_MAYUSCULAS);

  if (repetido && String(repetido._id) !== String(curso._id)) {
    return res.status(409).json({
      mensaje: 'El código ya existe en otro curso.'
    });
  }

  const usuario = req.session.usuario;

  curso.estado = 'Aprobado';
  curso.aprobadoPor =
    usuario.correo || usuario.correoInstitucional || 'Desarrollo Curricular';
  curso.fechaAprobacion = fechaDeHoy();
  curso.fechaModificacion = fechaDeHoy();

  await curso.save();

  // HU-17: avisa al Director de la escuela que su curso fue aprobado.
  await notificarCambioEstado(curso);

  res.json({
    mensaje: 'El curso fue aprobado correctamente.',
    curso
  });
}


// HU-19: publica únicamente los cursos aprobados.
async function publicar(req, res) {
  const curso = await Curso.findById(req.params.id);

  if (!curso) {
    return res.status(404).json({
      mensaje: 'El curso no existe.'
    });
  }

  if (curso.estado !== 'Aprobado') {
    return res.status(400).json({
      mensaje: 'No se puede publicar un curso que no esté aprobado.'
    });
  }

  curso.estado = 'En producción';
  curso.fechaModificacion = fechaDeHoy();

  await curso.save();

  // HU-17: avisa al Director de la escuela que su curso fue publicado.
  await notificarCambioEstado(curso);

  res.json({
    mensaje: 'El curso fue publicado correctamente.',
    curso
  });
}


// POST /api/v1/cursos
async function crear(req, res) {
  const error = await validar(req.body || {});
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const usuario = req.session.usuario;

  // El Director solamente puede registrar cursos en su propia escuela.
  if (usuario.rol === 'Director de Escuela') {
    const propias = await escuelasDelDirector(usuario);

    if (!propias.includes(req.body.escuela)) {
      return res.status(403).json({
        mensaje: 'No puedes registrar cursos para otra escuela.'
      });
    }
  }

  // Solo se toman los campos del esquema de la colección cursos.
  const {
    escuela, carrera, codigo, codigoDc, nombreOficial, nombrePowerCampus, ecommerce,
    periodo, areaSfia, areaCfia, tematica, creditos, horasClase,
    horasExtraclase, modalidad, nivel, metodologia,
    requisitosIndispensables, requisitosDeseables, programa, moneda,
    certificacion, casaCertificadora, competencia, capacidades, descripcionCorta,
    metaDescripcion, descripcionLarga, perfilIngreso, perfilSalida, palabrasClave,
    metadata, documentoWord, documentoPdf
  } = req.body;

  // HU-13: si el código lo asigna Desarrollo Curricular, queda vacío.
  const codigoLimpio = codigoDc === true || !codigo ? '' : codigo.trim();

  const repetido = codigoLimpio !== '' &&
    await Curso.exists({ codigo: codigoLimpio }).collation(SIN_MAYUSCULAS) !== null;
  if (repetido) {
    return res.status(409).json({ mensaje: 'El código ya existe en otro curso.' });
  }

  // HU-14: el total de horas lo calcula el API como la suma de ambas.
  let totalHoras = null;
  if (!estaVacio(horasClase) && !estaVacio(horasExtraclase)) {
    totalHoras = Number(horasClase) + Number(horasExtraclase);
  }

  // HU-14: la casa certificadora es la de la certificación; sin certificación no hay casa.
  const certificacionElegida = await buscarCertificacion(certificacion);
  const casa = certificacionElegida ? String(certificacionElegida.casa) : '';

  const curso = await Curso.create({
    escuela,
    carrera,
    codigo: codigoLimpio,
    codigoDc: codigoDc === true,
    nombreOficial: nombreOficial.trim(),
    nombrePowerCampus: nombrePowerCampus ? nombrePowerCampus.trim() : '',
    ecommerce,
    periodo,
    estado: 'Borrador',
    registradoPor: req.session.usuario.correo,
    fechaRegistro: new Date(),
    areaSfia,
    areaCfia,
    tematica,
    fechaModificacion: fechaDeHoy(),
    creditos: estaVacio(creditos) ? null : Number(creditos),
    horasClase: estaVacio(horasClase) ? null : Number(horasClase),
    horasExtraclase: estaVacio(horasExtraclase) ? null : Number(horasExtraclase),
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
    // RF-45: fecha en que se registró la metadata.
    fechaMetadata: metadata && metadata.trim() !== '' ? fechaDeHoy() : '',
    documentoWord: documentoWord || undefined,
    documentoPdf: documentoPdf || undefined
  });

  // La respuesta no repite el contenido de los documentos.
  const respuesta = curso.toObject();
  if (respuesta.documentoWord) {
    delete respuesta.documentoWord.contenido;
  }
  if (respuesta.documentoPdf) {
    delete respuesta.documentoPdf.contenido;
  }

  res.status(201).json({ mensaje: 'Curso registrado correctamente', curso: respuesta });
}

// PATCH /api/v1/cursos/:id/estado
// HU-20: pasa un curso a Inactivo (desactivarlo sin eliminarlo).
async function cambiarEstado(req, res) {
  const curso = await Curso.findById(req.params.id);

  if (!curso) {
    return res.status(404).json({
      mensaje: 'El curso no existe.'
    });
  }

  const { estado } = req.body || {};

  // HU-20: un curso se desactiva pasándolo a Inactivo, sin eliminarlo.
  if (estado !== 'Inactivo') {
    return res.status(400).json({
      mensaje: 'El estado solicitado no es válido.'
    });
  }

  // Desde cualquier estado se puede pasar a Inactivo (documento de diseño).
  if (curso.estado === 'Inactivo') {
    return res.status(400).json({
      mensaje: 'El curso ya está Inactivo.'
    });
  }

  const usuario = req.session.usuario;

  // El Director solamente puede modificar cursos de su escuela.
  if (usuario.rol === 'Director de Escuela') {
    const propias = await escuelasDelDirector(usuario);

    if (!propias.includes(curso.escuela)) {
      return res.status(403).json({
        mensaje: 'No tienes permiso para modificar este curso.'
      });
    }
  }

  // Guarda el estado que tenía, para poder reactivarlo después.
  curso.estadoAnterior = curso.estado;
  curso.estado = estado;
  curso.fechaModificacion = fechaDeHoy();
  await curso.save();

  res.json({
    mensaje: 'El estado del curso se cambió a ' + estado + ' correctamente.',
    curso
  });
}

// HU-20: reactiva un curso Inactivo; vuelve al estado que tenía antes de inactivarse.
async function reactivar(req, res) {
  const curso = await Curso.findById(req.params.id);

  if (!curso) {
    return res.status(404).json({
      mensaje: 'El curso no existe.'
    });
  }

  if (curso.estado !== 'Inactivo') {
    return res.status(400).json({
      mensaje: 'Solo se puede reactivar un curso Inactivo.'
    });
  }

  const usuario = req.session.usuario;

  // El Director solamente puede reactivar cursos de su escuela.
  if (usuario.rol === 'Director de Escuela') {
    const propias = await escuelasDelDirector(usuario);

    if (!propias.includes(curso.escuela)) {
      return res.status(403).json({
        mensaje: 'No tienes permiso para modificar este curso.'
      });
    }
  }

  // Un curso inactivado antes de guardar su estado anterior vuelve a Borrador.
  curso.estado = curso.estadoAnterior || 'Borrador';
  curso.estadoAnterior = '';
  curso.fechaModificacion = fechaDeHoy();
  await curso.save();

  res.json({
    mensaje: 'El curso se reactivó y volvió a ' + curso.estado + '.',
    curso
  });
}

module.exports = {listar, obtener, crear, actualizar, listarPendientes, enviarRevision, aprobar, publicar, cambiarEstado, reactivar};
