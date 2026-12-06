// Menú lateral y control de acceso según el rol del usuario.

// Permiso que pide cada página (Lab 19). Las que no están aquí solo piden haber iniciado sesión.
const PERMISO_PAGINA = {
  "curso-formulario.html": "cursos:crear",
  "revision.html": "cursos:revisar",
  "catalogos.html": "catalogos:editar",
  "usuarios.html": "usuarios:gestionar",
  "reportes.html": "reportes:ver"
};

// ¿El usuario puede abrir esta página? Editar un curso existente pide cursos:editar.
function tieneOpcion(pagina, buscar) {
  let permiso = PERMISO_PAGINA[pagina];

  if (pagina === "curso-formulario.html" && buscar && buscar.includes("id=")) {
    permiso = "cursos:editar";
  }

  return !permiso || puede(permiso);
}

// Muestra u oculta los elementos marcados con data-permiso.
function aplicarPermisos() {
  let elementos = document.querySelectorAll("[data-permiso]");

  for (let i = 0; i < elementos.length; i++) {
    elementos[i].classList.toggle("oculto", !puede(elementos[i].dataset.permiso));
  }
}

function armarMenu() {
  let elementos = document.querySelectorAll(
    ".menu-lateral .list-group-item"
  );

  for (let i = 0; i < elementos.length; i++) {
    let opcion = "";

    if (elementos[i].tagName === "A") {
      opcion = elementos[i].getAttribute("href");
    }

    if (opcion !== "") {
      elementos[i].classList.toggle("oculto", !tieneOpcion(opcion));
    }
  }
}

function paginaActual() {
  let partes = window.location.pathname.split("/");
  return partes[partes.length - 1];
}

// Verifica que exista una sesión válida en el servidor.
async function verificarSesion() {
  try {
    let respuesta = await pedirApi("GET", "/sesiones/actual");

    if (!respuesta.usuario) {
      throw new Error(t("No hay una sesión activa."));
    }

    // Actualiza la información local del usuario y sus permisos.
    guardarSesion(respuesta.usuario);
    guardarPermisos(respuesta.permisos);

    // Comprueba si el usuario tiene el permiso de la página.
    if (!tieneOpcion(paginaActual(), window.location.search)) {
      window.location.href = "inicio.html?sinPermiso=1";
      return;
    }

    armarMenu();
    aplicarPermisos();

  } catch (error) {
    // Si no existe una sesión, elimina los datos locales.
    cerrarSesion();

    window.location.href = "../index.html";
  }
}

// Con los permisos guardados se arma la página de una vez; verificarSesion los confirma con la API.
armarMenu();
aplicarPermisos();
verificarSesion();