// curso-detalle.js: muestra toda la información del curso y permite cambiar su estado.

let cursoActual = null;

// Catálogos para mostrar nombres en lugar de códigos.
let catalogosDetalle = {};

// Consulta el curso seleccionado (RF-73).
async function cargarCursoDetalle() {
  try {
    const parametros = new URLSearchParams(window.location.search);
    const id = parametros.get("id");

    if (!id) {
      throw new Error(t("No se indicó el curso."));
    }

    cursoActual = await pedirApi("GET", "/cursos/" + encodeURIComponent(id));

    await cargarCatalogosDetalle();
    mostrarDatosCurso();
    mostrarDocumentos();
    mostrarEstadoCurso();
    configurarCambioEstado();
    configurarAccionesRevision();
    await configurarEdicionCurso();

  } catch (error) {
    mostrarMensaje("mensajeDetalle", error.message, "error");
  }
}

// Pide a la API los catálogos que usa el curso.
async function cargarCatalogosDetalle() {
  const rutas = [
    "escuelas", "carreras", "areasSfia", "areasCfia", "tematicas",
    "nivelesComplejidad", "metodologias", "casasCertificadoras", "certificaciones"
  ];

  for (let i = 0; i < rutas.length; i++) {
    catalogosDetalle[rutas[i]] = await pedirApi("GET", "/" + rutas[i]);
  }
}

// HU-18: configura el botón Editar según el rol y el estado del curso.
async function configurarEdicionCurso() {
  const sesion = obtenerSesion();
  const botonEditar = document.getElementById("btnEditarCurso");

  let puedeEditar = false;

  if (sesion && sesion.rol === "Administrador") {
    puedeEditar = true;
  }

  if (
    sesion &&
    sesion.rol === "Desarrollo Curricular" &&
    cursoActual.estado === "En desarrollo"
  ) {
    puedeEditar = true;
  }

  if (
    sesion &&
    sesion.rol === "Director de Escuela" &&
    cursoActual.estado === "Borrador"
  ) {
    const escuelas = await pedirApi("GET", "/escuelas");

    const correo = (
      sesion.correo || sesion.correoInstitucional || ""
    ).toLowerCase();

    for (let i = 0; i < escuelas.length; i++) {
      if (
        String(escuelas[i].codigo) === String(cursoActual.escuela) &&
        escuelas[i].director.toLowerCase() === correo
      ) {
        puedeEditar = true;
        break;
      }
    }
  }

  if (!puedeEditar) {
    botonEditar.classList.add("oculto");
    return;
  }

  botonEditar.classList.remove("oculto");

  botonEditar.addEventListener("click", function () {
    window.location.href =
      "curso-formulario.html?id=" +
      encodeURIComponent(cursoActual._id);
  });
}

// Devuelve el nombre de un registro del catálogo a partir de su código.
function nombreEnCatalogo(catalogo, codigo) {
  const registros = catalogosDetalle[catalogo] || [];

  for (let i = 0; i < registros.length; i++) {
    if (String(registros[i].codigo) === String(codigo)) {
      return registros[i].nombre;
    }
  }

  return codigo;
}

// Escribe el valor en el elemento indicado, o un guion si está vacío.
function escribirDato(id, valor) {
  const vacio = valor === undefined || valor === null || valor === "";
  document.getElementById(id).textContent = vacio ? "—" : valor;
}

// Muestra todos los datos del curso.
function mostrarDatosCurso() {
  const curso = cursoActual;

  document.getElementById("nombreCursoDetalle").textContent = curso.nombreOficial;
  document.getElementById("codigoCursoDetalle").textContent = curso.codigoDc
    ? t("El código lo genera Desarrollo Curricular")
    : t("Código: ") + curso.codigo;

  escribirDato("detalleEscuela", nombreEnCatalogo("escuelas", curso.escuela));
  escribirDato("detalleCarrera", nombreEnCatalogo("carreras", curso.carrera));
  escribirDato("detallePowerCampus", curso.nombrePowerCampus);
  escribirDato("detalleEcommerce", curso.ecommerce);
  escribirDato("detallePeriodo", curso.periodo);
  escribirDato("detalleAreaSfia", nombreEnCatalogo("areasSfia", curso.areaSfia));
  escribirDato("detalleAreaCfia", nombreEnCatalogo("areasCfia", curso.areaCfia));
  escribirDato("detalleTematica", nombreEnCatalogo("tematicas", curso.tematica));
  escribirDato("detalleFechaModificacion", curso.fechaModificacion);

  escribirDato("detalleCreditos", curso.creditos);
  escribirDato("detalleHorasClase", curso.horasClase);
  escribirDato("detalleHorasExtra", curso.horasExtraclase);
  escribirDato("detalleTotalHoras", curso.totalHoras);
  escribirDato("detalleModalidad", curso.modalidad);
  escribirDato("detalleNivel", nombreEnCatalogo("nivelesComplejidad", curso.nivel));
  escribirDato("detalleMetodologia", nombreEnCatalogo("metodologias", curso.metodologia));

  escribirDato("detallePrograma", curso.programa);
  escribirDato("detalleMoneda", curso.moneda);
  escribirDato("detalleCertificacion", nombreEnCatalogo("certificaciones", curso.certificacion));
  escribirDato("detalleCasaCertificadora", nombreEnCatalogo("casasCertificadoras", curso.casaCertificadora));
  escribirDato("detalleRequisitosIndispensables", curso.requisitosIndispensables);
  escribirDato("detalleRequisitosDeseables", curso.requisitosDeseables);

  escribirDato("detalleDescripcionCorta", curso.descripcionCorta);
  escribirDato("detalleMetaDescripcion", curso.metaDescripcion);
  escribirDato("detalleDescripcionLarga", curso.descripcionLarga);
  escribirDato("detalleCompetencia", curso.competencia);
  escribirDato("detalleCapacidades", curso.capacidades);
  escribirDato("detallePerfilIngreso", curso.perfilIngreso);
  escribirDato("detallePerfilSalida", curso.perfilSalida);
  escribirDato("detallePalabrasClave", curso.palabrasClave);
  escribirDato("detalleMetadata", curso.metadata);
  escribirDato("detalleFechaMetadata", curso.fechaMetadata);

  // HU-19: muestra quién aprobó el curso y la fecha de aprobación.
  escribirDato("detalleAprobadoPor", curso.aprobadoPor);
  escribirDato("detalleFechaAprobacion", curso.fechaAprobacion);
}

// RF-52: muestra los documentos del curso con un enlace para descargarlos.
function mostrarDocumentos() {
  const contenedor = document.getElementById("documentosCurso");
  const documentos = [cursoActual.documentoWord, cursoActual.documentoPdf];
  let cantidad = 0;

  contenedor.innerHTML = "";

  for (let i = 0; i < documentos.length; i++) {
    if (!documentos[i] || !documentos[i].contenido) {
      continue;
    }

    const enlace = document.createElement("a");
    enlace.href = documentos[i].contenido;
    enlace.download = documentos[i].nombre;
    enlace.textContent = t("Descargar ") + documentos[i].nombre;
    enlace.className = "d-block mb-2";
    contenedor.appendChild(enlace);
    cantidad++;
  }

  if (cantidad === 0) {
    const aviso = document.createElement("p");
    aviso.className = "texto-ayuda mb-0";
    aviso.textContent = t("No hay documentos disponibles.");
    contenedor.appendChild(aviso);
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
      t("¿Está seguro de que desea pasar este curso a Inactivo?");
  } else {
    mensaje.textContent =
      t("¿Está seguro de que desea pasar este curso a Activo?");
  }

  botonConfirmar.addEventListener(
    "click",
    cambiarEstadoCurso
  );
}

// Envía la solicitud para cambiar el estado.
async function cambiarEstadoCurso() {
  // Cierra el modal; el resultado se muestra en la página.
  const modal = bootstrap.Modal.getInstance(
    document.getElementById("modalInactivar")
  );

  if (modal) {
    modal.hide();
  }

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

    // Actualiza el mensaje para el siguiente cambio.
    configurarMensajeCambioEstado();

    mostrarMensaje("mensajeDetalle", t("El estado del curso se cambió a ") + nuevoEstado + ".", "valido");

  } catch (error) {
    mostrarMensaje("mensajeDetalle", error.message, "error");
  }
}

// Actualiza el mensaje de confirmación.
function configurarMensajeCambioEstado() {
  const mensaje = document.getElementById(
    "mensajeCambioEstado"
  );

  if (cursoActual.estado === "Activo") {
    mensaje.textContent =
      t("¿Está seguro de que desea pasar este curso a Inactivo?");
  } else {
    mensaje.textContent =
      t("¿Está seguro de que desea pasar este curso a Activo?");
  }
}


// HU-19: configura los botones según el rol y el estado del curso.
function configurarAccionesRevision() {
  const sesion = obtenerSesion();

  const autorizado = sesion &&
    (
      sesion.rol === "Desarrollo Curricular" ||
      sesion.rol === "Administrador"
    );

  const botonAprobar = document.getElementById("btnAprobarCurso");
  const botonPublicar = document.getElementById("btnPublicarCurso");

  // Solo se puede aprobar un curso En desarrollo.
  if (!autorizado || cursoActual.estado !== "En desarrollo") {
    botonAprobar.classList.add("oculto");
  } else {
    botonAprobar.classList.remove("oculto");

    document.getElementById("btnConfirmarAprobacion")
      .addEventListener("click", aprobarCurso);
  }

  // Solo se puede publicar un curso Aprobado.
  if (!autorizado || cursoActual.estado !== "Aprobado") {
    botonPublicar.classList.add("oculto");
  } else {
    botonPublicar.classList.remove("oculto");

    document.getElementById("btnConfirmarPublicacion")
      .addEventListener("click", publicarCurso);
  }
}

// HU-19: solicita la aprobación del curso.
async function aprobarCurso() {
  try {
    await pedirApi(
      "PATCH",
      "/cursos/" + encodeURIComponent(cursoActual._id) + "/aprobar",
      {}
    );

    cursoActual = await pedirApi(
      "GET",
      "/cursos/" + encodeURIComponent(cursoActual._id)
    );

    bootstrap.Modal.getInstance(
      document.getElementById("modalAprobar")
    ).hide();

    mostrarDatosCurso();
    mostrarEstadoCurso();
    configurarAccionesRevision();

    mostrarMensaje(
      "mensajeDetalle",
      t("El curso fue aprobado correctamente."),
      "valido"
    );

  } catch (error) {
    const modal = bootstrap.Modal.getInstance(
      document.getElementById("modalAprobar")
     );
     if (modal) {
      modal.hide();
    }
    mostrarMensaje("mensajeDetalle", error.message, "error");
  }
}

// HU-19: solicita la publicación del curso aprobado.
async function publicarCurso() {
  try {
    await pedirApi(
      "PATCH",
      "/cursos/" + encodeURIComponent(cursoActual._id) + "/publicar",
      {}
    );

    cursoActual = await pedirApi(
      "GET",
      "/cursos/" + encodeURIComponent(cursoActual._id)
    );

    bootstrap.Modal.getInstance(
      document.getElementById("modalPublicar")
    ).hide();

    mostrarDatosCurso();
    mostrarEstadoCurso();
    configurarAccionesRevision();

    mostrarMensaje(
      "mensajeDetalle",
      t("El curso fue publicado correctamente."),
      "valido"
    );

  } catch (error) {
    const modal = bootstrap.Modal.getInstance(
      document.getElementById("modalPublicar")
    );

    if (modal) {
      modal.hide();
    }

    mostrarMensaje("mensajeDetalle", error.message, "error");
  }
}
// Inicia la consulta del curso.
cargarCursoDetalle();