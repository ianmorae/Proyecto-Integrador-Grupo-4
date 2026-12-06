const { permisosDe } = require('../config/permisos');

function requiereSesion(req, res, next) {
  if (!req.session || !req.session.usuario) {
    return res.status(401).json({
      mensaje: 'Debes iniciar sesión para acceder.'
    });
  }

  next();
}

// Crea un middleware que exige un permiso de config/permisos.js (Lab 19).
// Va después de requiereSesion. permiso: por ejemplo 'cursos:aprobar'.
function requierePermiso(permiso) {
  return function (req, res, next) {
    if (!permisosDe(req.session.usuario.rol).includes(permiso)) {
      return res.status(403).json({
        mensaje: 'No tienes permiso para realizar esta acción.'
      });
    }

    next();
  };
}

module.exports = {
  requiereSesion,
  requierePermiso
};
