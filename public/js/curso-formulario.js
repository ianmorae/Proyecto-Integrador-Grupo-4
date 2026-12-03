let estadosCurso = ["Borrador", "En desarrollo", "Aprobado", "En producción", "Inactivo"];
let modalidadesCurso = ["Virtual", "En vivo", "Presencial", "Híbrida"];
let periodosCurso = ["I cuatrimestre", "II cuatrimestre", "III cuatrimestre"];

// Certificaciones que respondió la API.
let certificacionesCurso = [];

let camposBorrador = ["escuela", "codigo", "nombreOficial"];
let camposCurso = [
  "escuela", "codigo", "nombreOficial", "nombrePowerCampus", "periodo", "estado", "tematica",
  "creditos", "horasClase", "horasExtraclase", "modalidad", "nivel", "metodologia",
  "requisitosIndispensables", "programa", "moneda", "certificacion",
  "competencia", "capacidades", "descripcionCorta", "metaDescripcion", "descripcionLarga",
  "perfilIngreso", "perfilSalida", "palabrasClave", "metadata", "documentoWord", "documentoPdf"
];

function agregarOpciones(id, registros, propiedadValor, propiedadTexto) {
  let lista = document.getElementById(id);

  for (let i = 0; i < registros.length; i++) {
    let opcion = document.createElement("option");
    opcion.value = registros[i][propiedadValor];
    opcion.textContent = registros[i][propiedadTexto];
    lista.appendChild(opcion);
  }
}

function agregarOpcionesFijas(id, valores) {
  let lista = document.getElementById(id);

  for (let i = 0; i < valores.length; i++) {
    let opcion = document.createElement("option");
    opcion.value = valores[i];
    opcion.textContent = valores[i];
    lista.appendChild(opcion);
  }
}

// Llena las listas del formulario. Los catálogos que ya tienen API se piden con GET.
async function cargarListasCurso() {
  agregarOpcionesFijas("estado", estadosCurso);
  agregarOpcionesFijas("modalidad", modalidadesCurso);
  agregarOpcionesFijas("periodo", periodosCurso);
  agregarOpcionesFijas("moneda", monedas);

  try {
    agregarOpciones("areaSfia", await pedirApi("GET", "/areasSfia"), "codigo", "nombre");
    agregarOpciones("areaCfia", await pedirApi("GET", "/areasCfia"), "codigo", "nombre");
    agregarOpciones("nivel", await pedirApi("GET", "/nivelesComplejidad"), "codigo", "nombre");
    agregarOpciones("escuela", await pedirApi("GET", "/escuelas"), "codigo", "nombre");
    agregarOpciones("tematica", await pedirApi("GET", "/tematicas"), "codigo", "nombre");
    agregarOpciones("metodologia", await pedirApi("GET", "/metodologias"), "codigo", "nombre");
    agregarOpciones("casaCertificadora", await pedirApi("GET", "/casasCertificadoras"), "codigo", "nombre");
    certificacionesCurso = await pedirApi("GET", "/certificaciones");
    dibujarCertificacionesCurso();
  } catch (error) {
    mostrarMensaje("mensajeCurso", "No se pudieron cargar las listas del formulario.", "error");
  }
}


// Muestra las carreras de la escuela elegida. La carrera es opcional.
async function cargarCarrerasCurso() {
  let escuela = valorCampo("escuela");
  let lista = document.getElementById("carrera");
  let opcion = document.createElement("option");

  opcion.value = "";
  opcion.textContent = escuela === "" ? "Seleccione primero la escuela" : "Seleccione...";
  lista.innerHTML = "";
  lista.appendChild(opcion);

  if (escuela === "") {
    return;
  }

  try {
    let carreras = await pedirApi("GET", "/carreras?escuela=" + encodeURIComponent(escuela));
    agregarOpciones("carrera", carreras, "codigo", "nombre");
  } catch (error) {
    mostrarMensaje("mensajeCurso", "No se pudieron cargar las carreras.", "error");
  }
}

function fechaDeHoy() {
  let hoy = new Date();
  let dia = String(hoy.getDate()).padStart(2, "0");
  let mes = String(hoy.getMonth() + 1).padStart(2, "0");

  return dia + "/" + mes + "/" + hoy.getFullYear();
}

function actualizarContador(idCampo, idContador, limite) {
  let largo = document.getElementById(idCampo).value.length;
  let contador = document.getElementById(idContador);

  contador.textContent = largo + " / " + limite;

  if (largo > limite) {
    contador.classList.add("excedido");
  } else {
    contador.classList.remove("excedido");
  }
}

function actualizarContadores() {
  actualizarContador("nombrePowerCampus", "contadorPowerCampus", 40);
  actualizarContador("descripcionCorta", "contadorDescripcionCorta", 250);
  actualizarContador("metaDescripcion", "contadorMetaDescripcion", 155);
}

function calcularTotalHoras() {
  let clase = document.getElementById("horasClase").value;
  let extraclase = document.getElementById("horasExtraclase").value;
  let total = document.getElementById("totalHoras");

  if (esNumeroEntero(clase) && esEnteroNoNegativo(extraclase)) {
    total.value = Number(clase) + Number(extraclase);
  } else {
    total.value = "";
  }
}

function cambiarCodigoDc() {
  let campoCodigo = document.getElementById("codigo");

  if (document.getElementById("codigoDc").checked) {
    campoCodigo.value = "";
    campoCodigo.readOnly = true;
    quitarEstadoCampo(campoCodigo);
  } else {
    campoCodigo.readOnly = false;
  }
}

// Muestra «No tiene» y las certificaciones de la casa elegida (todas si no hay casa).
function dibujarCertificacionesCurso() {
  let lista = document.getElementById("certificacion");
  let casa = valorCampo("casaCertificadora");
  let elegida = lista.value;
  let deLaCasa = [];

  for (let i = 0; i < certificacionesCurso.length; i++) {
    if (casa === "" || String(certificacionesCurso[i].casa) === casa) {
      deLaCasa.push(certificacionesCurso[i]);
    }
  }

  lista.innerHTML = '<option value="">Seleccione...</option>';
  agregarOpcionesFijas("certificacion", ["No tiene"]);
  agregarOpciones("certificacion", deLaCasa, "codigo", "nombre");

  // Si la certificación elegida no es de la casa, se quita la selección.
  lista.value = elegida;
}

// Busca una certificación por su código.
function buscarCertificacionCurso(codigo) {
  for (let i = 0; i < certificacionesCurso.length; i++) {
    if (certificacionesCurso[i].codigo === codigo) {
      return certificacionesCurso[i];
    }
  }
  return null;
}

// Al elegir una certificación se completa su casa; con «No tiene» no hay casa.
function cambiarCertificacion() {
  let casa = document.getElementById("casaCertificadora");
  let certificacion = valorCampo("certificacion");

  if (certificacion === "No tiene") {
    casa.value = "";
    casa.disabled = true;
    dibujarCertificacionesCurso();
    return;
  }

  casa.disabled = false;

  let elegida = buscarCertificacionCurso(certificacion);
  if (elegida !== null) {
    casa.value = String(elegida.casa);
  }
}

// RF-46: lee el archivo elegido y devuelve su nombre y su contenido en base64.
function leerArchivo(id) {
  return new Promise(function (resolver, rechazar) {
    let archivos = document.getElementById(id).files;

    if (archivos.length === 0) {
      resolver("");
      return;
    }

    let lector = new FileReader();

    lector.onload = function () {
      resolver({ nombre: archivos[0].name, contenido: lector.result });
    };
    lector.onerror = function () {
      rechazar(new Error("No se pudo leer el archivo " + archivos[0].name + "."));
    };
    lector.readAsDataURL(archivos[0]);
  });
}

function valorCampo(id) {
  return document.getElementById(id).value.trim();
}

function numeroCampo(id) {
  let valor = valorCampo(id);

  if (valor === "") {
    return "";
  }
  return Number(valor);
}

async function crearCurso(estadoPorDefecto) {
  let estado = valorCampo("estado");

  if (estado === "") {
    estado = estadoPorDefecto;
  }

  return {
    escuela: valorCampo("escuela"),
    carrera: valorCampo("carrera"),
    codigo: valorCampo("codigo"),
    codigoDc: document.getElementById("codigoDc").checked,
    nombreOficial: valorCampo("nombreOficial"),
    nombrePowerCampus: valorCampo("nombrePowerCampus"),
    ecommerce: document.querySelector('input[name="ecommerce"]:checked').value,
    periodo: valorCampo("periodo"),
    estado: estado,
    areaSfia: valorCampo("areaSfia"),
    areaCfia: valorCampo("areaCfia"),
    tematica: valorCampo("tematica"),
    fechaModificacion: fechaDeHoy(),
    creditos: numeroCampo("creditos"),
    horasClase: numeroCampo("horasClase"),
    horasExtraclase: numeroCampo("horasExtraclase"),
    totalHoras: numeroCampo("totalHoras"),
    modalidad: valorCampo("modalidad"),
    nivel: valorCampo("nivel"),
    metodologia: valorCampo("metodologia"),
    requisitosIndispensables: valorCampo("requisitosIndispensables"),
    requisitosDeseables: valorCampo("requisitosDeseables"),
    programa: valorCampo("programa"),
    moneda: valorCampo("moneda"),
    certificacion: valorCampo("certificacion"),
    casaCertificadora: valorCampo("casaCertificadora"),
    competencia: valorCampo("competencia"),
    capacidades: valorCampo("capacidades"),
    descripcionCorta: valorCampo("descripcionCorta"),
    metaDescripcion: valorCampo("metaDescripcion"),
    descripcionLarga: valorCampo("descripcionLarga"),
    perfilIngreso: valorCampo("perfilIngreso"),
    perfilSalida: valorCampo("perfilSalida"),
    palabrasClave: valorCampo("palabrasClave"),
    metadata: valorCampo("metadata"),
    documentoWord: await leerArchivo("documentoWord"),
    documentoPdf: await leerArchivo("documentoPdf")
  };
}

function limpiarFormularioCurso() {
  document.getElementById("formCurso").reset();

  for (let i = 0; i < camposCurso.length; i++) {
    quitarEstadoCampo(document.getElementById(camposCurso[i]));
  }

  document.getElementById("estado").value = "Borrador";
  document.getElementById("fechaModificacion").value = fechaDeHoy();
  cargarCarrerasCurso();
  cambiarCodigoDc();
  dibujarCertificacionesCurso();
  cambiarCertificacion();
  calcularTotalHoras();
  actualizarContadores();
}

// Registra un curso mediante la API.
async function registrarCurso(campos, estadoPorDefecto, texto) {
  ocultarMensaje("mensajeCurso");

  // Los documentos elegidos se revisan siempre, también al guardar un borrador.
  let camposValidar = campos.slice();
  let documentos = ["documentoWord", "documentoPdf"];

  for (let i = 0; i < documentos.length; i++) {
    let elegido = document.getElementById(documentos[i]).files.length > 0;

    if (elegido && !camposValidar.includes(documentos[i])) {
      camposValidar.push(documentos[i]);
    }
  }

  // HU-15: si la descripción corta o la meta-descripción tienen texto, su límite se revisa
  // también al guardar un borrador.
  let descripciones = ["descripcionCorta", "metaDescripcion"];

  for (let i = 0; i < descripciones.length; i++) {
    let escrita = valorCampo(descripciones[i]) !== "";

    if (escrita && !camposValidar.includes(descripciones[i])) {
      camposValidar.push(descripciones[i]);
    }
  }

  if (!validarFormulario(camposValidar)) {
    return;
  }

  try {
    let curso = await crearCurso(estadoPorDefecto);

    // Envía el curso al backend.
    let resultado = await pedirApi("POST", "/cursos", curso);

    limpiarFormularioCurso();
    mostrarMensaje("mensajeCurso", resultado.mensaje || texto, "valido");

  } catch (error) {
    mostrarMensaje("mensajeCurso", error.message, "error");
  }

  document.getElementById("mensajeCurso").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}


async function enviarCurso(evento) {
  evento.preventDefault();
  await registrarCurso(camposCurso, "Borrador", "Curso registrado correctamente.");
}

async function guardarBorrador() {
  await registrarCurso(camposBorrador, "Borrador", "Borrador guardado correctamente.");
}

cargarListasCurso();
limpiarFormularioCurso();
agregarEventosBlur(camposCurso);

document.getElementById("formCurso").addEventListener("submit", enviarCurso);
document.getElementById("btnBorrador").addEventListener("click", guardarBorrador);
document.getElementById("escuela").addEventListener("change", cargarCarrerasCurso);
document.getElementById("codigoDc").addEventListener("change", cambiarCodigoDc);
document.getElementById("certificacion").addEventListener("change", cambiarCertificacion);
document.getElementById("casaCertificadora").addEventListener("change", dibujarCertificacionesCurso);
document.getElementById("horasClase").addEventListener("input", calcularTotalHoras);
document.getElementById("horasExtraclase").addEventListener("input", calcularTotalHoras);
document.getElementById("nombrePowerCampus").addEventListener("input", actualizarContadores);
document.getElementById("descripcionCorta").addEventListener("input", actualizarContadores);
document.getElementById("metaDescripcion").addEventListener("input", actualizarContadores);