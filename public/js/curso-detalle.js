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

  const botonInactivar = document.querySelector(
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

  // Solo los roles autorizados pueden realizar esta acción.
  if (!autorizado || cursoActual.estado === "Inactivo") {
    botonInactivar.classList.add("oculto");
    return;
  }

  botonConfirmar.addEventListener(
    "click",
    cambiarEstadoCurso
  );
}

// Envía la solicitud para cambiar el estado.
async function cambiarEstadoCurso() {
  try {
    await pedirApi(
      "PATCH",
      "/cursos/" + encodeURIComponent(cursoActual._id) + "/estado",
      {
        estado: "Inactivo"
      }
    );

    // Actualiza el curso mostrado.
    cursoActual.estado = "Inactivo";

    mostrarEstadoCurso();

    // Cierra el modal.
    const modal = bootstrap.Modal.getInstance(
      document.getElementById("modalInactivar")
    );

    if (modal) {
      modal.hide();
    }

    // Oculta el botón porque el curso ya está inactivo.
    document.querySelector(
      '[data-bs-target="#modalInactivar"]'
    ).classList.add("oculto");

    alert("El curso se cambió a Inactivo correctamente.");

  } catch (error) {
    alert(error.message);
  }
}

// Inicia la consulta del curso.
cargarCursoDetalle();