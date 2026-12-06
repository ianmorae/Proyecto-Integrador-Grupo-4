// casasCertificadoras.routes.js: conecta las URL de casas certificadoras con su controlador.
const express = require('express');
const controlador = require('../controllers/casasCertificadoras.controller');
const { requierePermiso } = require('../middlewares/autenticacion');

const router = express.Router();

router.get('/', controlador.listar);
router.get('/:id', controlador.obtener);

// HU-10: solo el Administrador puede registrar, editar y eliminar.
router.post('/', requierePermiso('catalogos:editar'), controlador.crear);
router.put('/:id', requierePermiso('catalogos:editar'), controlador.actualizar);
router.delete('/:id', requierePermiso('catalogos:editar'), controlador.eliminar);

module.exports = router;