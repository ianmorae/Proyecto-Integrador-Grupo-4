// cursos.routes.js: conecta las URL de cursos con su controlador.
const express = require('express');
const controlador = require('../controllers/cursos.controller');
const { requiereRol } = require('../middlewares/autenticacion');

const router = express.Router();

// Consulta de cursos.
router.get('/', controlador.listar);

// HU-18: bandeja de cursos pendientes de revisión.
// Esta ruta debe ir antes de /:id.
router.get(
  '/pendientes/revision',
  requiereRol('Desarrollo Curricular', 'Administrador'),
  controlador.listarPendientes
);

// Consulta un curso por su identificador.
router.get('/:id', controlador.obtener);

// Registro de cursos.
router.post(
  '/',
  requiereRol('Administrador', 'Director de Escuela'),
  controlador.crear
);

// HU-16: edición de cursos.
router.put(
  '/:id',
  requiereRol('Administrador', 'Director de Escuela', 'Desarrollo Curricular'),
  controlador.actualizar
);

// HU-16: enviar un curso a revisión.
router.patch(
  '/:id/enviar-revision',
  requiereRol('Administrador', 'Director de Escuela'),
  controlador.enviarRevision
);

// HU-19: aprobar un curso.
router.patch(
  '/:id/aprobar',
  requiereRol('Administrador', 'Desarrollo Curricular'),
  controlador.aprobar
);

// HU-19: publicar un curso aprobado.
router.patch(
  '/:id/publicar',
  requiereRol('Administrador', 'Desarrollo Curricular'),
  controlador.publicar
);

// HU-20: cambiar entre Activo e Inactivo.
router.patch(
  '/:id/estado',
  requiereRol('Administrador', 'Director de Escuela'),
  controlador.cambiarEstado
);

module.exports = router;