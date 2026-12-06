let periodosReporte = ["I cuatrimestre", "II cuatrimestre", "III cuatrimestre"];

// Escuelas que respondió la API.
let escuelasApi = [];

// Conteos que calculó la API con los filtros elegidos (HU-23).
let reporteApi = { total: 0, porEstado: [], porPeriodo: [], porEscuela: [] };

// Cursos que respondió la API. Al Director de Escuela la API solo le envía los de su escuela.
let cursosApi = [];


// Devuelve los cursos que se muestran en el reporte.
function cursosDelReporte() {
  return cursosApi;
}


// Las opciones salen del primer reporte: el Director solo recibe sus escuelas.
function cargarFiltrosReporte() {
  for (let i = 0; i < reporteApi.porEstado.length; i++) {
    let estado = reporteApi.porEstado[i].estado;
    agregarOpcion("filtroEstadoReporte", estado, estado);
  }

  for (let i = 0; i < periodosReporte.length; i++) {
    agregarOpcion("filtroPeriodoReporte", periodosReporte[i], periodosReporte[i]);
  }

  for (let i = 0; i < reporteApi.porEscuela.length; i++) {
    agregarOpcion("filtroEscuelaReporte", reporteApi.porEscuela[i].codigo, reporteApi.porEscuela[i].nombre);
  }
}

// Arma la dirección del reporte con los filtros elegidos.
function rutaReporte() {
  let filtros = new URLSearchParams();
  let ids = { estado: "filtroEstadoReporte", periodo: "filtroPeriodoReporte", escuela: "filtroEscuelaReporte" };

  for (let nombre in ids) {
    let valor = document.getElementById(ids[nombre]).value;
    if (valor !== "") {
      filtros.append(nombre, valor);
    }
  }
  return "/reportes?" + filtros.toString();
}

// Llena una tabla de dos columnas: nombre y cantidad de cursos.
function dibujarConteos(idTabla, filas, campoNombre) {
  let cuerpo = document.getElementById(idTabla);

  cuerpo.innerHTML = "";

  for (let i = 0; i < filas.length; i++) {
    let fila = document.createElement("tr");
    let cantidad = crearCelda(String(filas[i].cantidad));

    cantidad.className = "text-end";
    fila.appendChild(crearCelda(t(filas[i][campoNombre])));
    fila.appendChild(cantidad);
    cuerpo.appendChild(fila);
  }
}

function cumpleFiltrosReporte(curso) {
  let estado = document.getElementById("filtroEstadoReporte").value;
  let periodo = document.getElementById("filtroPeriodoReporte").value;
  let escuela = document.getElementById("filtroEscuelaReporte").value;

  if (estado !== "" && curso.estado !== estado) {
    return false;
  }
  if (periodo !== "" && curso.periodo !== periodo) {
    return false;
  }
  if (escuela !== "" && curso.escuela !== escuela) {
    return false;
  }
  return true;
}




// Dibuja una tarjeta por estado con la cantidad que calculó la API.
function dibujarResumen() {
  let resumen = document.getElementById("resumenReporte");
  let estados = reporteApi.porEstado;

  resumen.innerHTML = "";

  for (let i = 0; i < estados.length; i++) {
    let columna = document.createElement("div");
    let tarjeta = document.createElement("div");
    let cuerpo = document.createElement("div");
    let cantidad = document.createElement("p");
    let nombre = document.createElement("p");

    columna.className = "col";
    tarjeta.className = "card h-100 text-center";
    cuerpo.className = "card-body";
    cantidad.className = "fs-2 fw-bold mb-0";
    nombre.className = "mb-0";

    cantidad.textContent = estados[i].cantidad;
    nombre.textContent = t(estados[i].estado);

    cuerpo.appendChild(cantidad);
    cuerpo.appendChild(nombre);
    tarjeta.appendChild(cuerpo);
    columna.appendChild(tarjeta);
    resumen.appendChild(columna);
  }
}



// Pide a la API los conteos con los filtros elegidos y actualiza la página.
async function dibujarReporte() {
  try {
    reporteApi = await pedirApi("GET", rutaReporte());
  } catch (error) {
    mostrarMensaje("mensajeReporte", error.message, "error");
    return;
  }

  ocultarMensaje("mensajeReporte");
  dibujarResumen();
  dibujarConteos("tablaPeriodoReporte", reporteApi.porPeriodo, "periodo");
  dibujarConteos("tablaEscuelaReporte", reporteApi.porEscuela, "nombre");

  let cursos = cursosDelReporte();
  let filtrados = [];
  let cuerpo = document.getElementById("tablaReporte");
  let sinReporte = document.getElementById("sinReporte");

  for (let i = 0; i < cursos.length; i++) {
    if (cumpleFiltrosReporte(cursos[i])) {
      filtrados.push(cursos[i]);
    }
  }

  cuerpo.innerHTML = "";

  for (let i = 0; i < filtrados.length; i++) {
    let fila = document.createElement("tr");

    fila.appendChild(crearCelda(textoCodigo(filtrados[i])));
    fila.appendChild(crearCelda(filtrados[i].nombreOficial));
    fila.appendChild(crearCelda(nombreDeCodigo(escuelasApi, filtrados[i].escuela)));
    fila.appendChild(crearCelda(t(filtrados[i].periodo || "")));
    fila.appendChild(crearCeldaEstado(filtrados[i].estado));
    fila.appendChild(crearCelda(filtrados[i].fechaModificacion));
    cuerpo.appendChild(fila);
  }

  document.getElementById("totalReporte").textContent = textoTotal(filtrados.length);

  if (filtrados.length > 0) {
    document.getElementById("contenedorReporte").classList.remove("oculto");
    sinReporte.classList.add("oculto");
  } else {
    document.getElementById("contenedorReporte").classList.add("oculto");
    sinReporte.classList.remove("oculto");

    if (cursos.length === 0) {
      sinReporte.textContent = t("Todavía no hay cursos registrados.");
    } else {
      sinReporte.textContent = t("No hay cursos que coincidan con los filtros.");
    }
  }
}

function restablecerReporte() {
  document.getElementById("formReporte").reset();
  dibujarReporte();
}

// Pide las escuelas, los cursos y el primer reporte al mismo tiempo y después dibuja la página.
async function iniciarReporte() {
  let sinReporte = document.getElementById("sinReporte");

  sinReporte.textContent = t("Cargando reporte...");
  sinReporte.classList.remove("oculto");
  document.getElementById("contenedorReporte").classList.add("oculto");

  let respuestas = await Promise.all([
    pedirApi("GET", "/escuelas").catch(function () { return []; }),
    pedirApi("GET", "/cursos").catch(function () { return []; })
  ]);

  escuelasApi = respuestas[0];
  cursosApi = respuestas[1];

  // El primer reporte, sin filtros, da las opciones de los filtros.
  await dibujarReporte();
  cargarFiltrosReporte();
}

iniciarReporte();

document.getElementById("formReporte").addEventListener("submit", function (evento) {
  evento.preventDefault();
});
document.getElementById("filtroEstadoReporte").addEventListener("change", dibujarReporte);
document.getElementById("filtroPeriodoReporte").addEventListener("change", dibujarReporte);
document.getElementById("filtroEscuelaReporte").addEventListener("change", dibujarReporte);
document.getElementById("btnRestablecerReporte").addEventListener("click", restablecerReporte);
