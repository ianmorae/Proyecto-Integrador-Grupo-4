// Lista de cursos (RF-72)

// Almacena los cursos, las escuelas y las temáticas recibidos desde la API.
let cursosRegistrados = [];
let escuelasApi = [];
let carrerasApi = [];
let tematicasApi = [];
let nivelesApi = [];

// Lista de estados disponibles para filtrar los cursos.
let estadosFiltro = ["Borrador", "En desarrollo", "Aprobado", "En producción", "Activo", "Inactivo"];

// Lista de modalidades disponibles para filtrar los cursos.
let modalidadesFiltro = ["Virtual", "En vivo", "Presencial", "Híbrida"];

// Devuelve el nombre de la escuela a partir de su código.
function nombreEscuela(codigo) {
  let escuelas = escuelasApi;

  // Recorre la lista de escuelas para encontrar el código recibido.
  for (let i = 0; i < escuelas.length; i++) {
    if (escuelas[i].codigo === codigo) {
      return escuelas[i].nombre;
    }
  }

  // Si no encuentra la escuela, devuelve el código recibido.
  return codigo;
}

// El Director de Escuela solo ve los cursos de sus escuelas (RF-19).
function obtenerCursosVisibles() {
  let sesion = obtenerSesion();
  let cursos = cursosRegistrados;
  let escuelas = escuelasApi;
  let visibles = [];

  // Si no existe una sesión o no es Director de Escuela, devuelve todos los cursos.
  if (!sesion || sesion.rol !== "Director de Escuela") {
    return cursos;
  }

  // Recorre los cursos registrados.
  for (let i = 0; i < cursos.length; i++) {

    // Busca la escuela a la que pertenece cada curso.
    for (let j = 0; j < escuelas.length; j++) {

      // Verifica que el curso pertenezca a una escuela dirigida por el usuario.
      if (escuelas[j].codigo === cursos[i].escuela &&
          escuelas[j].director === sesion.correo) {
        visibles.push(cursos[i]);
      }
    }
  }

  // Devuelve únicamente los cursos de las escuelas del director.
  return visibles;
}

// Devuelve el nombre de un registro de catálogo a partir de su código.
function nombreDeCatalogo(registros, codigo) {
  for (let i = 0; i < registros.length; i++) {
    if (String(registros[i].codigo) === String(codigo)) {
      return registros[i].nombre;
    }
  }
  return "";
}

// Devuelve el texto que se mostrará en la columna del código.
function textoCodigo(curso) {
  if (curso.codigoDc) {
    return t("Lo genera DC");
  }
  return curso.codigo;
}

// Genera el texto según la cantidad de cursos encontrados.
function textoTotal(total) {
  if (total === 1) {
    return t("1 curso encontrado");
  }
  return total + t(" cursos encontrados");
}

// Crea una celda de la tabla con el texto recibido.
function crearCelda(texto) {
    let celda = document.createElement("td");

    // Si el contenido está vacío, muestra un guion.
    if (texto === "") {
        texto = "—";
    }

    celda.textContent = texto;
    return celda;
}

// Devuelve la clase de Bootstrap correspondiente al estado del curso.
function claseEstado(estado) {
    if (estado === "Borrador") {
        return "badge-estado borrador";
    }

    if (estado === "En desarrollo") {
        return "badge-estado en-desarrollo";
    }

    if (estado === "Aprobado") {
        return "badge-estado aprobado";
    }

    if (estado === "En producción") {
        return "badge-estado en-produccion";
    }

    if (estado === "Activo") {
        return "badge-estado activo";
    }

    if (estado === "Inactivo") {
        return "badge-estado inactivo";
    }

    return "badge text-bg-secondary";
}

// Crea la celda del estado con su badge correspondiente.
function crearCeldaEstado(estado) {
    let celda = document.createElement("td");
    let badge = document.createElement("span");

    badge.className = claseEstado(estado);
    badge.textContent = estado || "—";

    celda.appendChild(badge);

    return celda;
}

// Agrega una opción a una lista desplegable.
function agregarOpcionFiltro(id, valor, texto) {
  let opcion = document.createElement("option");

  opcion.value = valor;
  opcion.textContent = texto;
  document.getElementById(id).appendChild(opcion);
}

// Muestra en el filtro las carreras de la escuela elegida, o todas si no hay escuela.
function cargarFiltroCarreras() {
  let escuela = document.getElementById("filtroEscuela").value;
  let lista = document.getElementById("filtroCarrera");

  lista.innerHTML = "";
  agregarOpcionFiltro("filtroCarrera", "", t("Todas"));

  for (let i = 0; i < carrerasApi.length; i++) {
    if (escuela === "" || carrerasApi[i].escuela === escuela) {
      agregarOpcionFiltro("filtroCarrera", carrerasApi[i].codigo, carrerasApi[i].nombre);
    }
  }
}

// Carga las opciones disponibles en los filtros.
function cargarFiltros() {
  let escuelas = escuelasApi;

  // Agrega las escuelas registradas al filtro.
  for (let i = 0; i < escuelas.length; i++) {
    agregarOpcionFiltro("filtroEscuela", escuelas[i].codigo, escuelas[i].nombre);
  }

  // Agrega las carreras registradas al filtro.
  cargarFiltroCarreras();

  // Agrega los estados disponibles al filtro.
  for (let i = 0; i < estadosFiltro.length; i++) {
    agregarOpcionFiltro("filtroEstado", estadosFiltro[i], estadosFiltro[i]);
  }

  // Agrega las temáticas registradas al filtro.
  let tematicas = tematicasApi;

  for (let i = 0; i < tematicas.length; i++) {
    agregarOpcionFiltro("filtroTematica", tematicas[i].codigo, tematicas[i].nombre);
  }

  // Agrega las modalidades disponibles al filtro.
  for (let i = 0; i < modalidadesFiltro.length; i++) {
    agregarOpcionFiltro("filtroModalidad", modalidadesFiltro[i], modalidadesFiltro[i]);
  }
}

// Revisa si el curso cumple el texto y los filtros elegidos.
function cumpleFiltros(curso) {
  let texto = document.getElementById("buscarCurso").value.trim().toLowerCase();
  let escuela = document.getElementById("filtroEscuela").value;
  let carrera = document.getElementById("filtroCarrera").value;
  let estado = document.getElementById("filtroEstado").value;
  let modalidad = document.getElementById("filtroModalidad").value;
  let tematica = document.getElementById("filtroTematica").value;

  // Convierte los textos a minúsculas para facilitar la búsqueda.
  let codigo = String(curso.codigo || "").toLowerCase();
  let nombre = String(curso.nombreOficial || "").toLowerCase();
  let escuelaTexto = nombreEscuela(curso.escuela).toLowerCase();
  let tematicaTexto = nombreDeCatalogo(tematicasApi, curso.tematica).toLowerCase();

  // Verifica si el código, el nombre, la escuela o la temática contienen el texto buscado.
  if (texto !== "" && !codigo.includes(texto) && !nombre.includes(texto) &&
    !escuelaTexto.includes(texto) && !tematicaTexto.includes(texto)) {
    return false;
  }

  // Verifica si el curso tiene la temática seleccionada.
  if (tematica !== "" && String(curso.tematica) !== tematica) {
    return false;
  }

  // Verifica si el curso pertenece a la escuela seleccionada.
  if (escuela !== "" && curso.escuela !== escuela) {
    return false;
  }

  // Verifica si el curso pertenece a la carrera seleccionada.
  if (carrera !== "" && curso.carrera !== carrera) {
    return false;
  }

  // Verifica si el curso tiene el estado seleccionado.
  if (estado !== "" && curso.estado !== estado) {
    return false;
  }

  // Verifica si el curso tiene la modalidad seleccionada.
  if (modalidad !== "" && curso.modalidad !== modalidad) {
    return false;
  }

  return true;
}

// Restablece los filtros y actualiza la tabla.
function restablecerFiltros() {
  document.getElementById("formFiltros").reset();
  cargarFiltroCarreras();
  dibujarTablaCursos();
}

// Construye la tabla mostrando únicamente los cursos que cumplen los filtros.
function dibujarTablaCursos() {
  // El Director de Escuela solo ve los cursos de sus escuelas (RF-19).
  let cursos = obtenerCursosVisibles();
  let cuerpo = document.getElementById("tablaCursos");
  let encontrados = 0;
  
  // Limpia la tabla antes de mostrar los resultados.
  cuerpo.innerHTML = "";

  // Recorre los cursos registrados.
  for (let i = 0; i < cursos.length; i++) {

    // Omite los cursos que no cumplen los filtros.
    if (!cumpleFiltros(cursos[i])) {
      continue;
    }

    encontrados++;

    // Crea una fila para mostrar la información del curso.
    let fila = document.createElement("tr");

    fila.appendChild(crearCelda(textoCodigo(cursos[i])));
    // El nombre del curso es un enlace a su detalle.
    let celdaNombre = document.createElement("td");
    let enlace = document.createElement("a");
    enlace.href = "curso-detalle.html?id=" + encodeURIComponent(cursos[i]._id);
    enlace.textContent = cursos[i].nombreOficial;
    celdaNombre.appendChild(enlace);
    fila.appendChild(celdaNombre);
    fila.appendChild(crearCelda(nombreEscuela(cursos[i].escuela)));
    fila.appendChild(crearCelda(nombreDeCatalogo(tematicasApi, cursos[i].tematica)));
    fila.appendChild(crearCelda(nombreDeCatalogo(nivelesApi, cursos[i].nivel)));
    fila.appendChild(crearCelda(String(cursos[i].creditos || "")));
    fila.appendChild(crearCelda(cursos[i].modalidad));
    fila.appendChild(crearCelda(cursos[i].moneda || ""));
    fila.appendChild(crearCeldaEstado(cursos[i].estado));
    cuerpo.appendChild(fila);
  }

  // Actualiza la cantidad de cursos encontrados.
  document.getElementById("totalCursos").textContent = textoTotal(encontrados);

  // Si ningún curso coincide, se muestra un mensaje en lugar de la tabla.
  if (encontrados > 0) {
    document.getElementById("contenedorTabla").classList.remove("oculto");
    document.getElementById("sinCursos").classList.add("oculto");
  } else {
    document.getElementById("contenedorTabla").classList.add("oculto");
    document.getElementById("sinCursos").classList.remove("oculto");

    // Muestra un mensaje diferente según existan cursos registrados o no.
    if (cursos.length === 0) {
      document.getElementById("sinCursos").textContent = t("Todavía no hay cursos registrados.");
    } else {
      document.getElementById("sinCursos").textContent = t("No hay cursos que coincidan con los filtros.");
    }
  }
}


// Consulta los cursos registrados en la API.
async function cargarCursosDesdeApi() {
  try {
    // Solicita las escuelas y las temáticas para los filtros y los nombres.
    escuelasApi = await pedirApi("GET", "/escuelas");
    carrerasApi = await pedirApi("GET", "/carreras");
    tematicasApi = await pedirApi("GET", "/tematicas");
    nivelesApi = await pedirApi("GET", "/nivelesComplejidad");
    cargarFiltros();

    // Solicita todos los cursos al backend.
    cursosRegistrados = await pedirApi("GET", "/cursos");

    // Actualiza la tabla con los cursos recibidos.
    dibujarTablaCursos();

  } catch (error) {
    // Muestra el mensaje si ocurre un problema al consultar la API.
    document.getElementById("contenedorTabla").classList.add("oculto");
    document.getElementById("sinCursos").classList.remove("oculto");
    document.getElementById("sinCursos").textContent = error.message;
    document.getElementById("totalCursos").textContent = "";
  }
}

// Consulta los cursos y carga los filtros al iniciar.
cargarCursosDesdeApi();

// Evita que el formulario se envíe y recargue la página.
document.getElementById("formFiltros").addEventListener("submit", function (evento) {
  evento.preventDefault();
});

// Actualiza la tabla cada vez que cambia el texto de búsqueda.
document.getElementById("buscarCurso").addEventListener("input", dibujarTablaCursos);

// Cuando cambia la escuela, se actualizan las carreras del filtro y la tabla.
document.getElementById("filtroEscuela").addEventListener("change", function () {
  cargarFiltroCarreras();
  dibujarTablaCursos();
});

// Actualiza la tabla cuando cambia la carrera seleccionada.
document.getElementById("filtroCarrera").addEventListener("change", dibujarTablaCursos);

// Actualiza la tabla cuando cambia el estado seleccionado.
document.getElementById("filtroEstado").addEventListener("change", dibujarTablaCursos);

// Actualiza la tabla cuando cambia la modalidad seleccionada.
document.getElementById("filtroModalidad").addEventListener("change", dibujarTablaCursos);

// Actualiza la tabla cuando cambia la temática seleccionada.
document.getElementById("filtroTematica").addEventListener("change", dibujarTablaCursos);

// Restablece los filtros cuando se hace clic en el botón.
document.getElementById("btnRestablecer").addEventListener("click", restablecerFiltros);