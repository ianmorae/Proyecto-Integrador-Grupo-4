// Rol.js: el modelo de los roles del sistema (RF-14, colección roles del documento de diseño).
// Los cinco roles no cambian: la API los crea al iniciar si todavía no existen.
const mongoose = require('mongoose');

// Roles del sistema, en el orden en que se muestran.
const ROLES = ['Administrador', 'Rectoría', 'Vicerrectoría', 'Director de Escuela', 'Desarrollo Curricular'];

const rolSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'Falta el nombre del rol'],
    unique: true,
    trim: true
  }
});

const Rol = mongoose.model('Rol', rolSchema, 'roles');

// Crea los roles que falten. updateOne con upsert no duplica los que ya están.
async function asegurarRoles() {
  for (const nombre of ROLES) {
    await Rol.updateOne({ nombre }, { nombre }, { upsert: true });
  }
}

module.exports = Rol;
module.exports.ROLES = ROLES;
module.exports.asegurarRoles = asegurarRoles;
