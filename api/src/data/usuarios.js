// usuarios.js: datos en memoria. Más adelante se reemplazan por MongoDB.
// La contraseña se guarda solo como hash de bcrypt (campo contrasenaHash).

const bcrypt = require('bcryptjs');

// Contraseña de prueba para los usuarios de demostración.
// En producción cada usuario debe establecer su propia contraseña.
const contrasenaPrueba = bcrypt.hashSync('Cenfo2026A', 10);

const usuarios = [
  {
    _id: '1',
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
    _id: '2',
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
    _id: '3',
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
  }
];

usuarios.push({
  _id: '4',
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
});

// Usuarios de prueba para los roles de Rectoría y Vicerrectoría.
usuarios.push({
  _id: '5',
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
});

usuarios.push({
  _id: '6',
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
});

module.exports = usuarios;
