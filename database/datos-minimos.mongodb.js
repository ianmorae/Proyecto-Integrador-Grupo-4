// Deja la base SIN DATOS para probar la aplicación vacía: borra todas las colecciones
// y solo carga los roles y el usuario Administrador, que es necesario para iniciar sesión.
// Para volver a los datos de prueba, ejecute datos-iniciales.mongodb.js.
// Contraseña del Administrador: Cenfo2026A (se guarda solo su hash).

use('gestion_curricular');

db.usuarios.deleteMany({});
db.roles.deleteMany({});
db.escuelas.deleteMany({});
db.carreras.deleteMany({});
db.casasCertificadoras.deleteMany({});
db.certificaciones.deleteMany({});
db.tematicas.deleteMany({});
db.metodologias.deleteMany({});
db.nivelesComplejidad.deleteMany({});
db.areasSfia.deleteMany({});
db.areasCfia.deleteMany({});
db.cursos.deleteMany({});
db.notificaciones.deleteMany({});

db.roles.insertMany([
  { nombre: 'Administrador' },
  { nombre: 'Rectoría' },
  { nombre: 'Vicerrectoría' },
  { nombre: 'Director de Escuela' },
  { nombre: 'Desarrollo Curricular' }
]);

db.usuarios.insertOne({
  identificacion: '4-4444-4444',
  nombre: 'Admin',
  primerApellido: 'Sistema',
  segundoApellido: 'General',
  fechaNacimiento: '1990-01-01',
  sexo: 'Prefiere no decirlo',
  correoInstitucional: 'admin@ucenfotec.ac.cr',
  contrasenaHash: '$2b$10$yvI6R7Ee3oNwFgQkr2MCO.EpNo9HW2YCx1MQcvDQjiK9Cp5SEMZvu',
  correoPersonal: 'admin@correo.com',
  celular: '88888888',
  rol: 'Administrador',
  imagen: 'A1',
  estado: 'Activo'
});
