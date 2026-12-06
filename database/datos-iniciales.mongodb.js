// Datos iniciales del proyecto en MongoDB Atlas. Es un Playground: ábralo con la
// extensión de MongoDB y ejecútelo con el botón de reproducir.
// Primero BORRA los datos de cada colección y después carga los datos de prueba,
// así que también sirve para volver al inicio antes de enviar las pruebas de api/pruebas.http.
// Son los mismos datos que tenía la API en memoria (carpeta api/src/data).
// Todos los usuarios tienen la contraseña de prueba Cenfo2026A (se guarda solo su hash).

use('gestion_curricular');

// Hash de bcrypt de la contraseña de prueba Cenfo2026A.
const contrasenaPrueba = '$2b$10$yvI6R7Ee3oNwFgQkr2MCO.EpNo9HW2YCx1MQcvDQjiK9Cp5SEMZvu';

// Usuarios
db.usuarios.deleteMany({});
db.usuarios.insertMany([
  {
    identificacion: '1-1111-1111',
    nombre: 'Ana',
    primerApellido: 'Rojas',
    segundoApellido: 'Mora',
    fechaNacimiento: '1995-05-10',
    sexo: 'Femenino',
    correoInstitucional: 'arojas@ucenfotec.ac.cr',
    contrasenaHash: contrasenaPrueba,
    correoPersonal: 'ana.rojas@gmail.com',
    celular: '88887777',
    rol: 'Director de Escuela',
    imagen: 'A3',
    estado: 'Activo'
  },
  {
    identificacion: '2-2222-2222',
    nombre: 'Carlos',
    primerApellido: 'Vargas',
    segundoApellido: 'Solís',
    fechaNacimiento: '1988-09-21',
    sexo: 'Masculino',
    correoInstitucional: 'cvargas@ucenfotec.ac.cr',
    contrasenaHash: contrasenaPrueba,
    correoPersonal: 'carlos.vargas@gmail.com',
    celular: '87776666',
    rol: 'Desarrollo Curricular',
    imagen: 'A1',
    estado: 'Activo'
  },
  {
    identificacion: '3-3333-3333',
    nombre: 'Laura',
    primerApellido: 'Jiménez',
    segundoApellido: 'Castro',
    fechaNacimiento: '1979-02-14',
    sexo: 'Femenino',
    correoInstitucional: 'ljimenez@ucenfotec.ac.cr',
    contrasenaHash: contrasenaPrueba,
    correoPersonal: 'laura.jimenez@gmail.com',
    celular: '86665555',
    rol: 'Director de Escuela',
    imagen: 'A5',
    estado: 'Inactivo'
  },
  {
    identificacion: '4-4444-4444',
    nombre: 'Admin',
    primerApellido: 'Sistema',
    segundoApellido: 'General',
    fechaNacimiento: '1990-01-01',
    sexo: 'Prefiere no decirlo',
    correoInstitucional: 'admin@ucenfotec.ac.cr',
    contrasenaHash: contrasenaPrueba,
    correoPersonal: 'admin@correo.com',
    celular: '88888888',
    rol: 'Administrador',
    imagen: 'A1',
    estado: 'Activo'
  },
  {
    identificacion: '5-0000-0001',
    nombre: 'Rosa',
    primerApellido: 'Quesada',
    segundoApellido: 'Brenes',
    fechaNacimiento: '1970-04-12',
    sexo: 'Femenino',
    correoInstitucional: 'rectoria@ucenfotec.ac.cr',
    contrasenaHash: contrasenaPrueba,
    correoPersonal: 'rosa.quesada@gmail.com',
    celular: '83334444',
    rol: 'Rectoría',
    imagen: 'A8',
    estado: 'Activo'
  },
  {
    identificacion: '6-0000-0001',
    nombre: 'Jorge',
    primerApellido: 'Solano',
    segundoApellido: 'Mora',
    fechaNacimiento: '1975-08-30',
    sexo: 'Masculino',
    correoInstitucional: 'vicerrectoria@ucenfotec.ac.cr',
    contrasenaHash: contrasenaPrueba,
    correoPersonal: 'jorge.solano@gmail.com',
    celular: '84445555',
    rol: 'Vicerrectoría',
    imagen: 'A2',
    estado: 'Activo'
  }
]);

// Escuelas y carreras
db.escuelas.deleteMany({});
db.escuelas.insertMany([
  { codigo: 'ESC-01', nombre: 'Escuela de Ingeniería del Software', director: 'arojas@ucenfotec.ac.cr' },
  { codigo: 'ESC-02', nombre: 'Escuela de Tecnologías de Información', director: 'ljimenez@ucenfotec.ac.cr' },
  { codigo: 'ESC-03', nombre: 'Escuela de Ciberseguridad', director: 'arojas@ucenfotec.ac.cr' }
]);
db.carreras.deleteMany({});
db.carreras.insertMany([
  { codigo: 'CAR-01', nombre: 'Bachillerato en Ingeniería del Software', escuela: 'ESC-01' },
  { codigo: 'CAR-02', nombre: 'Bachillerato en Tecnologías de Información', escuela: 'ESC-02' },
  { codigo: 'CAR-03', nombre: 'Bachillerato en Ciberseguridad', escuela: 'ESC-03' }
]);

// Casas certificadoras y certificaciones (casa: código de la casa)
db.casasCertificadoras.deleteMany({});
db.casasCertificadoras.insertMany([
  { codigo: 10, nombre: 'Cisco' },
  { codigo: 20, nombre: 'Microsoft' },
  { codigo: 30, nombre: 'Oracle' }
]);
db.certificaciones.deleteMany({});
db.certificaciones.insertMany([
  { codigo: 'CER-01', nombre: 'CCNA', casa: 10 },
  { codigo: 'CER-02', nombre: 'Azure Fundamentals', casa: 20 },
  { codigo: 'CER-03', nombre: 'Oracle Certified Associate', casa: 30 }
]);

// Temáticas, metodologías y niveles de complejidad
db.tematicas.deleteMany({});
db.tematicas.insertMany([
  { codigo: 1, nombre: 'Programación', descripcion: 'Desarrollo de software y lógica de programación' },
  { codigo: 2, nombre: 'Redes', descripcion: 'Infraestructura y comunicaciones' },
  { codigo: 3, nombre: 'Ciberseguridad', descripcion: '' }
]);
db.metodologias.deleteMany({});
db.metodologias.insertMany([
  { codigo: 1, nombre: 'Aprendizaje basado en proyectos', descripcion: 'El estudiante resuelve un proyecto real' },
  { codigo: 2, nombre: 'Aula invertida', descripcion: 'El estudiante estudia la teoría antes de la clase' },
  { codigo: 3, nombre: 'Aprendizaje basado en problemas', descripcion: 'El estudiante analiza y resuelve casos' }
]);
db.nivelesComplejidad.deleteMany({});
db.nivelesComplejidad.insertMany([
  { codigo: 1, nombre: 'Básico', nivel: 'Básico', descripcion: 'Curso introductorio, no requiere conocimientos previos.' },
  { codigo: 2, nombre: 'Intermedio', nivel: 'Intermedio', descripcion: 'Requiere conocimientos básicos del tema.' },
  { codigo: 3, nombre: 'Avanzado', nivel: 'Avanzado', descripcion: 'Profundiza en temas especializados.' },
  { codigo: 4, nombre: 'Certificación', nivel: 'Certificación', descripcion: 'Prepara para la certificación de una casa certificadora.' },
  { codigo: 5, nombre: 'Nivel variable', nivel: 'Nivel variable', descripcion: 'El nivel se ajusta al perfil de los participantes.' }
]);

// Áreas SFIA y CFIA: empiezan vacías.
db.areasSfia.deleteMany({});
db.areasCfia.deleteMany({});

// Notificaciones de pruebas anteriores (sus cursos se vuelven a crear)
db.notificaciones.deleteMany({});

// Roles del sistema (RF-14). La API también los crea al iniciar si faltan.
db.roles.deleteMany({});
db.roles.insertMany([
  { nombre: 'Administrador' },
  { nombre: 'Rectoría' },
  { nombre: 'Vicerrectoría' },
  { nombre: 'Director de Escuela' },
  { nombre: 'Desarrollo Curricular' }
]);

// Cursos
db.cursos.deleteMany({});
db.cursos.insertMany([
  {
    escuela: 'ESC-01',
    carrera: 'CAR-01',
    codigo: 'SOFT-01',
    codigoDc: false,
    nombreOficial: 'Fundamentos de programación',
    nombrePowerCampus: 'Fundamentos de Programación',
    ecommerce: 'No',
    periodo: 'I cuatrimestre',
    estado: 'Borrador',
    areaSfia: '1',
    areaCfia: '',
    tematica: '1',
    fechaModificacion: '2026-11-20',
    registradoPor: 'arojas@ucenfotec.ac.cr',
    fechaRegistro: new Date('2026-11-20T12:00:00'),
    createdAt: new Date('2026-11-20T12:00:00'),
    creditos: 3,
    horasClase: 20,
    horasExtraclase: 10,
    totalHoras: 30,
    modalidad: 'Virtual',
    nivel: '1',
    metodologia: '1',
    requisitosIndispensables: '',
    requisitosDeseables: '',
    programa: '',
    moneda: 'Colones',
    certificacion: 'No tiene',
    casaCertificadora: '',
    competencia: '',
    capacidades: '',
    descripcionCorta: '',
    metaDescripcion: '',
    descripcionLarga: '',
    perfilIngreso: '',
    perfilSalida: '',
    palabrasClave: '',
    metadata: '',
    fechaMetadata: '',
  },
  {
    escuela: 'ESC-01',
    carrera: 'CAR-01',
    codigo: 'SOFT-02',
    codigoDc: false,
    nombreOficial: 'Bases de datos',
    nombrePowerCampus: 'Bases de Datos',
    ecommerce: 'No',
    periodo: 'I cuatrimestre',
    estado: 'En desarrollo',
    areaSfia: '1',
    areaCfia: '',
    tematica: '1',
    fechaModificacion: '2026-11-20',
    registradoPor: 'arojas@ucenfotec.ac.cr',
    fechaRegistro: new Date('2026-11-20T12:00:00'),
    createdAt: new Date('2026-11-20T12:00:00'),
    creditos: 3,
    horasClase: 20,
    horasExtraclase: 10,
    totalHoras: 30,
    modalidad: 'En vivo',
    nivel: '1',
    metodologia: '1',
    requisitosIndispensables: '',
    requisitosDeseables: '',
    programa: '',
    moneda: 'Colones',
    certificacion: 'No tiene',
    casaCertificadora: '',
    competencia: '',
    capacidades: '',
    descripcionCorta: '',
    metaDescripcion: '',
    descripcionLarga: '',
    perfilIngreso: '',
    perfilSalida: '',
    palabrasClave: '',
    metadata: '',
    fechaMetadata: '',
  },
  {
    escuela: 'ESC-02',
    carrera: 'CAR-02',
    codigo: 'SOFT-03',
    codigoDc: false,
    nombreOficial: 'Redes de computadoras',
    nombrePowerCampus: 'Redes de Computadoras',
    ecommerce: 'No',
    periodo: 'I cuatrimestre',
    estado: 'Borrador',
    areaSfia: '1',
    areaCfia: '',
    tematica: '2',
    fechaModificacion: '2026-11-20',
    registradoPor: 'arojas@ucenfotec.ac.cr',
    fechaRegistro: new Date('2026-11-20T12:00:00'),
    createdAt: new Date('2026-11-20T12:00:00'),
    creditos: 3,
    horasClase: 20,
    horasExtraclase: 10,
    totalHoras: 30,
    modalidad: 'Presencial',
    nivel: '1',
    metodologia: '1',
    requisitosIndispensables: '',
    requisitosDeseables: '',
    programa: '',
    moneda: 'Colones',
    certificacion: 'No tiene',
    casaCertificadora: '',
    competencia: '',
    capacidades: '',
    descripcionCorta: '',
    metaDescripcion: '',
    descripcionLarga: '',
    perfilIngreso: '',
    perfilSalida: '',
    palabrasClave: '',
    metadata: '',
    fechaMetadata: '',
  }
]);

// Cursos de años anteriores, para el reporte histórico (RF-69).
// createdAt es la fecha en que se registró cada curso: el reporte cuenta por año y por mes con ella.
function cursoHistorico(codigo, nombreOficial, escuela, carrera, periodo, estado, fecha) {
  // Los cursos de ESC-02 los registró el Administrador; los demás, la directora Ana Rojas.
  const curso = {
    escuela,
    carrera,
    codigo,
    codigoDc: false,
    nombreOficial,
    nombrePowerCampus: nombreOficial.slice(0, 40),
    ecommerce: 'No',
    periodo,
    estado,
    modalidad: 'Presencial',
    moneda: 'Colones',
    certificacion: 'No tiene',
    creditos: 3,
    horasClase: 20,
    horasExtraclase: 10,
    totalHoras: 30,
    fechaModificacion: fecha,
    registradoPor: escuela === 'ESC-02' ? 'admin@ucenfotec.ac.cr' : 'arojas@ucenfotec.ac.cr',
    fechaRegistro: new Date(fecha + 'T12:00:00'),
    createdAt: new Date(fecha + 'T12:00:00'),
    updatedAt: new Date(fecha + 'T12:00:00')
  };

  // Un curso inactivo recuerda el estado que tenía, para poder reactivarlo.
  if (estado === 'Inactivo') {
    curso.estadoAnterior = 'En producción';
  }

  return curso;
}

db.cursos.insertMany([
  cursoHistorico('SOFT-10', 'Introducción a la ingeniería del software', 'ESC-01', 'CAR-01', 'I cuatrimestre', 'En producción', '2024-02-12'),
  cursoHistorico('SOFT-11', 'Estructuras de datos', 'ESC-01', 'CAR-01', 'II cuatrimestre', 'En producción', '2024-05-20'),
  cursoHistorico('TI-10', 'Fundamentos de redes', 'ESC-02', 'CAR-02', 'II cuatrimestre', 'En producción', '2024-06-03'),
  cursoHistorico('CIB-10', 'Introducción a la ciberseguridad', 'ESC-03', 'CAR-03', 'III cuatrimestre', 'Inactivo', '2024-09-16'),
  cursoHistorico('SOFT-12', 'Bases de datos I', 'ESC-01', 'CAR-01', 'I cuatrimestre', 'En producción', '2025-01-22'),
  cursoHistorico('SOFT-13', 'Programación web', 'ESC-01', 'CAR-01', 'I cuatrimestre', 'En producción', '2025-02-10'),
  cursoHistorico('TI-11', 'Administración de servidores', 'ESC-02', 'CAR-02', 'I cuatrimestre', 'En producción', '2025-03-05'),
  cursoHistorico('CIB-11', 'Seguridad en redes', 'ESC-03', 'CAR-03', 'II cuatrimestre', 'En producción', '2025-05-14'),
  cursoHistorico('SOFT-14', 'Pruebas de software', 'ESC-01', 'CAR-01', 'II cuatrimestre', 'Aprobado', '2025-06-25'),
  cursoHistorico('TI-12', 'Computación en la nube', 'ESC-02', 'CAR-02', 'III cuatrimestre', 'En producción', '2025-09-08'),
  cursoHistorico('CIB-12', 'Hacking ético', 'ESC-03', 'CAR-03', 'III cuatrimestre', 'Inactivo', '2025-10-13'),
  cursoHistorico('SOFT-15', 'Arquitectura de software', 'ESC-01', 'CAR-01', 'I cuatrimestre', 'En producción', '2026-01-19'),
  cursoHistorico('SOFT-16', 'Desarrollo móvil', 'ESC-01', 'CAR-01', 'I cuatrimestre', 'En producción', '2026-02-09'),
  cursoHistorico('TI-13', 'Gestión de servicios de TI', 'ESC-02', 'CAR-02', 'II cuatrimestre', 'Aprobado', '2026-05-18'),
  cursoHistorico('CIB-13', 'Análisis forense digital', 'ESC-03', 'CAR-03', 'II cuatrimestre', 'En producción', '2026-06-01'),
  cursoHistorico('SOFT-17', 'Inteligencia artificial aplicada', 'ESC-01', 'CAR-01', 'III cuatrimestre', 'En desarrollo', '2026-09-07')
]);

// Muestra cuántos documentos quedaron en cada colección.
['usuarios', 'roles', 'escuelas', 'carreras', 'casasCertificadoras', 'certificaciones', 'tematicas', 'metodologias', 'nivelesComplejidad', 'cursos']
  .map((nombre) => nombre + ': ' + db.getCollection(nombre).countDocuments());
