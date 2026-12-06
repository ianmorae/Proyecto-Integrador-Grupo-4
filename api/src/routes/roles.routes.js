// roles.routes.js: conecta /api/v1/roles con su controlador (RF-14).
// Cualquier usuario con sesión puede consultar la lista de roles.
const express = require('express');
const controlador = require('../controllers/roles.controller');

const router = express.Router();

router.get('/', controlador.listar);

module.exports = router;
