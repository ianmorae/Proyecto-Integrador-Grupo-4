// Curso.js: el modelo de los cursos (RF-36 a RF-46).
// Las reglas de cada campo las revisa el controlador, porque un borrador
// se puede guardar con pocos datos y completarse después.
const mongoose = require('mongoose');

// Texto opcional: si no llega, queda vacío.
const textoOpcional = { type: String, default: '', trim: true };

// Documento adjunto: su nombre y su contenido en base64.
const documentoSchema = new mongoose.Schema(
  {
    nombre: String,
    contenido: String
  },
  { _id: false }
);

const cursoSchema = new mongoose.Schema(
  {
    escuela: { type: String, required: [true, 'Falta la escuela'], trim: true },
    carrera: textoOpcional,
    codigo: textoOpcional,
    codigoDc: { type: Boolean, default: false },
    nombreOficial: { type: String, required: [true, 'Falta el nombre oficial del curso'], trim: true },
    nombrePowerCampus: textoOpcional,
    ecommerce: textoOpcional,
    periodo: textoOpcional,
    estado: { type: String, default: 'Borrador' },
    areaSfia: textoOpcional,
    areaCfia: textoOpcional,
    tematica: textoOpcional,
    fechaModificacion: textoOpcional,
    creditos: { type: Number, default: null },
    horasClase: { type: Number, default: null },
    horasExtraclase: { type: Number, default: null },
    totalHoras: { type: Number, default: null },
    modalidad: textoOpcional,
    nivel: textoOpcional,
    metodologia: textoOpcional,
    requisitosIndispensables: textoOpcional,
    requisitosDeseables: textoOpcional,
    programa: textoOpcional,
    moneda: textoOpcional,
    certificacion: textoOpcional,
    casaCertificadora: textoOpcional,
    competencia: textoOpcional,
    capacidades: textoOpcional,
    descripcionCorta: textoOpcional,
    metaDescripcion: textoOpcional,
    descripcionLarga: textoOpcional,
    perfilIngreso: textoOpcional,
    perfilSalida: textoOpcional,
    palabrasClave: textoOpcional,
    metadata: textoOpcional,
    fechaMetadata: textoOpcional,
    documentoWord: { type: documentoSchema, default: undefined },
    documentoPdf: { type: documentoSchema, default: undefined },

    // Registro del curso (documento de diseño): quién lo registró y cuándo.
    // fechaRegistro es la fecha que usa el reporte histórico (RF-69).
    registradoPor: textoOpcional,
    fechaRegistro: { type: Date, default: Date.now },

    // HU-19: información de la aprobación del curso.
    aprobadoPor: textoOpcional,
    fechaAprobacion: textoOpcional,

    // HU-20: estado que tenía el curso antes de pasar a Inactivo, para reactivarlo.
    estadoAnterior: textoOpcional
  },
  { timestamps: true }
);

module.exports = mongoose.model('Curso', cursoSchema, 'cursos');
