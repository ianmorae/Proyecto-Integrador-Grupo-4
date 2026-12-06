// cursos.routes.js: conecta las URL de cursos con su controlador.
const express = require('express');
const controlador = require('../controllers/cursos.controller');
const { requierePermiso } = require('../middlewares/autenticacion');

const router = express.Router();

// Consulta de cursos.
router.get('/', controlador.listar);

// HU-18: bandeja de cursos pendientes de revisión.
// Esta ruta debe ir antes de /:id.
router.get(
  '/pendientes/revision',
  requierePermiso('cursos:revisar'),
  controlador.listarPendientes
);

// Consulta un curso por su identificador.
router.get('/:id', controlador.obtener);

// Registro de cursos.
router.post(
  '/',
  requierePermiso('cursos:crear'),
  controlador.crear
);

// HU-16: edición de cursos.
router.put(
  '/:id',
  requierePermiso('cursos:editar'),
  controlador.actualizar
);

// HU-16: enviar un curso a revisión.
router.patch(
  '/:id/enviar-revision',
  requierePermiso('cursos:enviar'),
  controlador.enviarRevision
);

// HU-19: aprobar un curso.
router.patch(
  '/:id/aprobar',
  requierePermiso('cursos:aprobar'),
  controlador.aprobar
);

// HU-19: publicar un curso aprobado.
router.patch(
  '/:id/publicar',
  requierePermiso('cursos:publicar'),
  controlador.publicar
);

// HU-20: pasar un curso a Inactivo.
router.patch(
  '/:id/estado',
  requierePermiso('cursos:inactivar'),
  controlador.cambiarEstado
);

// HU-20: reactivar un curso Inactivo.
router.patch(
  '/:id/reactivar',
  requierePermiso('cursos:reactivar'),
  controlador.reactivar
);

module.exports = router;