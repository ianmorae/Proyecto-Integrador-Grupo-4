// roles.controller.js: recibe las peticiones de /api/v1/roles y responde (RF-14).
const Rol = require('../models/Rol');

// GET /api/v1/roles: los roles guardados en MongoDB, en el orden del sistema.
async function listar(req, res) {
  const roles = await Rol.find();

  roles.sort((a, b) => Rol.ROLES.indexOf(a.nombre) - Rol.ROLES.indexOf(b.nombre));
  res.json(roles);
}

module.exports = { listar };
