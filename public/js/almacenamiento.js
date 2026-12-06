// almacenamiento.js: datos de la sesión que el navegador recuerda entre páginas.
// Los datos del sistema (usuarios, catálogos y cursos) están en MongoDB y se piden a la API.
// Aquí solo se guarda una copia de los datos públicos del usuario y sus permisos,
// para armar el encabezado y el menú sin esperar a la API. La sesión real vive en el servidor.

// ===== Sesión =====
function obtenerSesion() {
  return JSON.parse(localStorage.getItem("usuarioActivo"));
}

function guardarSesion(sesion) {
  localStorage.setItem("usuarioActivo", JSON.stringify(sesion));
}

// Permisos del rol (Lab 19). La API los envía al iniciar sesión y en cada página.
function guardarPermisos(permisos) {
  localStorage.setItem("permisos", JSON.stringify(permisos || []));
}

// ¿El usuario tiene este permiso? Por ejemplo puede("cursos:aprobar").
// Solo muestra u oculta opciones: quien de verdad revisa el permiso es la API.
function puede(permiso) {
  let permisos = JSON.parse(localStorage.getItem("permisos") || "[]");
  return permisos.includes(permiso);
}

// Cierra la sesión borrando el usuario activo.
function cerrarSesion() {
  localStorage.removeItem("usuarioActivo");
  localStorage.removeItem("permisos");
}
