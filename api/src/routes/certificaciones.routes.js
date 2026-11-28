// certificaciones.routes.js: conecta las URL de certificaciones con su controlador.
const express = require('express');
const controlador = require('../controllers/certificaciones.controller');
const { requiereRol } = require('../middlewares/autenticacion');

const router = express.Router();

router.get('/', controlador.listar);
router.get('/:id', controlador.obtener);

// HU-10: solo el Administrador puede registrar y editar.
router.post('/', requiereRol('Administrador'), controlador.crear);
router.put('/:id', requiereRol('Administrador'), controlador.actualizar);

module.exports = router;