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
  },
  {
    identificacion: '1-0101-0101',
    nombre: 'Mónica',
    primerApellido: 'Fernández',
    segundoApellido: 'Ulate',
    fechaNacimiento: '1983-03-02',
    sexo: 'Femenino',
    correoInstitucional: 'mfernandez@ucenfotec.ac.cr',
    contrasenaHash: contrasenaPrueba,
    correoPersonal: 'monica.fernandez@gmail.com',
    celular: '88001122',
    rol: 'Director de Escuela',
    imagen: 'A4',
    estado: 'Activo'
  },
  {
    identificacion: '1-0202-0202',
    nombre: 'José',
    primerApellido: 'Castillo',
    segundoApellido: 'Rojas',
    fechaNacimiento: '1981-11-17',
    sexo: 'Masculino',
    correoInstitucional: 'jcastillo@ucenfotec.ac.cr',
    contrasenaHash: contrasenaPrueba,
    correoPersonal: 'jose.castillo@gmail.com',
    celular: '88002233',
    rol: 'Director de Escuela',
    imagen: 'A2',
    estado: 'Activo'
  },
  {
    identificacion: '1-0303-0303',
    nombre: 'Ricardo',
    primerApellido: 'Campos',
    segundoApellido: 'Vega',
    fechaNacimiento: '1977-07-09',
    sexo: 'Masculino',
    correoInstitucional: 'rcampos@ucenfotec.ac.cr',
    contrasenaHash: contrasenaPrueba,
    correoPersonal: 'ricardo.campos@gmail.com',
    celular: '88003344',
    rol: 'Director de Escuela',
    imagen: 'A6',
    estado: 'Activo'
  },
  {
    identificacion: '1-0404-0404',
    nombre: 'Valeria',
    primerApellido: 'Navarro',
    segundoApellido: 'Pérez',
    fechaNacimiento: '1986-12-25',
    sexo: 'Femenino',
    correoInstitucional: 'vnavarro@ucenfotec.ac.cr',
    contrasenaHash: contrasenaPrueba,
    correoPersonal: 'valeria.navarro@gmail.com',
    celular: '88004455',
    rol: 'Director de Escuela',
    imagen: 'A7',
    estado: 'Activo'
  },
  {
    identificacion: '1-0505-0505',
    nombre: 'Lucía',
    primerApellido: 'Guzmán',
    segundoApellido: 'Arias',
    fechaNacimiento: '1992-06-14',
    sexo: 'Femenino',
    correoInstitucional: 'lguzman@ucenfotec.ac.cr',
    contrasenaHash: contrasenaPrueba,
    correoPersonal: 'lucia.guzman@gmail.com',
    celular: '88005566',
    rol: 'Desarrollo Curricular',
    imagen: 'A5',
    estado: 'Activo'
  },
  {
    identificacion: '1-0606-0606',
    nombre: 'Daniel',
    primerApellido: 'Salas',
    segundoApellido: 'Mora',
    fechaNacimiento: '1994-10-03',
    sexo: 'Masculino',
    correoInstitucional: 'dsalas@ucenfotec.ac.cr',
    contrasenaHash: contrasenaPrueba,
    correoPersonal: 'daniel.salas@gmail.com',
    celular: '88006677',
    rol: 'Desarrollo Curricular',
    imagen: 'A3',
    estado: 'Activo'
  }
]);

// Escuelas y carreras
db.escuelas.deleteMany({});
db.escuelas.insertMany([
  { codigo: 'ESC-01', nombre: 'Escuela de Ingeniería del Software', director: 'arojas@ucenfotec.ac.cr' },
  { codigo: 'ESC-02', nombre: 'Escuela de Tecnologías de Información', director: 'ljimenez@ucenfotec.ac.cr' },
  { codigo: 'ESC-03', nombre: 'Escuela de Ciberseguridad', director: 'arojas@ucenfotec.ac.cr' },
  { codigo: 'ESC-07', nombre: 'Escuela de Diseño Digital', director: 'mfernandez@ucenfotec.ac.cr' },
  { codigo: 'ESC-08', nombre: 'Escuela de Ciencia de Datos', director: 'jcastillo@ucenfotec.ac.cr' },
  { codigo: 'ESC-09', nombre: 'Escuela de Desarrollo de Videojuegos', director: 'mfernandez@ucenfotec.ac.cr' },
  { codigo: 'ESC-10', nombre: 'Escuela de Telecomunicaciones', director: 'rcampos@ucenfotec.ac.cr' },
  { codigo: 'ESC-11', nombre: 'Escuela de Negocios Digitales', director: 'vnavarro@ucenfotec.ac.cr' },
  { codigo: 'ESC-12', nombre: 'Escuela de Educación Continua', director: 'jcastillo@ucenfotec.ac.cr' },
  { codigo: 'ESC-13', nombre: 'Escuela de Robótica y Automatización', director: 'rcampos@ucenfotec.ac.cr' }
]);
db.carreras.deleteMany({});
db.carreras.insertMany([
  { codigo: 'CAR-01', nombre: 'Bachillerato en Ingeniería del Software', escuela: 'ESC-01' },
  { codigo: 'CAR-02', nombre: 'Bachillerato en Tecnologías de Información', escuela: 'ESC-02' },
  { codigo: 'CAR-03', nombre: 'Bachillerato en Ciberseguridad', escuela: 'ESC-03' },
  { codigo: 'CAR-06', nombre: 'Licenciatura en Ingeniería del Software', escuela: 'ESC-01' },
  { codigo: 'CAR-07', nombre: 'Bachillerato en Diseño de Experiencia de Usuario', escuela: 'ESC-07' },
  { codigo: 'CAR-08', nombre: 'Bachillerato en Ciencia de Datos', escuela: 'ESC-08' },
  { codigo: 'CAR-09', nombre: 'Bachillerato en Desarrollo de Videojuegos', escuela: 'ESC-09' },
  { codigo: 'CAR-10', nombre: 'Bachillerato en Redes y Telecomunicaciones', escuela: 'ESC-10' },
  { codigo: 'CAR-11', nombre: 'Bachillerato en Comercio Electrónico', escuela: 'ESC-11' },
  { codigo: 'CAR-12', nombre: 'Técnico en Programación', escuela: 'ESC-12' },
  { codigo: 'CAR-13', nombre: 'Bachillerato en Ingeniería en Robótica', escuela: 'ESC-13' }
]);

// Casas certificadoras y certificaciones (casa: código de la casa)
db.casasCertificadoras.deleteMany({});
db.casasCertificadoras.insertMany([
  { codigo: 10, nombre: 'Cisco' },
  { codigo: 20, nombre: 'Microsoft' },
  { codigo: 30, nombre: 'Oracle' },
  { codigo: 60, nombre: 'Amazon Web Services' },
  { codigo: 70, nombre: 'Red Hat' },
  { codigo: 80, nombre: 'ISC2' },
  { codigo: 90, nombre: 'Scrum.org' },
  { codigo: 100, nombre: 'PMI' },
  { codigo: 110, nombre: 'Linux Foundation' },
  { codigo: 120, nombre: 'ISACA' }
]);
db.certificaciones.deleteMany({});
db.certificaciones.insertMany([
  { codigo: 'CER-01', nombre: 'CCNA', casa: 10 },
  { codigo: 'CER-02', nombre: 'Azure Fundamentals', casa: 20 },
  { codigo: 'CER-03', nombre: 'Oracle Certified Associate', casa: 30 },
  { codigo: 'CER-10', nombre: 'AWS Solutions Architect Associate', casa: 60 },
  { codigo: 'CER-11', nombre: 'Red Hat Certified System Administrator', casa: 70 },
  { codigo: 'CER-12', nombre: 'CISSP', casa: 80 },
  { codigo: 'CER-13', nombre: 'Professional Scrum Master I', casa: 90 },
  { codigo: 'CER-14', nombre: 'Project Management Professional', casa: 100 },
  { codigo: 'CER-15', nombre: 'Certified Kubernetes Administrator', casa: 110 },
  { codigo: 'CER-16', nombre: 'CISA', casa: 120 }
]);

// Temáticas, metodologías y niveles de complejidad
db.tematicas.deleteMany({});
db.tematicas.insertMany([
  { codigo: 1, nombre: 'Programación', descripcion: 'Desarrollo de software y lógica de programación' },
  { codigo: 2, nombre: 'Redes', descripcion: 'Infraestructura y comunicaciones' },
  { codigo: 3, nombre: 'Ciberseguridad', descripcion: '' },
  { codigo: 4, nombre: 'Diseño de interfaces', descripcion: 'Experiencia de usuario y diseño visual' },
  { codigo: 5, nombre: 'Análisis de datos', descripcion: 'Estadística, visualización y ciencia de datos' },
  { codigo: 6, nombre: 'Computación en la nube', descripcion: 'Servicios y arquitectura en la nube' },
  { codigo: 7, nombre: 'Desarrollo móvil', descripcion: 'Aplicaciones para Android e iOS' },
  { codigo: 8, nombre: 'Gestión de proyectos', descripcion: 'Planificación y seguimiento de proyectos' },
  { codigo: 9, nombre: 'Videojuegos', descripcion: 'Diseño y programación de videojuegos' },
  { codigo: 10, nombre: 'Internet de las cosas', descripcion: 'Dispositivos conectados y sensores' }
]);
db.metodologias.deleteMany({});
db.metodologias.insertMany([
  { codigo: 1, nombre: 'Aprendizaje basado en proyectos', descripcion: 'El estudiante resuelve un proyecto real' },
  { codigo: 2, nombre: 'Aula invertida', descripcion: 'El estudiante estudia la teoría antes de la clase' },
  { codigo: 3, nombre: 'Aprendizaje basado en problemas', descripcion: 'El estudiante analiza y resuelve casos' },
  { codigo: 4, nombre: 'Estudio de casos', descripcion: 'Se analizan situaciones reales de empresas' },
  { codigo: 5, nombre: 'Aprendizaje entre pares', descripcion: 'Los estudiantes se explican los temas entre ellos' },
  { codigo: 6, nombre: 'Laboratorio práctico', descripcion: 'Cada tema se practica en el laboratorio' },
  { codigo: 7, nombre: 'Clase magistral participativa', descripcion: 'El docente expone y abre espacios de preguntas' },
  { codigo: 8, nombre: 'Aprendizaje basado en retos', descripcion: 'El estudiante resuelve un reto propuesto por una empresa' },
  { codigo: 9, nombre: 'Simulación', descripcion: 'Se practica en un entorno simulado' },
  { codigo: 10, nombre: 'Design thinking', descripcion: 'Se diseñan soluciones centradas en el usuario' }
]);
db.nivelesComplejidad.deleteMany({});
db.nivelesComplejidad.insertMany([
  { codigo: 1, nombre: 'Básico', nivel: 'Básico', descripcion: 'Curso introductorio, no requiere conocimientos previos.' },
  { codigo: 2, nombre: 'Intermedio', nivel: 'Intermedio', descripcion: 'Requiere conocimientos básicos del tema.' },
  { codigo: 3, nombre: 'Avanzado', nivel: 'Avanzado', descripcion: 'Profundiza en temas especializados.' },
  { codigo: 4, nombre: 'Certificación', nivel: 'Certificación', descripcion: 'Prepara para la certificación de una casa certificadora.' },
  { codigo: 5, nombre: 'Nivel variable', nivel: 'Nivel variable', descripcion: 'El nivel se ajusta al perfil de los participantes.' },
  { codigo: 6, nombre: 'Básico para no informáticos', nivel: 'Básico', descripcion: 'Para personas de otras áreas que empiezan en tecnología.' },
  { codigo: 7, nombre: 'Intermedio práctico', nivel: 'Intermedio', descripcion: 'Se enfoca en ejercicios prácticos del tema.' },
  { codigo: 8, nombre: 'Avanzado de especialización', nivel: 'Avanzado', descripcion: 'Para profesionales que se especializan en el tema.' },
  { codigo: 9, nombre: 'Preparación de examen', nivel: 'Certificación', descripcion: 'Repasa los temas del examen de certificación.' },
  { codigo: 10, nombre: 'Taller abierto', nivel: 'Nivel variable', descripcion: 'Taller corto abierto a cualquier persona.' }
]);

// Áreas SFIA y CFIA
db.areasSfia.deleteMany({});
db.areasSfia.insertMany([
  { codigo: 1, nombre: 'Estrategia y arquitectura', descripcion: 'Planificación de la tecnología de la organización' },
  { codigo: 2, nombre: 'Cambio y transformación', descripcion: 'Gestión de cambios en la organización' },
  { codigo: 3, nombre: 'Desarrollo e implementación', descripcion: 'Construcción de sistemas y soluciones' },
  { codigo: 4, nombre: 'Entrega y operación', descripcion: 'Operación de servicios de tecnología' },
  { codigo: 5, nombre: 'Personas y habilidades', descripcion: 'Desarrollo de talento y capacitación' },
  { codigo: 6, nombre: 'Relaciones y compromiso', descripcion: 'Relación con clientes y proveedores' },
  { codigo: 7, nombre: 'Gestión de datos', descripcion: 'Calidad, gobierno y uso de los datos' },
  { codigo: 8, nombre: 'Gestión de la seguridad', descripcion: 'Protección de los activos de información' },
  { codigo: 9, nombre: 'Análisis de negocio', descripcion: 'Requerimientos y mejora de procesos' },
  { codigo: 10, nombre: 'Pruebas y calidad', descripcion: 'Verificación y validación de software' }
]);
db.areasCfia.deleteMany({});
db.areasCfia.insertMany([
  { codigo: 1, nombre: 'Ingeniería civil', descripcion: '' },
  { codigo: 2, nombre: 'Ingeniería industrial', descripcion: '' },
  { codigo: 3, nombre: 'Ingeniería mecánica', descripcion: '' },
  { codigo: 4, nombre: 'Ingeniería electrónica', descripcion: '' },
  { codigo: 5, nombre: 'Ingeniería en telecomunicaciones', descripcion: '' },
  { codigo: 6, nombre: 'Ingeniería química', descripcion: '' },
  { codigo: 7, nombre: 'Ingeniería topográfica', descripcion: '' },
  { codigo: 8, nombre: 'Ingeniería ambiental', descripcion: '' },
  { codigo: 9, nombre: 'Ingeniería en mantenimiento industrial', descripcion: '' },
  { codigo: 10, nombre: 'Arquitectura', descripcion: '' }
]);

// Notificaciones de pruebas anteriores. Las de ejemplo se cargan al final, después de los cursos.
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
// Guarda el _id de cada curso histórico para usarlo en las notificaciones de ejemplo.
const idsHistoricos = {};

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

  curso._id = ObjectId();
  idsHistoricos[codigo] = curso._id;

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

// Notificaciones de ejemplo (HU-17).
// curso guarda el _id del curso, para abrir su detalle desde el aviso.
function idCurso(codigo) {
  return idsHistoricos[codigo].toHexString();
}

function notificacion(destinatario, tipo, mensaje, curso, leida, fecha) {
  return { destinatario, tipo, mensaje, curso, leida, createdAt: new Date(fecha), updatedAt: new Date(fecha) };
}
db.notificaciones.insertMany([
  notificacion('arojas@ucenfotec.ac.cr', 'Aprobación', 'El curso SOFT-14 Pruebas de software fue aprobado.', idCurso('SOFT-14'), true, '2025-06-25T10:00:00'),
  notificacion('arojas@ucenfotec.ac.cr', 'Publicación', 'El curso SOFT-15 Arquitectura de software fue publicado.', idCurso('SOFT-15'), true, '2026-01-19T10:00:00'),
  notificacion('arojas@ucenfotec.ac.cr', 'Publicación', 'El curso SOFT-16 Desarrollo móvil fue publicado.', idCurso('SOFT-16'), false, '2026-02-09T10:00:00'),
  notificacion('arojas@ucenfotec.ac.cr', 'Publicación', 'El curso CIB-13 Análisis forense digital fue publicado.', idCurso('CIB-13'), false, '2026-06-01T10:00:00'),
  notificacion('cvargas@ucenfotec.ac.cr', 'Envío a revisión', 'El curso SOFT-17 Inteligencia artificial aplicada fue enviado a revisión.', idCurso('SOFT-17'), false, '2026-09-07T10:00:00'),
  notificacion('cvargas@ucenfotec.ac.cr', 'Envío a revisión', 'El curso SOFT-14 Pruebas de software fue enviado a revisión.', idCurso('SOFT-14'), true, '2025-06-20T10:00:00'),
  notificacion('lguzman@ucenfotec.ac.cr', 'Envío a revisión', 'El curso SOFT-17 Inteligencia artificial aplicada fue enviado a revisión.', idCurso('SOFT-17'), false, '2026-09-07T10:00:00'),
  notificacion('dsalas@ucenfotec.ac.cr', 'Envío a revisión', 'El curso SOFT-17 Inteligencia artificial aplicada fue enviado a revisión.', idCurso('SOFT-17'), false, '2026-09-07T10:00:00'),
  notificacion('vicerrectoria@ucenfotec.ac.cr', 'Aprobación', 'El curso TI-13 Gestión de servicios de TI fue aprobado.', idCurso('TI-13'), false, '2026-05-18T10:00:00'),
  notificacion('vicerrectoria@ucenfotec.ac.cr', 'Aprobación', 'El curso SOFT-14 Pruebas de software fue aprobado.', idCurso('SOFT-14'), true, '2025-06-25T10:00:00'),
  notificacion('ljimenez@ucenfotec.ac.cr', 'Aprobación', 'El curso TI-13 Gestión de servicios de TI fue aprobado.', idCurso('TI-13'), true, '2026-05-18T10:00:00')
]);

// Muestra cuántos documentos quedaron en cada colección.
['usuarios', 'roles', 'escuelas', 'carreras', 'casasCertificadoras', 'certificaciones', 'tematicas', 'metodologias', 'nivelesComplejidad', 'areasSfia', 'areasCfia', 'notificaciones', 'cursos']
  .map((nombre) => nombre + ': ' + db.getCollection(nombre).countDocuments());
