// importaciones.routes.js: conecta /api/v1/importaciones con su controlador (HU-12).
const express = require('express');
const controlador = require('../controllers/importaciones.controller');
const { requierePermiso } = require('../middlewares/autenticacion');

const router = express.Router();

// Solo el Administrador importa catálogos.
router.post('/:catalogo', requierePermiso('catalogos:editar'), controlador.importar);

module.exports = router;
