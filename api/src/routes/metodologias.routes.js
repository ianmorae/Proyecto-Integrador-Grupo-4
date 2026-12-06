// metodologias.routes.js: conecta cada URL de /api/v1/metodologias con su controlador.
const express = require('express');
const controlador = require('../controllers/metodologias.controller');
const { requierePermiso } = require('../middlewares/autenticacion');
const router = express.Router();

router.get('/', controlador.listar);
router.get('/:id', controlador.obtener);
router.post('/', requierePermiso('catalogos:editar'), controlador.crear);
router.put('/:id', requierePermiso('catalogos:editar'), controlador.actualizar);
router.delete('/:id', requierePermiso('catalogos:editar'), controlador.eliminar);

module.exports = router;
