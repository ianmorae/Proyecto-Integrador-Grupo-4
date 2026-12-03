// reportes.routes.js: conecta /api/v1/reportes con su controlador (HU-23).
const express = require('express');
const controlador = require('../controllers/reportes.controller');
const { requiereRol } = require('../middlewares/autenticacion');

const router = express.Router();

// Desarrollo Curricular no tiene la opción Reportes en el menú (RF-20).
router.get(
  '/',
  requiereRol('Administrador', 'Rectoría', 'Vicerrectoría', 'Director de Escuela'),
  controlador.generarReporte
);

module.exports = router;
