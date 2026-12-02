// Usuario.js: el modelo de los usuarios. Define la forma y las reglas (RF-03 a RF-22).
const mongoose = require('mongoose');

// Roles del sistema (RF-14). Cada usuario tiene uno solo (HU-05).
const ROLES = ['Administrador', 'Rectoría', 'Vicerrectoría', 'Director de Escuela', 'Desarrollo Curricular'];

// Opciones de sexo del formulario (RF-08).
const SEXOS = ['Femenino', 'Masculino', 'Prefiere no decirlo'];

// Imágenes de perfil disponibles (RF-09).
const AVATARES = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10'];

// La fecha llega como AAAA-MM-DD y no puede ser posterior a hoy.
function fechaValida(valor) {
  const fecha = new Date(valor + 'T00:00:00');
  return /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(valor) &&
    !Number.isNaN(fecha.getTime()) && fecha <= new Date();
}

const usuarioSchema = new mongoose.Schema(
  {
    identificacion: {
      type: String,
      required: [true, 'Falta la identificación'],
      unique: true,
      trim: true,
      // Cédula costarricense: un dígito, guion, cuatro dígitos, guion y cuatro dígitos.
      match: [/^[1-9]-[0-9]{4}-[0-9]{4}$/, 'La identificación debe tener el formato 1-1111-1111']
    },
    nombre: { type: String, required: [true, 'Falta el nombre'], trim: true },
    primerApellido: { type: String, required: [true, 'Falta el primer apellido'], trim: true },
    segundoApellido: { type: String, required: [true, 'Falta el segundo apellido'], trim: true },
    fechaNacimiento: {
      type: String,
      required: [true, 'Falta la fecha de nacimiento'],
      validate: { validator: fechaValida, message: 'La fecha de nacimiento no es válida' }
    },
    sexo: {
      type: String,
      required: [true, 'Falta el sexo'],
      enum: { values: SEXOS, message: 'Sexo no válido' }
    },
    correoInstitucional: {
      type: String,
      required: [true, 'Falta el correo institucional'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@ucenfotec\.ac\.cr$/, 'El correo institucional debe terminar en @ucenfotec.ac.cr']
    },
    correoPersonal: {
      type: String,
      required: [true, 'Falta el correo personal'],
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'El correo personal no es válido']
    },
    celular: {
      type: String,
      required: [true, 'Falta el celular'],
      trim: true,
      match: [/^[0-9]{8}$/, 'El celular debe tener 8 dígitos']
    },
    rol: {
      type: String,
      required: [true, 'Falta el rol'],
      enum: { values: ROLES, message: 'Rol no válido' }
    },
    imagen: {
      type: String,
      required: [true, 'Falta la imagen de perfil'],
      enum: { values: AVATARES, message: 'Imagen de perfil no válida' }
    },
    // Solo se guarda el hash de la contraseña. select: false evita que salga en las consultas.
    contrasenaHash: {
      type: String,
      select: false
    },
    // El usuario no se elimina: se activa o se desactiva (RF-22).
    estado: {
      type: String,
      enum: { values: ['Activo', 'Inactivo'], message: 'Estado no válido' },
      default: 'Activo'
    }
  },
  { timestamps: true }
);

// El hash nunca sale de la API, aunque el usuario se acabe de crear.
usuarioSchema.set('toJSON', {
  transform: (documento, datos) => {
    delete datos.contrasenaHash;
    return datos;
  }
});

module.exports = mongoose.model('Usuario', usuarioSchema, 'usuarios');
