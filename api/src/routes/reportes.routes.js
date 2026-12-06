// reportes.routes.js: conecta /api/v1/reportes con su controlador (HU-23).
const express = require('express');
const controlador = require('../controllers/reportes.controller');
const { requierePermiso } = require('../middlewares/autenticacion');

const router = express.Router();

// Desarrollo Curricular no tiene la opción Reportes en el menú (RF-20).
router.get(
  '/',
  requierePermiso('reportes:ver'),
  controlador.generarReporte
);

// RF-69: reporte histórico por año, mes y carrera, con comparación entre años.
router.get(
  '/historico',
  requierePermiso('reportes:ver'),
  controlador.generarHistorico
);

module.exports = router;
