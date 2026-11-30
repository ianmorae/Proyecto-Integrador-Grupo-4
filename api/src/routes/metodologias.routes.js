// metodologias.routes.js: conecta cada URL de /api/v1/metodologias con su controlador.
const express = require('express');
const controlador = require('../controllers/metodologias.controller');
const { requiereRol } = require('../middlewares/autenticacion');
const router = express.Router();

router.get('/', controlador.listar);
router.get('/:id', controlador.obtener);
router.post('/', requiereRol('Administrador'), controlador.crear);
router.put('/:id', requiereRol('Administrador'), controlador.actualizar);
router.delete('/:id', requiereRol('Administrador'), controlador.eliminar);

module.exports = router;
