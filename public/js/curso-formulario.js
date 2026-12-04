let estadosCurso = ["Borrador", "En desarrollo", "Aprobado", "En producción", "Inactivo"];
let modalidadesCurso = ["Virtual", "En vivo", "Presencial", "Híbrida"];
let periodosCurso = ["I cuatrimestre", "II cuatrimestre", "III cuatrimestre"];
// HU-16 y HU-18: identifica si se está creando o editando un curso.
let cursoEnEdicion = null;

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

// HU-13 y HU-18: comprueba si el código ya pertenece a otro curso.
// La API también realiza esta validación para evitar duplicados.
async function codigoRepetido(codigo) {
  if (codigo === "" || document.getElementById("codigoDc").checked) {
    return false;
  }

  const cursos = await pedirApi("GET", "/cursos");

  for (let i = 0; i < cursos.length; i++) {
    const mismoCodigo =
      String(cursos[i].codigo).toLowerCase() === codigo.toLowerCase();

    const otroCurso =
      !cursoEnEdicion || cursos[i]._id !== cursoEnEdicion._id;

    if (mismoCodigo && otroCurso) {
      return true;
    }
  }

  return false;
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

// HU-16 y HU-18: carga los datos de un curso para continuar editándolo.
async function cargarCursoParaEditar(id) {
  try {
    cursoEnEdicion = await pedirApi(
      "GET",
      "/cursos/" + encodeURIComponent(id)
    );

    const curso = cursoEnEdicion;

    // Carga primero las carreras correspondientes a la escuela.
    await cargarCarrerasCurso();

    // Completa los campos del formulario.
    for (let i = 0; i < camposCurso.length; i++) {
      const idCampo = camposCurso[i];

      if (idCampo === "documentoWord" ||
          idCampo === "documentoPdf") {
        continue;
      }

      const campo = document.getElementById(idCampo);

      if (campo && curso[idCampo] !== undefined &&
          curso[idCampo] !== null) {
        campo.value = curso[idCampo];
      }
    }

    document.getElementById("codigoDc").checked =
      curso.codigoDc === true;

    cambiarCodigoDc();

    // Recupera la opción de e-commerce.
    const ecommerce = document.querySelector(
      'input[name="ecommerce"][value="' + curso.ecommerce + '"]'
    );

    if (ecommerce) {
      ecommerce.checked = true;
    }

    // Recupera la certificación y la casa certificadora.
    document.getElementById("casaCertificadora").value =
      curso.casaCertificadora || "";

    dibujarCertificacionesCurso();

    document.getElementById("certificacion").value =
      curso.certificacion || "";

    cambiarCertificacion();

    calcularTotalHoras();
    actualizarContadores();

    document.getElementById("nombreCursoTitulo").textContent =
      "Editar curso";

    document.getElementById("fechaModificacion").value =
      curso.fechaModificacion || fechaDeHoy();

    // Los documentos existentes se conservan si no se selecciona uno nuevo.
    document.getElementById("documentoWord").required =
      !curso.documentoWord || !curso.documentoWord.contenido;

    document.getElementById("documentoPdf").required =
      !curso.documentoPdf || !curso.documentoPdf.contenido;

    // Desarrollo Curricular solo necesita guardar sus correcciones.
    const sesion = obtenerSesion();

    if (sesion && sesion.rol === "Desarrollo Curricular") {
      document.getElementById("btnBorrador").textContent =
       "Guardar cambios";
      document.querySelector('#formCurso button[type="submit"]').classList.add("oculto");
    }

  } catch (error) {
    mostrarMensaje("mensajeCurso", error.message, "error");
  }
}


// HU-16 y HU-18: registra, actualiza, guarda o envía un curso.
async function registrarCurso(campos, modo) {
  ocultarMensaje("mensajeCurso");

  let camposValidar = campos.slice();

  // Los documentos se validan al enviar y al guardar si se seleccionaron.
  const documentos = ["documentoWord", "documentoPdf"];

  for (let i = 0; i < documentos.length; i++) {
    const id = documentos[i];
    const campo = document.getElementById(id);
    const elegido = campo.files.length > 0;

    const existente = cursoEnEdicion &&
      cursoEnEdicion[id] &&
      cursoEnEdicion[id].contenido;

    if (modo === "enviar" && !existente && !elegido &&
        !camposValidar.includes(id)) {
      camposValidar.push(id);
    }

    if (elegido && !camposValidar.includes(id)) {
      camposValidar.push(id);
    }
  }

  // Los límites de las descripciones se revisan siempre que tengan texto.
  const descripciones = ["descripcionCorta", "metaDescripcion"];

  for (let i = 0; i < descripciones.length; i++) {
    const id = descripciones[i];

    if (valorCampo(id) !== "" && !camposValidar.includes(id)) {
      camposValidar.push(id);
    }
  }

  // Al editar, no se exige volver a seleccionar documentos ya guardados.
  if (cursoEnEdicion) {
    for (const id of documentos) {
      const campo = document.getElementById(id);

      if (cursoEnEdicion[id] &&
          cursoEnEdicion[id].contenido &&
          campo.files.length === 0) {
        camposValidar = camposValidar.filter(function (elemento) {
          return elemento !== id;
        });
      }
    }
  }

  if (!validarFormulario(camposValidar)) {
    return;
  }

  try {
    const codigo = valorCampo("codigo");

    // Comprueba el código antes de enviar los datos.
    if (await codigoRepetido(codigo)) {
      const campoCodigo = document.getElementById("codigo");

      mostrarError(campoCodigo, "El código ya existe en otro curso.");
      campoCodigo.focus();
      return;
    }

    let curso = await crearCurso("Borrador");

    // No se envían documentos vacíos al editar.
    if (!curso.documentoWord) {
      delete curso.documentoWord;
    }

    if (!curso.documentoPdf) {
      delete curso.documentoPdf;
    }

    let resultado;

    // Si existe un curso seleccionado, se actualiza mediante PUT.
    if (cursoEnEdicion) {
      resultado = await pedirApi(
        "PUT",
        "/cursos/" + encodeURIComponent(cursoEnEdicion._id),
        curso
      );
    } else {
      // Si es nuevo, se registra mediante POST.
      resultado = await pedirApi("POST", "/cursos", curso);
      cursoEnEdicion = resultado.curso;
    }

    // HU-16: solamente después de guardar se envía a revisión.
    if (modo === "enviar") {
      await pedirApi(
        "PATCH",
        "/cursos/" + encodeURIComponent(cursoEnEdicion._id) +
          "/enviar-revision",
        {}
      );

      mostrarMensaje(
        "mensajeCurso",
        "El curso fue enviado a revisión correctamente.",
        "valido"
      );

      return;
    }

    mostrarMensaje(
      "mensajeCurso",
      "Borrador guardado correctamente.",
      "valido"
    );

  } catch (error) {
    mostrarMensaje("mensajeCurso", error.message, "error");
  }

  document.getElementById("mensajeCurso").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

// HU-16: envía el curso a revisión.
async function enviarCurso(evento) {
  evento.preventDefault();
  await registrarCurso(camposCurso, "enviar");
}

// HU-16: guarda el curso como borrador.
async function guardarBorrador() {
  await registrarCurso(camposBorrador, "borrador");
}

// HU-16 y HU-18: inicializa el formulario.
async function iniciarFormularioCurso() {
  await cargarListasCurso();

  limpiarFormularioCurso();

  // Si existe un ID en la URL, se abre el curso para editarlo.
  const parametros = new URLSearchParams(window.location.search);
  const id = parametros.get("id");

  if (id) {
    await cargarCursoParaEditar(id);
  }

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
}

iniciarFormularioCurso();