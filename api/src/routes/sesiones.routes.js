const express = require('express');
const controlador = require('../controllers/sesiones.controller');

const router = express.Router();

router.get('/configuracion-google', controlador.configuracionGoogle);
router.post('/login', controlador.iniciarSesion);
router.post('/google', controlador.iniciarSesionGoogle);
router.get('/actual', controlador.obtenerSesion);
router.delete('/actual', controlador.cerrarSesion);

module.exports = router;