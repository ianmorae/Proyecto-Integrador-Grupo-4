// cursos.routes.js: conecta las URL de cursos con su controlador.
const express = require('express');
const controlador = require('../controllers/cursos.controller');
const { requiereRol } = require('../middlewares/autenticacion');

const router = express.Router();

router.get('/', controlador.listar);
router.get('/:id', controlador.obtener);
router.post('/', controlador.crear);

// HU-20: solamente Administrador y Director de Escuela.
router.patch(
  '/:id/estado',
  requiereRol('Administrador', 'Director de Escuela'),
  controlador.cambiarEstado
);

module.exports = router;
