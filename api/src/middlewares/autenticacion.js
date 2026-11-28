function requiereSesion(req, res, next) {
  if (!req.session || !req.session.usuario) {
    return res.status(401).json({
      mensaje: 'Debes iniciar sesión para acceder.'
    });
  }

  next();
}

function requiereRol(...rolesPermitidos) {
  return function (req, res, next) {
    if (!req.session || !req.session.usuario) {
      return res.status(401).json({
        mensaje: 'Debes iniciar sesión para acceder.'
      });
    }

    if (!rolesPermitidos.includes(req.session.usuario.rol)) {
      return res.status(403).json({
        mensaje: 'No tienes permiso para realizar esta acción.'
      });
    }

    next();
  };
}

module.exports = {
  requiereSesion,
  requiereRol
};