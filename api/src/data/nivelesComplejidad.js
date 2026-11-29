// nivelesComplejidad.js: datos en memoria. Más adelante se reemplazan por MongoDB.
const nivelesComplejidad = [
  { _id: '1', codigo: 1, nombre: 'Básico', nivel: 'Básico', descripcion: 'Curso introductorio, no requiere conocimientos previos.' },
  { _id: '2', codigo: 2, nombre: 'Intermedio', nivel: 'Intermedio', descripcion: 'Requiere conocimientos básicos del tema.' },
  { _id: '3', codigo: 3, nombre: 'Avanzado', nivel: 'Avanzado', descripcion: 'Profundiza en temas especializados.' },
  { _id: '4', codigo: 4, nombre: 'Certificación', nivel: 'Certificación', descripcion: 'Prepara para la certificación de una casa certificadora.' },
  { _id: '5', codigo: 5, nombre: 'Nivel variable', nivel: 'Nivel variable', descripcion: 'El nivel se ajusta al perfil de los participantes.' }
];

module.exports = nivelesComplejidad;
