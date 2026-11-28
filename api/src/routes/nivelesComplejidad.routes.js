const express = require('express');
const controlador = require('../controllers/nivelesComplejidad.controller');
const { requiereRol } = require('../middlewares/autenticacion');
const router = express.Router();

router.get('/', controlador.listar);
router.get('/:id', controlador.obtener);
router.post('/', requiereRol('Administrador'), controlador.crear);

module.exports = router;
