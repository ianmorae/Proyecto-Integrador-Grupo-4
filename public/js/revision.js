// revision.js: bandeja de cursos pendientes de revisión (HU-18).

let cursosPendientes = [];

// Consulta los cursos que están En desarrollo.
async function cargarCursosPendientes() {
  const tabla = document.getElementById("tablaRevision");
  const mensaje = document.getElementById("sinCursosRevision");

  try {
    cursosPendientes = await pedirApi( "GET", "/cursos/pendientes/revision");
    dibujarTablaRevision();

  } catch (error) {
    tabla.innerHTML = "";
    mensaje.textContent = error.message;
    mensaje.classList.remove("oculto");
  }
}

// Construye la tabla de cursos pendientes.
function dibujarTablaRevision() {
  const tabla = document.getElementById("tablaRevision");
  const mensaje = document.getElementById("sinCursosRevision");

  tabla.innerHTML = "";

  if (cursosPendientes.length === 0) {
    mensaje.textContent = "No hay cursos pendientes de revisión.";
    mensaje.classList.remove("oculto");
    return;
  }

  mensaje.classList.add("oculto");

  for (let i = 0; i < cursosPendientes.length; i++) {
    const curso = cursosPendientes[i];
    const fila = document.createElement("tr");

    const codigo = document.createElement("td");
    codigo.textContent = curso.codigo || "Pendiente de asignar";
    fila.appendChild(codigo);

    const nombre = document.createElement("td");
    nombre.textContent = curso.nombreOficial;
    fila.appendChild(nombre);

    const escuela = document.createElement("td");
    escuela.textContent = curso.escuela;
    fila.appendChild(escuela);

    const enviado = document.createElement("td");
    enviado.textContent = "Director de Escuela";
    fila.appendChild(enviado);

    const fecha = document.createElement("td");
    fecha.textContent = curso.updatedAt
      ? new Date(curso.updatedAt).toLocaleDateString("es-CR")
      : "—";
    fila.appendChild(fecha);

    const accion = document.createElement("td");

    const enlace = document.createElement("a");
    enlace.href =
      "curso-formulario.html?id=" + encodeURIComponent(curso._id);
    enlace.className = "btn btn-sm btn-outline-primary";
    enlace.textContent = "Revisar y editar";

    accion.appendChild(enlace);
    fila.appendChild(accion);

    tabla.appendChild(fila);
  }
}

// Inicia la bandeja.
cargarCursosPendientes();