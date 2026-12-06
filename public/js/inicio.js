// Página de inicio (inicio.html).

let sesion = obtenerSesion();

if (sesion === null) {
  window.location.href = "../index.html";
} else {
  document.getElementById("saludoInicio").textContent = t("Bienvenido, ") + sesion.nombre;
  document.getElementById("rolInicio").textContent = t("Rol: ") + t(sesion.rol);

  // Aviso cuando se intentó entrar a una página sin permiso (RF-16).
  if (window.location.search === "?sinPermiso=1") {
    document.getElementById("mensajeInicio").classList.remove("oculto");
  }

  // Los accesos rápidos tienen data-permiso: menu.js oculta los que el usuario no puede usar.
  let visibles = document.querySelectorAll(".contenido .acciones a:not(.oculto)").length;

  // Si no tiene ningún acceso rápido, se oculta la sección.
  if (visibles === 0) {
    document.getElementById("accesosRapidos").classList.add("oculto");
  }
}
