// sugerencias.routes.js: conecta /api/v1/sugerencias con su controlador (HU-21).
const express = require('express');
const controlador = require('../controllers/sugerencias.controller');
const { requierePermiso } = require('../middlewares/autenticacion');

const router = express.Router();

// Solo los roles que registran o editan cursos pueden pedir propuestas a Gemini.
router.post(
  '/',
  requierePermiso('sugerencias:usar'),
  controlador.sugerir
);

module.exports = router;
