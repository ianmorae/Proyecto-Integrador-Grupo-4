// eventos.routes.js: conecta /api/v1/eventos con su controlador (Lab 17).
// Cualquier usuario con sesión recibe sus propios avisos.
const express = require('express');
const controlador = require('../controllers/eventos.controller');

const router = express.Router();

router.get('/', controlador.suscribir);

module.exports = router;
