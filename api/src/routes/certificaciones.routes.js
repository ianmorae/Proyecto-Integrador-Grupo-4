// certificaciones.routes.js: conecta las URL de certificaciones con su controlador.
const express = require('express');
const controlador = require('../controllers/certificaciones.controller');
const { requiereRol } = require('../middlewares/autenticacion');

const router = express.Router();

// HU-10: solamente el Administrador puede administrar este catálogo.
router.use(requiereRol('Administrador'));

router.get('/', controlador.listar);
router.get('/:id', controlador.obtener);
router.post('/', controlador.crear);
router.put('/:id', controlador.actualizar);

module.exports = router;