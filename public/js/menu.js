// Menú lateral y control de acceso según el rol del usuario.

function opcionesDelRol(rol) {
  if (rol === "Administrador") {
    return [
      "inicio.html",
      "cursos.html",
      "curso-formulario.html",
      "revision.html",
      "curso-detalle.html",
      "catalogos.html",
      "usuarios.html",
      "reportes.html",
      "perfil.html"
    ];
  }

  if (rol === "Director de Escuela") {
    return [
      "inicio.html",
      "cursos.html",
      "curso-formulario.html",
      "curso-detalle.html",
      "reportes.html",
      "perfil.html"
    ];
  }

  if (rol === "Desarrollo Curricular") {
    return [
      "inicio.html",
      "cursos.html",
      "revision.html",
      "curso-formulario.html",
      "curso-detalle.html",
      "perfil.html"
    ];
  }

  // Rectoría y Vicerrectoría.
  return [
    "inicio.html",
    "cursos.html",
    "curso-detalle.html",
    "reportes.html",
    "perfil.html"
  ];
}

function tieneOpcion(rol, opcion) {
  let opciones = opcionesDelRol(rol);

  for (let i = 0; i < opciones.length; i++) {
    if (opciones[i] === opcion) {
      return true;
    }
  }

  return false;
}

function armarMenu(rol) {
  let elementos = document.querySelectorAll(
    ".menu-lateral .list-group-item"
  );

  for (let i = 0; i < elementos.length; i++) {
    let opcion = "";

    if (elementos[i].tagName === "A") {
      opcion = elementos[i].getAttribute("href");
    }

    if (opcion !== "" && !tieneOpcion(rol, opcion)) {
      elementos[i].classList.add("oculto");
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

    // Actualiza la información local del usuario.
    guardarSesion(respuesta.usuario);

    let sesionMenu = respuesta.usuario;
    let paginaMenu = paginaActual();

    // Comprueba si el rol puede entrar a la página.
    if (!tieneOpcion(sesionMenu.rol, paginaMenu)) {
      window.location.href = "inicio.html?sinPermiso=1";
      return;
    }

    armarMenu(sesionMenu.rol);

  } catch (error) {
    // Si no existe una sesión, elimina los datos locales.
    cerrarSesion();

    window.location.href = "../index.html";
  }
}

verificarSesion();