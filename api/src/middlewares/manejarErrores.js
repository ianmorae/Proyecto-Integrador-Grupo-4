// manejarErrores.js: responde cualquier error que no se haya manejado.

// Mensaje para cada campo que debe ser único.
const REPETIDOS = {
  codigo: 'Ya existe un registro con ese código',
  nombre: 'Ya existe un registro con ese nombre',
  identificacion: 'Ya existe un usuario con esa identificación',
  correoInstitucional: 'Ya existe un usuario con ese correo institucional'
};

function manejarErrores(error, req, res, next) {
  // 1. El cuerpo de la petición no es un JSON válido.
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ mensaje: 'El JSON enviado no es válido' });
  }

  // 2. El cuerpo supera el límite de tamaño (por ejemplo, documentos muy pesados).
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ mensaje: 'Los datos enviados son demasiado pesados' });
  }

  // 3. Falló una regla del esquema: se responde el mensaje de esa regla.
  if (error.name === 'ValidationError') {
    const primero = Object.values(error.errors)[0];
    const mensaje = primero.name === 'CastError'
      ? `El campo ${primero.path} no tiene un valor válido`
      : primero.message;
    return res.status(400).json({ mensaje });
  }

  // 4. Un valor no tiene el tipo esperado, por ejemplo un id mal escrito.
  if (error.name === 'CastError') {
    const mensaje = error.path === '_id'
      ? 'El id no es válido'
      : 'Uno de los datos enviados no es válido';
    return res.status(400).json({ mensaje });
  }

  // 5. Se repitió un valor que debe ser único.
  if (error.code === 11000) {
    const campo = Object.keys(error.keyValue)[0];
    const mensaje = REPETIDOS[campo] || 'Ese valor ya está registrado';
    return res.status(409).json({ mensaje });
  }

  // 6. Cualquier otro error: se registra en la terminal y se responde 500.
  console.error(error);
  res.status(500).json({ mensaje: 'Ocurrió un error en el servidor' });
}

module.exports = manejarErrores;
