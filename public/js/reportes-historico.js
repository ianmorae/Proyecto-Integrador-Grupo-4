// reportes-historico.js: reporte histórico de cursos (RF-69).
// Cuenta los cursos registrados por año, por mes y por carrera, y compara un año con otro.
// La escuela sale del filtro de arriba (reportes.js); el Director solo recibe sus carreras.

let MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio",
  "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

// Último reporte histórico que respondió la API.
let historicoApi = null;

// "1 curso" o "N cursos".
function textoCursos(cantidad) {
  return cantidad + (cantidad === 1 ? t(" curso") : t(" cursos"));
}

// Arma la dirección del reporte con los filtros elegidos.
function rutaHistorico() {
  let filtros = new URLSearchParams();
  let anio = document.getElementById("anioHistorico").value;
  let comparar = document.getElementById("compararHistorico").value;
  let carrera = document.getElementById("carreraHistorico").value;
  let escuela = document.getElementById("filtroEscuelaReporte").value;

  if (anio !== "") filtros.append("anio", anio);
  if (comparar !== "") filtros.append("comparar", comparar);
  if (carrera !== "") filtros.append("carrera", carrera);
  if (escuela !== "") filtros.append("escuela", escuela);

  return "/reportes/historico?" + filtros.toString();
}

// Llena los años con los que tienen cursos, más los dos que se están comparando.
function cargarAniosHistorico() {
  let anios = historicoApi.porAnio.map(function (fila) { return fila.anio; });

  if (!anios.includes(historicoApi.anio)) anios.push(historicoApi.anio);
  if (!anios.includes(historicoApi.comparar)) anios.push(historicoApi.comparar);
  anios.sort().reverse();

  let listas = [["anioHistorico", historicoApi.anio], ["compararHistorico", historicoApi.comparar]];

  for (let i = 0; i < listas.length; i++) {
    let lista = document.getElementById(listas[i][0]);

    lista.innerHTML = "";
    for (let j = 0; j < anios.length; j++) {
      agregarOpcionReporte(listas[i][0], anios[j], anios[j]);
    }
    lista.value = listas[i][1];
  }
}

// Llena las carreras que la persona puede consultar.
function cargarCarrerasHistorico() {
  let lista = document.getElementById("carreraHistorico");

  lista.innerHTML = '<option value="">' + t("Todas") + "</option>";
  for (let i = 0; i < historicoApi.porCarrera.length; i++) {
    agregarOpcionReporte("carreraHistorico", historicoApi.porCarrera[i].codigo, historicoApi.porCarrera[i].nombre);
  }
}

// Celda con la diferencia entre los dos años: verde si subió, roja si bajó.
function crearCeldaDiferencia(actual, anterior) {
  let diferencia = actual - anterior;
  let celda = crearCeldaReporte(diferencia > 0 ? "+" + diferencia : String(diferencia));

  celda.className = "text-end";
  if (diferencia > 0) celda.classList.add("text-success");
  if (diferencia < 0) celda.classList.add("text-danger");
  return celda;
}

// Tabla de comparación: nombre, cantidad del año elegido, del año a comparar y la diferencia.
function dibujarComparacion(idTabla, filas, nombreDeFila) {
  let cuerpo = document.getElementById(idTabla);

  cuerpo.innerHTML = "";
  for (let i = 0; i < filas.length; i++) {
    let fila = document.createElement("tr");
    let actual = crearCeldaReporte(String(filas[i].cantidad));
    let anterior = crearCeldaReporte(String(filas[i].comparacion));

    actual.className = "text-end";
    anterior.className = "text-end";
    fila.appendChild(crearCeldaReporte(nombreDeFila(filas[i])));
    fila.appendChild(actual);
    fila.appendChild(anterior);
    fila.appendChild(crearCeldaDiferencia(filas[i].cantidad, filas[i].comparacion));
    cuerpo.appendChild(fila);
  }
}

// Tabla por año, con una barra de Bootstrap del tamaño de cada año frente al mayor.
function dibujarPorAnio() {
  let cuerpo = document.getElementById("tablaAnioHistorico");
  let filas = historicoApi.porAnio;
  let mayor = Math.max(1, ...filas.map(function (fila) { return fila.cantidad; }));

  cuerpo.innerHTML = "";
  for (let i = 0; i < filas.length; i++) {
    let fila = document.createElement("tr");
    let celdaBarra = document.createElement("td");
    let barra = document.createElement("div");
    let relleno = document.createElement("div");
    let cantidad = crearCeldaReporte(String(filas[i].cantidad));
    let porcentaje = Math.round(filas[i].cantidad * 100 / mayor);

    barra.className = "progress";
    barra.setAttribute("role", "progressbar");
    barra.setAttribute("aria-label", filas[i].anio);
    barra.setAttribute("aria-valuenow", String(filas[i].cantidad));
    barra.setAttribute("aria-valuemin", "0");
    barra.setAttribute("aria-valuemax", String(mayor));
    relleno.className = "progress-bar";
    relleno.style.width = porcentaje + "%";
    barra.appendChild(relleno);
    celdaBarra.appendChild(barra);
    cantidad.className = "text-end";

    fila.appendChild(crearCeldaReporte(filas[i].anio));
    fila.appendChild(celdaBarra);
    fila.appendChild(cantidad);
    cuerpo.appendChild(fila);
  }
}

// Pide el reporte con los filtros elegidos y lo dibuja.
async function dibujarHistorico() {
  try {
    historicoApi = await pedirApi("GET", rutaHistorico());
  } catch (error) {
    mostrarMensaje("mensajeHistorico", error.message, "error");
    return;
  }

  ocultarMensaje("mensajeHistorico");

  // Los títulos de las columnas son los años que se comparan.
  let titulosAnio = document.querySelectorAll(".anio-elegido");
  let titulosComparar = document.querySelectorAll(".anio-comparar");
  for (let i = 0; i < titulosAnio.length; i++) titulosAnio[i].textContent = historicoApi.anio;
  for (let i = 0; i < titulosComparar.length; i++) titulosComparar[i].textContent = historicoApi.comparar;

  document.getElementById("totalesHistorico").textContent =
    historicoApi.anio + ": " + textoCursos(historicoApi.total) + " · " +
    historicoApi.comparar + ": " + textoCursos(historicoApi.totalComparacion);

  dibujarComparacion("tablaMesHistorico", historicoApi.porMes, function (fila) {
    return t(MESES[fila.mes - 1]);
  });
  dibujarComparacion("tablaCarreraHistorico", historicoApi.porCarrera, function (fila) {
    return fila.nombre;
  });
  dibujarPorAnio();
}

// Primera carga: sin filtros, la API usa el año actual y el anterior.
async function iniciarHistorico() {
  await dibujarHistorico();

  if (historicoApi !== null) {
    cargarAniosHistorico();
    cargarCarrerasHistorico();
  }
}

// Al cambiar de escuela cambian las carreras que se pueden elegir.
async function cambiarEscuelaHistorico() {
  document.getElementById("carreraHistorico").value = "";
  await dibujarHistorico();

  if (historicoApi !== null) {
    cargarCarrerasHistorico();
  }
}

iniciarHistorico();

document.getElementById("formHistorico").addEventListener("submit", function (evento) {
  evento.preventDefault();
});
document.getElementById("anioHistorico").addEventListener("change", dibujarHistorico);
document.getElementById("compararHistorico").addEventListener("change", dibujarHistorico);
document.getElementById("carreraHistorico").addEventListener("change", dibujarHistorico);
document.getElementById("filtroEscuelaReporte").addEventListener("change", cambiarEscuelaHistorico);
document.getElementById("btnRestablecerReporte").addEventListener("click", cambiarEscuelaHistorico);
