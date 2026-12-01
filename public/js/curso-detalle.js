// Funcionalidad para cambiar el estado de un curso a Inactivo.

let cursoActual = null;

// Consulta el curso seleccionado.
async function cargarCursoDetalle() {
  try {
    const parametros = new URLSearchParams(window.location.search);
    const codigo = parametros.get("codigo");

    if (!codigo) {
      throw new Error("No se indicó el código del curso.");
    }

    const cursos = await pedirApi("GET", "/cursos");

    cursoActual = cursos.find(
      curso => curso.codigo === codigo
    );

    if (!cursoActual) {
      throw new Error("No se encontró el curso solicitado.");
    }

    mostrarEstadoCurso();

    configurarCambioEstado();

  } catch (error) {
    alert(error.message);
  }
}

// Actualiza el estado que se muestra en la pantalla.
function mostrarEstadoCurso() {
  const elementoEstado = document.getElementById(
    "estadoCursoDetalle"
  );

  elementoEstado.textContent = cursoActual.estado;

  elementoEstado.className = "badge-estado";

  if (cursoActual.estado === "Activo") {
  elementoEstado.classList.add("activo");
  } else if (cursoActual.estado === "Inactivo") {

  if (cursoActual.estado === "Inactivo") {
    elementoEstado.classList.add("inactivo");
  } else if (cursoActual.estado === "Aprobado") {
    elementoEstado.classList.add("aprobado");
  } else if (cursoActual.estado === "En producción") {
    elementoEstado.classList.add("en-produccion");
  } else if (cursoActual.estado === "En desarrollo") {
    elementoEstado.classList.add("en-desarrollo");
  } else {
    elementoEstado.classList.add("borrador");
  }
}

// Configura el botón para cambiar el estado.
function configurarCambioEstado() {
  const sesion = obtenerSesion();

  const botonCambiar = document.querySelector(
    '[data-bs-target="#modalInactivar"]'
  );

  const botonConfirmar = document.getElementById(
    "btnConfirmarInactivar"
  );

  const autorizado = sesion &&
    (
      sesion.rol === "Administrador" ||
      sesion.rol === "Director de Escuela"
    );

  // Solo permite cambiar entre Activo e Inactivo.
  const estadoValido = ["Activo", "Inactivo"].includes(
    cursoActual.estado
  );

  if (!autorizado || !estadoValido) {
    botonCambiar.classList.add("oculto");
    return;
  }

  botonCambiar.classList.remove("oculto");

  // Cambia el mensaje según el estado actual.
  const mensaje = document.getElementById(
    "mensajeCambioEstado"
  );

  if (cursoActual.estado === "Activo") {
    mensaje.textContent =
      "¿Está seguro de que desea pasar este curso a Inactivo?";
  } else {
    mensaje.textContent =
      "¿Está seguro de que desea pasar este curso a Activo?";
  }

  botonConfirmar.addEventListener(
    "click",
    cambiarEstadoCurso
  );
}

// Envía la solicitud para cambiar el estado.
async function cambiarEstadoCurso() {
  try {
    // Determina el nuevo estado según el estado actual.
    const nuevoEstado = cursoActual.estado === "Activo"
      ? "Inactivo"
      : "Activo";

    await pedirApi(
      "PATCH",
      "/cursos/" + encodeURIComponent(cursoActual._id) + "/estado",
      {estado: nuevoEstado}
    );

    // Actualiza el curso mostrado.
    cursoActual.estado = nuevoEstado;

    mostrarEstadoCurso();

    // Cierra el modal.
    const modal = bootstrap.Modal.getInstance(
      document.getElementById("modalInactivar")
    );

    if (modal) {
      modal.hide();
    }

    // Actualiza el mensaje para el siguiente cambio.
    configurarMensajeCambioEstado();

  } catch (error) {
    alert(error.message);
  }
}

// Actualiza el mensaje de confirmación.
function configurarMensajeCambioEstado() {
  const mensaje = document.getElementById(
    "mensajeCambioEstado"
  );

  if (cursoActual.estado === "Activo") {
    mensaje.textContent =
      "¿Está seguro de que desea pasar este curso a Inactivo?";
  } else {
    mensaje.textContent =
      "¿Está seguro de que desea pasar este curso a Activo?";
  }
}

// Inicia la consulta del curso.
cargarCursoDetalle();