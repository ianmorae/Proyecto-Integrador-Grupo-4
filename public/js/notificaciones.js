// notificaciones.js: campana de notificaciones del encabezado (HU-17).
// Muestra los avisos del usuario sobre sus cursos y permite marcarlos como leídos.

// Cada cuánto se revisan las notificaciones nuevas (1 minuto).
const INTERVALO_NOTIFICACIONES = 60000;

// Agrega la campana al encabezado, antes del nombre del usuario.
function crearCampana() {
  const usuario = document.querySelector(".usuario-encabezado");

  if (!usuario) {
    return;
  }

  const contenedor = document.createElement("div");
  contenedor.className = "dropdown campana-notificaciones";
  contenedor.innerHTML =
    '<button type="button" class="btn btn-outline-light btn-sm position-relative" id="btnNotificaciones" ' +
    'data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false" ' +
    'aria-label="Notificaciones" data-i18n-aria-label="notificaciones.titulo">' +
    '<svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">' +
    '<path d="M8 16a2 2 0 0 0 2-2H6a2 2 0 0 0 2 2M8 1.918l-.797.161A4 4 0 0 0 4 6c0 .628-.134 2.197-.459 3.742-.16.767-.376 1.566-.663 2.258h10.244c-.287-.692-.502-1.49-.663-2.258C12.134 8.197 12 6.628 12 6a4 4 0 0 0-3.203-3.92zM14.22 12c.223.447.481.801.78 1H1c.299-.199.557-.553.78-1C2.68 10.2 3 6.88 3 6c0-2.42 1.72-4.44 4.005-4.901a1 1 0 1 1 1.99 0A5 5 0 0 1 13 6c0 .88.32 4.2 1.22 6"/>' +
    '</svg>' +
    '<span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger oculto" id="contadorNotificaciones"></span>' +
    '</button>' +
    '<div class="dropdown-menu dropdown-menu-end lista-notificaciones" data-bs-theme="light">' +
    '<div class="d-flex justify-content-between align-items-center px-3 py-2">' +
    '<strong data-i18n="notificaciones.titulo">Notificaciones</strong>' +
    '<button type="button" class="btn btn-link btn-sm p-0" id="btnLeerTodas" data-i18n="notificaciones.marcar_todas">Marcar todas como leídas</button>' +
    '</div>' +
    '<div id="listaNotificaciones"></div>' +
    '</div>';

  usuario.parentNode.insertBefore(contenedor, usuario);

  document.getElementById("btnLeerTodas").addEventListener("click", marcarTodasLeidas);
}

// Muestra la cantidad de notificaciones sin leer sobre la campana.
function mostrarContador(noLeidas) {
  const contador = document.getElementById("contadorNotificaciones");

  contador.textContent = noLeidas > 9 ? "9+" : String(noLeidas);
  contador.classList.toggle("oculto", noLeidas === 0);
}

// Construye la lista de notificaciones dentro del menú de la campana.
function dibujarNotificaciones(notificaciones) {
  const lista = document.getElementById("listaNotificaciones");
  lista.innerHTML = "";

  if (notificaciones.length === 0) {
    const vacio = document.createElement("p");
    vacio.className = "texto-ayuda px-3 py-2 mb-0";
    vacio.dataset.i18n = "notificaciones.sin_notificaciones";
    vacio.textContent = t("No tienes notificaciones.");
    lista.appendChild(vacio);
  }

  for (let i = 0; i < notificaciones.length; i++) {
    const notificacion = notificaciones[i];

    // textContent para que el mensaje se muestre como texto y no como HTML.
    const enlace = document.createElement("a");
    enlace.className = "dropdown-item notificacion" + (notificacion.leida ? "" : " no-leida");
    enlace.href = "curso-detalle.html?id=" + encodeURIComponent(notificacion.curso);

    const mensaje = document.createElement("span");
    mensaje.className = "d-block";
    mensaje.textContent = notificacion.mensaje;

    const fecha = document.createElement("small");
    fecha.className = "texto-ayuda";
    fecha.textContent = new Date(notificacion.createdAt).toLocaleString("es-CR");

    enlace.appendChild(mensaje);
    enlace.appendChild(fecha);

    // Al abrirla se marca como leída y luego se abre el detalle del curso.
    enlace.addEventListener("click", async function (evento) {
      evento.preventDefault();
      await marcarLeida(notificacion);
      window.location.href = enlace.href;
    });

    lista.appendChild(enlace);
  }

  // HU-24: traduce los textos nuevos si el usuario eligió inglés.
  if (typeof cambiarTextos === "function") {
    cambiarTextos();
  }
}

// Pide a la API las notificaciones del usuario.
async function cargarNotificaciones() {
  try {
    const respuesta = await pedirApi("GET", "/notificaciones");
    mostrarContador(respuesta.noLeidas);
    dibujarNotificaciones(respuesta.notificaciones);
  } catch (error) {
    // Si falla, la campana queda sin contador y se intenta de nuevo en el siguiente minuto.
    mostrarContador(0);
  }
}

// Marca una notificación como leída.
async function marcarLeida(notificacion) {
  if (notificacion.leida) {
    return;
  }

  try {
    await pedirApi("PATCH", "/notificaciones/" + encodeURIComponent(notificacion._id) + "/leida", {});
  } catch (error) {
    // Si no se pudo marcar, se abre el curso de todas formas.
  }
}

// Marca todas las notificaciones como leídas.
async function marcarTodasLeidas() {
  try {
    await pedirApi("PATCH", "/notificaciones/leidas", {});
    await cargarNotificaciones();
  } catch (error) {
    mostrarContador(0);
  }
}

// Inicia la campana solo si hay una sesión abierta.
if (obtenerSesion() !== null) {
  crearCampana();
  cargarNotificaciones();
  setInterval(cargarNotificaciones, INTERVALO_NOTIFICACIONES);
}
