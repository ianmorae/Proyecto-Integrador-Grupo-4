// casasCertificadoras.routes.js: conecta las URL de casas certificadoras con su controlador.
const express = require('express');
const controlador = require('../controllers/casasCertificadoras.controller');
const { requiereRol } = require('../middlewares/autenticacion');

const router = express.Router();

router.get('/', controlador.listar);
router.get('/:id', controlador.obtener);

// HU-10: solo el Administrador puede registrar, editar y eliminar.
router.post('/', requiereRol('Administrador'), controlador.crear);
router.put('/:id', requiereRol('Administrador'), controlador.actualizar);
router.delete('/:id', requiereRol('Administrador'), controlador.eliminar);

module.exports = router;