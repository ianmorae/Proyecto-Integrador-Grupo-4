// cursos.routes.js: conecta las URL de cursos con su controlador.
const express = require('express');
const controlador = require('../controllers/cursos.controller');
const { requiereRol } = require('../middlewares/autenticacion');

const router = express.Router();

// HU-07: Consulta de cursos.
router.get('/', controlador.listar);
router.get('/:id', controlador.obtener);

// HU-07: Administrador y Director de Escuela pueden registrar cursos.
router.post(
  '/',
  requiereRol('Administrador', 'Director de Escuela'),
  controlador.crear
);

// HU-20: solamente Administrador y Director de Escuela.
router.patch(
  '/:id/estado',
  requiereRol('Administrador', 'Director de Escuela'),
  controlador.cambiarEstado
);

module.exports = router;
