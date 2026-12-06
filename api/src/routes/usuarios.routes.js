// usuarios.routes.js: conecta las URL de usuarios con su controlador.
const express = require('express');
const controlador = require('../controllers/usuarios.controller');
const { requierePermiso } = require('../middlewares/autenticacion');

const router = express.Router();

// HU-07: solamente el Administrador administra usuarios.
router.use(requierePermiso('usuarios:gestionar'));

router.get('/', controlador.listar);
router.get('/:id', controlador.obtener);
router.post('/', controlador.crear);
router.put('/:id', controlador.actualizar);
router.patch('/:id/estado', controlador.cambiarEstado);

module.exports = router;