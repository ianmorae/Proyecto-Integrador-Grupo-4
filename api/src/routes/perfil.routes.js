// perfil.routes.js: conecta las URL de /api/v1/perfil con su controlador.
// Cualquier usuario con sesión puede ver su perfil y cambiar su imagen.
const express = require('express');
const controlador = require('../controllers/usuarios.controller');

const router = express.Router();

router.get('/', controlador.obtenerPerfil);
router.patch('/imagen', controlador.cambiarImagenPerfil);

module.exports = router;
