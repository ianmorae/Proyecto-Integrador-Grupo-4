// app.js: configura y arranca la API.
require('dotenv').config({ quiet: true });

const express = require('express');
const cors = require('cors');
const session = require('express-session');
const conectarDB = require('./db');
const sesionesRoutes = require('./routes/sesiones.routes');
const { requiereSesion } = require('./middlewares/autenticacion');
const usuariosRoutes = require('./routes/usuarios.routes');
const perfilRoutes = require('./routes/perfil.routes');
const escuelasRoutes = require('./routes/escuelas.routes');
const carrerasRoutes = require('./routes/carreras.routes');
const casasCertificadorasRoutes = require('./routes/casasCertificadoras.routes');
const cursosRoutes = require('./routes/cursos.routes');
const certificacionesRoutes = require('./routes/certificaciones.routes');
const tematicasRoutes = require('./routes/tematicas.routes');
const metodologiasRoutes = require('./routes/metodologias.routes');
const areasSfiaRoutes = require('./routes/areasSfia.routes');
const areasCfiaRoutes = require('./routes/areasCfia.routes');
const nivelesComplejidadRoutes = require('./routes/nivelesComplejidad.routes');
const sugerenciasRoutes = require('./routes/sugerencias.routes');
const importacionesRoutes = require('./routes/importaciones.routes');
const reportesRoutes = require('./routes/reportes.routes');
const notificacionesRoutes = require('./routes/notificaciones.routes');
const eventosRoutes = require('./routes/eventos.routes');
const rolesRoutes = require('./routes/roles.routes');
const rutaNoEncontrada = require('./middlewares/rutaNoEncontrada');
const manejarErrores = require('./middlewares/manejarErrores');

const app = express();

// 1. Permite las peticiones del frontend.
app.use(cors({
  origin: process.env.ORIGEN_FRONTEND || 'http://localhost:3000',
  credentials: true
}));

// 2. Lee los datos enviados en formato JSON. El límite alcanza para los documentos del curso.
app.use(express.json({ limit: '10mb' }));

// 3. Configura las sesiones de los usuarios.
app.use(session({
  name: 'sgc.sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 8
  }
}));

// 3. Ruta de prueba: confirma que la API responde.
app.get('/api/v1', (req, res) => {
  res.json({ mensaje: 'API del Sistema de Gestión Curricular funcionando' });
});

// 4. Rutas públicas para iniciar, consultar y cerrar sesiones.
app.use('/api/v1/sesiones', sesionesRoutes);

// 5. Protege las demás rutas de la API.
app.use('/api/v1', requiereSesion);

// 6. Conecta cada grupo de URL con sus rutas.
app.use('/api/v1/usuarios', usuariosRoutes);
app.use('/api/v1/perfil', perfilRoutes);
app.use('/api/v1/escuelas', escuelasRoutes);
app.use('/api/v1/carreras', carrerasRoutes);
app.use('/api/v1/casasCertificadoras', casasCertificadorasRoutes);
app.use('/api/v1/cursos', cursosRoutes);
app.use('/api/v1/certificaciones', certificacionesRoutes);
app.use('/api/v1/tematicas', tematicasRoutes);
app.use('/api/v1/metodologias', metodologiasRoutes);
app.use('/api/v1/areasSfia', areasSfiaRoutes);
app.use('/api/v1/areasCfia', areasCfiaRoutes);
app.use('/api/v1/nivelesComplejidad', nivelesComplejidadRoutes);
app.use('/api/v1/sugerencias', sugerenciasRoutes);
app.use('/api/v1/importaciones', importacionesRoutes);
app.use('/api/v1/reportes', reportesRoutes);
app.use('/api/v1/notificaciones', notificacionesRoutes);
app.use('/api/v1/eventos', eventosRoutes);
app.use('/api/v1/roles', rolesRoutes);

// 5. Responde las URL que no existen y los errores. Van al final.
app.use(rutaNoEncontrada);
app.use(manejarErrores);

// 6. Conecta con MongoDB y, si lo logra, inicia el servidor.
async function iniciar() {
  try {
    await conectarDB();
  } catch (error) {
    console.error('No se pudo conectar con MongoDB:', error.message);
    process.exit(1);
  }

  const puerto = process.env.PORT || 4000;
  app.listen(puerto, () => {
    console.log(`API en http://localhost:${puerto}`);
  });
}

iniciar();
