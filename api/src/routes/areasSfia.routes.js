// areasSfia.routes.js: conecta cada URL de /api/v1/areasSfia con su controlador.
const express = require('express');
const controlador = require('../controllers/areasSfia.controller');
const { requiereRol } = require('../middlewares/autenticacion');
const router = express.Router();

router.get('/', controlador.listar);
router.post('/', requiereRol('Administrador'), controlador.crear);

module.exports = router;