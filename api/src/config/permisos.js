// permisos.js: lo que puede hacer cada rol (Lab 19, matriz de permisos del ERS).
// Los roles no cambian mientras la aplicación corre: están escritos aquí.
// Para dar o quitar un permiso se cambia esta lista, y la API y el frontend lo respetan.
// Consultar cursos, catálogos, el perfil y las notificaciones solo pide haber iniciado sesión.

const PERMISOS = {
  'Administrador': [
    'cursos:crear', 'cursos:editar', 'cursos:enviar', 'cursos:revisar',
    'cursos:aprobar', 'cursos:publicar', 'cursos:inactivar', 'cursos:reactivar',
    'catalogos:editar', 'usuarios:gestionar', 'reportes:ver', 'sugerencias:usar'
  ],
  'Director de Escuela': [
    'cursos:crear', 'cursos:editar', 'cursos:enviar', 'cursos:inactivar', 'cursos:reactivar',
    'reportes:ver', 'sugerencias:usar'
  ],
  'Desarrollo Curricular': [
    'cursos:editar', 'cursos:revisar', 'cursos:aprobar', 'cursos:publicar',
    'sugerencias:usar'
  ],
  'Rectoría': ['reportes:ver'],
  'Vicerrectoría': ['reportes:ver']
};

// Devuelve la lista de permisos de un rol. Un rol desconocido no tiene ninguno.
function permisosDe(rol) {
  return PERMISOS[rol] || [];
}

module.exports = { permisosDe };
