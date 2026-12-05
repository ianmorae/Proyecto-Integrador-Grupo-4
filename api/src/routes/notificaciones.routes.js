// notificaciones.routes.js: conecta /api/v1/notificaciones con su controlador (HU-17).
const express = require('express');
const controlador = require('../controllers/notificaciones.controller');

const router = express.Router();

// Todos los roles reciben notificaciones; app.js ya exige la sesión.
router.get('/', controlador.listar);

// Esta ruta debe ir antes de /:id/leida.
router.patch('/leidas', controlador.marcarTodas);

router.patch('/:id/leida', controlador.marcarLeida);

module.exports = router;
