
// RF-09: Imagen de perfil.

// Obtener la sesión del usuario que inició sesión.
const sesionPerfil = obtenerSesion();

// Verificar que exista una sesión activa.
if (sesionPerfil === null) {
  window.location.href = "../index.html";

} else {

  // Datos del usuario que inició sesión. Se piden a la API con GET /perfil.
  let usuarioPerfil = null;

  const formulario = document.getElementById("formImagenPerfil");
  const seleccionAvatar = document.getElementById("seleccionAvatar");
  const mensaje = document.getElementById("mensajeImagenPerfil");

  // Mostrar una imagen dentro del contenedor indicado.
  function mostrarImagenAvatar(idContenedor, imagen) {
    const contenedor = document.getElementById(idContenedor);

    // Si el usuario todavía no tiene imagen, utilizar A1.
    const avatar = imagen || "A1";

    // Crear el elemento de imagen.
    const foto = document.createElement("img");
    foto.src = "../img/" + avatar + ".png";
    foto.alt = t("Imagen de perfil");

    // Limpiar el contenido anterior y agregar la imagen.
    contenedor.innerHTML = "";
    contenedor.appendChild(foto);
  }

  // Calcular la edad a partir de la fecha de nacimiento.
  function calcularEdad(fechaNacimiento) {

    if (!fechaNacimiento) {
      return t("No disponible");
    }

    const fecha = new Date(fechaNacimiento + "T00:00:00");

    if (isNaN(fecha.getTime())) {
      return t("No disponible");
    }

    const hoy = new Date();
    let edad = hoy.getFullYear() - fecha.getFullYear();

    if (
      hoy.getMonth() < fecha.getMonth() ||
      (hoy.getMonth() === fecha.getMonth() &&
        hoy.getDate() < fecha.getDate())
    ) {
      edad--;
    }

    return edad + t(" años");
  }

  // Mostrar los datos y la imagen del usuario.
  function mostrarPerfil() {

    const imagen = usuarioPerfil.imagen || "A1";

    const nombreCompleto =
      usuarioPerfil.nombre + " " + usuarioPerfil.primerApellido + " " + usuarioPerfil.segundoApellido;

    document.getElementById("nombreEncabezado").textContent =
      nombreCompleto;

    document.getElementById("rolEncabezado").textContent =
      t(usuarioPerfil.rol || "");

    document.getElementById("nombrePerfil").textContent =
      nombreCompleto;

    document.getElementById("rolPerfil").textContent =
      usuarioPerfil.rol ? t(usuarioPerfil.rol) : t("Sin rol asignado");

    document.getElementById("escuelaPerfil").textContent =
      usuarioPerfil.escuela || "";

    document.getElementById("identificacionPerfil").textContent =
      usuarioPerfil.identificacion || t("No disponible");

    document.getElementById("correoPerfil").textContent =
      usuarioPerfil.correoInstitucional || t("No disponible");

    document.getElementById("correoPersonalPerfil").textContent =
      usuarioPerfil.correoPersonal || t("No disponible");

    document.getElementById("celularPerfil").textContent =
      usuarioPerfil.celular || t("No disponible");

    document.getElementById("fechaNacimientoPerfil").textContent =
      usuarioPerfil.fechaNacimiento || t("No disponible");

    document.getElementById("edadPerfil").textContent =
      calcularEdad(usuarioPerfil.fechaNacimiento);

    document.getElementById("sexoPerfil").textContent =
      usuarioPerfil.sexo ? t(usuarioPerfil.sexo) : t("No disponible");

    // Mostrar la imagen en el perfil y en el encabezado.
    mostrarImagenAvatar("avatarActual", imagen);
    mostrarImagenAvatar("avatarEncabezado", imagen);

    // Marcar el avatar que tiene guardado el usuario.
    document.querySelectorAll(
      'input[name="avatarUsuario"]'
    ).forEach(function (opcion) {

      opcion.checked = opcion.value === imagen;

    });
  }

  // Mostrar las opciones para cambiar el avatar.
  document.getElementById("btnCambiarAvatar").addEventListener(
    "click",
    function () {

      seleccionAvatar.classList.remove("oculto");
      mensaje.textContent = "";

    }
  );

  // Cancelar el cambio y conservar la imagen anterior.
  document.getElementById("btnCancelarAvatar").addEventListener(
    "click",
    function () {

      mostrarPerfil();
      seleccionAvatar.classList.add("oculto");
      mensaje.textContent = "";

    }
  );

  // Guardar la nueva imagen seleccionada en la API.
  formulario.addEventListener("submit", async function (evento) {

    evento.preventDefault();

    // Obtener el avatar seleccionado.
    const seleccion = document.querySelector(
      'input[name="avatarUsuario"]:checked'
    );

    if (seleccion === null) {
      mensaje.textContent = t("Selecciona una imagen de perfil.");
      return;
    }

    try {
      let resultado = await pedirApi("PATCH", "/perfil/imagen", { imagen: seleccion.value });

      usuarioPerfil = resultado.usuario;

      // La sesión guardada en el navegador también usa la imagen (encabezado).
      sesionPerfil.imagen = usuarioPerfil.imagen;
      guardarSesion(sesionPerfil);

      // Actualizar la imagen en pantalla.
      mostrarPerfil();

      // Ocultar las opciones después de guardar.
      seleccionAvatar.classList.add("oculto");

      mensaje.textContent = resultado.mensaje + ".";

    } catch (error) {

      mensaje.textContent = error.message;

    }
  });

  // Pide los datos del perfil a la API y los muestra.
  async function cargarPerfil() {
    try {
      usuarioPerfil = await pedirApi("GET", "/perfil");
      mostrarPerfil();
    } catch (error) {
      mensaje.textContent = error.message;
    }
  }

  // Cargar los datos del perfil al abrir la página.
  cargarPerfil();
}
