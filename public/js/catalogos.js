// Catálogos (catalogos.html).

let camposCasa = ["codigoCasa", "nombreCasa"];
let codigoEditando = "";
let idCasaEditando = "";
let casasApi = [];

// Acción que se ejecuta al confirmar la ventana de eliminar.
let accionEliminar = null;

// Abre la ventana de confirmación y guarda lo que se hará al confirmar.
function confirmarEliminar(texto, accion) {
  document.getElementById("textoModalEliminar").textContent = texto;
  accionEliminar = accion;
  bootstrap.Modal.getOrCreateInstance(document.getElementById("modalEliminar")).show();
}

// Cierra la ventana y ejecuta la eliminación.
document.getElementById("btnConfirmarEliminar").addEventListener("click", function () {
  bootstrap.Modal.getOrCreateInstance(document.getElementById("modalEliminar")).hide();

  if (accionEliminar !== null) {
    accionEliminar();
    accionEliminar = null;
  }
});


function buscarCasaPorCodigo(codigo, casas) {
  for (let i = 0; i < casas.length; i++) {
    if (String(casas[i].codigo).toLowerCase() === String(codigo).toLowerCase()) {
      return casas[i];
    }
  }
  return null;
}

function limpiarFormularioCasa() {
  let formulario = document.getElementById("formCasa");
  let codigo = document.getElementById("codigoCasa");
  let nombre = document.getElementById("nombreCasa");

  formulario.reset();
  codigoEditando = "";
  idCasaEditando = "";
  codigo.readOnly = false;
  quitarEstadoCampo(codigo);
  quitarEstadoCampo(nombre);
  document.getElementById("tituloFormCasa").textContent = t("Nueva casa certificadora");
  document.getElementById("btnCancelarCasa").classList.add("oculto");
}

async function cargarCasas() {
  try {
    casasApi = await pedirApi("GET", "/casasCertificadoras");
  } catch (error) {
    casasApi = [];
    mostrarMensaje("mensajeCasa", t("No se pudieron cargar las casas certificadoras."), "error");
  }
  dibujarTablaCasas();

  // Las certificaciones muestran el nombre de su casa.
  llenarCasasCertificacion();
  dibujarTablaCertificaciones();
}

async function editarCasa(id) {
  let casa;

  try {
    casa = await pedirApi("GET", "/casasCertificadoras/" + id);
  } catch (error) {
    mostrarMensaje("mensajeCasa", error.message, "error");
    return;
  }

  let campoCodigo = document.getElementById("codigoCasa");
  let campoNombre = document.getElementById("nombreCasa");

  ocultarMensaje("mensajeCasa");
  quitarEstadoCampo(campoCodigo);
  quitarEstadoCampo(campoNombre);
  codigoEditando = String(casa.codigo);
  idCasaEditando = casa._id;
  campoCodigo.value = casa.codigo;
  campoCodigo.readOnly = true;
  campoNombre.value = casa.nombre;
  document.getElementById("tituloFormCasa").textContent = t("Editar casa certificadora");
  document.getElementById("btnCancelarCasa").classList.remove("oculto");
  campoNombre.focus();
}

// Elimina la casa en la API y actualiza la tabla.
async function eliminarCasa(id) {
  try {
    let resultado = await pedirApi("DELETE", "/casasCertificadoras/" + id);
    limpiarFormularioCasa();
    mostrarMensaje("mensajeCasa", resultado.mensaje, "valido");
    cargarCasas();
  } catch (error) {
    mostrarMensaje("mensajeCasa", error.message, "error");
  }
}

function coincideCasa(casa, texto) {
  let codigo = String(casa.codigo).toLowerCase();
  let nombre = casa.nombre.toLowerCase();

  return codigo.includes(texto) || nombre.includes(texto);
}

function dibujarTablaCasas() {
  let casas = casasApi;
  let cuerpo = document.getElementById("tablaCasas");
  let texto = document.getElementById("buscarCasa").value.trim().toLowerCase();
  let encontradas = 0;

  cuerpo.innerHTML = "";

  for (let i = 0; i < casas.length; i++) {
    if (!coincideCasa(casas[i], texto)) {
      continue;
    }
    encontradas++;

    let fila = document.createElement("tr");
    let celdaCodigo = document.createElement("td");
    let celdaNombre = document.createElement("td");
    let celdaAcciones = document.createElement("td");
    let botonEditar = document.createElement("button");
    let botonEliminar = document.createElement("button");

    celdaCodigo.textContent = casas[i].codigo;
    celdaNombre.textContent = casas[i].nombre;

    botonEditar.type = "button";
    botonEditar.className = "btn-enlace";
    botonEditar.textContent = t("Editar");
    botonEditar.addEventListener("click", function () {
      editarCasa(casas[i]._id);
    });

    // Crea el botón para eliminar, que pide confirmación.
    botonEliminar.type = "button";
    botonEliminar.className = "btn-enlace ms-3";
    botonEliminar.textContent = t("Eliminar");
    botonEliminar.addEventListener("click", function () {
      confirmarEliminar(t("¿Desea eliminar la casa certificadora ") + casas[i].nombre + "?", function () {
        eliminarCasa(casas[i]._id);
      });
    });

    celdaAcciones.appendChild(botonEditar);
    celdaAcciones.appendChild(botonEliminar);
    fila.appendChild(celdaCodigo);
    fila.appendChild(celdaNombre);
    fila.appendChild(celdaAcciones);
    cuerpo.appendChild(fila);
  }

  if (casas.length > 0) {
    document.getElementById("sinCasas").classList.add("oculto");
  } else {
    document.getElementById("sinCasas").classList.remove("oculto");
  }

  if (casas.length > 0 && encontradas === 0) {
    document.getElementById("sinResultadosCasas").classList.remove("oculto");
  } else {
    document.getElementById("sinResultadosCasas").classList.add("oculto");
  }
}

async function guardarCasa(evento) {
  evento.preventDefault();
  ocultarMensaje("mensajeCasa");

  if (!validarFormulario(camposCasa)) {
    return;
  }

  let campoCodigo = document.getElementById("codigoCasa");
  let codigo = String(Number(campoCodigo.value.trim()));
  let nombre = document.getElementById("nombreCasa").value.trim();
  let casas = casasApi;

  if (idCasaEditando !== "") {
    try {
      let resultado = await pedirApi("PUT", "/casasCertificadoras/" + idCasaEditando, { codigo: Number(codigo), nombre: nombre });
      limpiarFormularioCasa();
      mostrarMensaje("mensajeCasa", resultado.mensaje, "valido");
      cargarCasas();
    } catch (error) {
      mostrarMensaje("mensajeCasa", error.message, "error");
    }
    return;
  }

  if (buscarCasaPorCodigo(codigo, casas) !== null) {
    mostrarError(campoCodigo, t("Ya existe una casa certificadora con ese código."));
    campoCodigo.focus();
    return;
  }

  try {
    let resultado = await pedirApi("POST", "/casasCertificadoras", { codigo: Number(codigo), nombre: nombre });
    limpiarFormularioCasa();
    mostrarMensaje("mensajeCasa", resultado.mensaje, "valido");
    cargarCasas();
  } catch (error) {
    mostrarMensaje("mensajeCasa", error.message, "error");
  }
}

function dibujarMonedas() {
  let cuerpo = document.getElementById("tablaMonedas");

  cuerpo.innerHTML = "";

  for (let i = 0; i < monedas.length; i++) {
    let fila = document.createElement("tr");
    let celda = document.createElement("td");

    celda.textContent = monedas[i];
    fila.appendChild(celda);
    cuerpo.appendChild(fila);
  }
}

function mostrarPestana(boton) {
  let botones = document.querySelectorAll(".pestanas button");
  let paneles = document.querySelectorAll(".panel-catalogo");

  for (let i = 0; i < botones.length; i++) {
    if (botones[i] === boton) {
      botones[i].classList.add("pestana-activa", "active");
    } else {
      botones[i].classList.remove("pestana-activa", "active");
    }
  }

  for (let i = 0; i < paneles.length; i++) {
    if (paneles[i].id === boton.getAttribute("data-panel")) {
      paneles[i].classList.remove("oculto");
    } else {
      paneles[i].classList.add("oculto");
    }
  }
}

function iniciarCatalogos() {
  let botones = document.querySelectorAll(".pestanas button");

  for (let i = 0; i < botones.length; i++) {
    botones[i].addEventListener("click", function () {
      mostrarPestana(botones[i]);
    });
  }

  agregarEventosBlur(camposCasa);

  document.getElementById("formCasa").addEventListener("submit", guardarCasa);
  document.getElementById("btnCancelarCasa").addEventListener("click", limpiarFormularioCasa);
  document.getElementById("buscarCasa").addEventListener("input", dibujarTablaCasas);

  cargarCasas();
  dibujarMonedas();
}

iniciarCatalogos();


 // ===== RF-26: Área SFIA =====
let camposSfia = ["nombreSfia"];

// Áreas SFIA que respondió la API.
let areasSfiaApi = [];

// Id del área que se está editando; vacío si es nueva.
let idSfiaEditando = "";

// Pide las áreas SFIA a la API y actualiza la tabla.
async function cargarAreasSfia() {
  try {
    areasSfiaApi = await pedirApi("GET", "/areasSfia");
  } catch (error) {
    areasSfiaApi = [];
    mostrarMensaje("mensajeSfia", t("No se pudieron cargar las áreas SFIA."), "error");
  }

  mostrarCodigoSfia();
  dibujarTablaSfia();
}

// Busca un área por nombre para no repetirla.
function buscarAreaSfia(nombre, areas) {
  for (let i = 0; i < areas.length; i++) {
    if (areas[i].nombre.toLowerCase() === nombre.toLowerCase()) {
      return areas[i];
    }
  }

  return null;
}

// El código es el número más alto registrado más uno.
function siguienteCodigoSfia(areas) {
  let mayor = 0;

  for (let i = 0; i < areas.length; i++) {
    let numero = Number(areas[i].codigo);

    if (numero > mayor) {
      mayor = numero;
    }
  }

  return mayor + 1;
}

// Muestra el siguiente código disponible.
function mostrarCodigoSfia() {
  document.getElementById("codigoSfia").value =
    siguienteCodigoSfia(areasSfiaApi);
}

// Limpia el formulario y restablece el código.
function limpiarFormularioSfia() {
  document.getElementById("formSfia").reset();

  for (let i = 0; i < camposSfia.length; i++) {
    quitarEstadoCampo(document.getElementById(camposSfia[i]));
  }

  // Sale del modo edición.
  idSfiaEditando = "";
  document.getElementById("tituloFormSfia").textContent = t("Nueva área SFIA");
  document.getElementById("btnCancelarSfia").classList.add("oculto");
  mostrarCodigoSfia();
}

// Elimina el área en la API y actualiza la tabla.
async function eliminarAreaSfia(id) {
  try {
    let resultado = await pedirApi("DELETE", "/areasSfia/" + id);
    limpiarFormularioSfia();
    mostrarMensaje("mensajeSfia", resultado.mensaje, "valido");
    cargarAreasSfia();
  } catch (error) {
    mostrarMensaje("mensajeSfia", error.message, "error");
  }
}

// Pide el área a la API y la carga en el formulario para editarla.
async function editarAreaSfia(id) {
  let area;

  try {
    area = await pedirApi("GET", "/areasSfia/" + id);
  } catch (error) {
    mostrarMensaje("mensajeSfia", error.message, "error");
    return;
  }

  ocultarMensaje("mensajeSfia");
  quitarEstadoCampo(document.getElementById("nombreSfia"));
  idSfiaEditando = area._id;
  document.getElementById("codigoSfia").value = area.codigo;
  document.getElementById("nombreSfia").value = area.nombre;
  document.getElementById("descripcionSfia").value = area.descripcion || "";
  document.getElementById("tituloFormSfia").textContent = t("Editar área SFIA");
  document.getElementById("btnCancelarSfia").classList.remove("oculto");
  document.getElementById("nombreSfia").focus();
}

// Revisa si el código o el nombre contienen el texto buscado.
function coincideSfia(area, texto) {
  let codigo = String(area.codigo).toLowerCase();
  let nombre = area.nombre.toLowerCase();

  return codigo.includes(texto) || nombre.includes(texto);
}

// Muestra las áreas SFIA que coinciden con la búsqueda.
function dibujarTablaSfia() {
  let areas = areasSfiaApi;
  let texto = document.getElementById("buscarSfia").value.trim().toLowerCase();
  let tabla = document.getElementById("tablaSfia");
  let encontradas = 0;

  tabla.innerHTML = "";

  for (let i = 0; i < areas.length; i++) {
    if (!coincideSfia(areas[i], texto)) {
      continue;
    }

    encontradas++;

    let fila = document.createElement("tr");
    let celdaCodigo = document.createElement("td");
    let celdaNombre = document.createElement("td");
    let celdaDescripcion = document.createElement("td");
    let celdaAcciones = document.createElement("td");
    let botonEditar = document.createElement("button");

    celdaCodigo.textContent = areas[i].codigo;
    celdaNombre.textContent = areas[i].nombre;
    celdaDescripcion.textContent = areas[i].descripcion || "";

    // Crea el botón para editar.
    botonEditar.type = "button";
    botonEditar.className = "btn-enlace";
    botonEditar.textContent = t("Editar");
    botonEditar.addEventListener("click", function () {
      editarAreaSfia(areas[i]._id);
    });
    celdaAcciones.appendChild(botonEditar);

    // Crea el botón para eliminar, que pide confirmación.
    let botonEliminar = document.createElement("button");
    botonEliminar.type = "button";
    botonEliminar.className = "btn-enlace ms-3";
    botonEliminar.textContent = t("Eliminar");
    botonEliminar.addEventListener("click", function () {
      confirmarEliminar(t("¿Desea eliminar el área SFIA ") + areas[i].nombre + "?", function () {
        eliminarAreaSfia(areas[i]._id);
      });
    });
    celdaAcciones.appendChild(botonEliminar);

    fila.appendChild(celdaCodigo);
    fila.appendChild(celdaNombre);
    fila.appendChild(celdaDescripcion);
    fila.appendChild(celdaAcciones);

    tabla.appendChild(fila);
  }

  // Muestra u oculta el mensaje según existan áreas registradas.
  if (areas.length > 0) {
    document.getElementById("sinSfia").classList.add("oculto");
  } else {
    document.getElementById("sinSfia").classList.remove("oculto");
  }

  // Si hay áreas pero ninguna coincide con la búsqueda, se avisa.
  if (areas.length > 0 && encontradas === 0) {
    document.getElementById("sinResultadosSfia").classList.remove("oculto");
  } else {
    document.getElementById("sinResultadosSfia").classList.add("oculto");
  }
}

// Guarda una nueva área SFIA en la API.
async function guardarAreaSfia(evento) {
  evento.preventDefault();

  ocultarMensaje("mensajeSfia");

  if (!validarFormulario(camposSfia)) {
    return;
  }

  let campoNombre = document.getElementById("nombreSfia");
  let areas = areasSfiaApi;

  // Comprueba que el nombre no esté repetido.
  let repetida = buscarAreaSfia(campoNombre.value.trim(), areas);

  if (repetida !== null && repetida._id !== idSfiaEditando) {
    mostrarError(campoNombre, t("Ya existe un área SFIA con ese nombre."));
    campoNombre.focus();
    return;
  }

  // Crea el objeto con los datos ingresados.
  let area = {
    nombre: campoNombre.value.trim(),
    descripcion: document.getElementById("descripcionSfia").value.trim()
  };

  // Envía el área a la API.
  try {
    let resultado;

    // Modifica el área (PUT) o agrega una nueva (POST).
    if (idSfiaEditando !== "") {
      resultado = await pedirApi("PUT", "/areasSfia/" + idSfiaEditando, area);
    } else {
      resultado = await pedirApi("POST", "/areasSfia", area);
    }

    limpiarFormularioSfia();
    mostrarMensaje("mensajeSfia", resultado.mensaje, "valido");

    // Actualiza la tabla con los registros de la API.
    await cargarAreasSfia();

  } catch (error) {
    mostrarMensaje("mensajeSfia", error.message, "error");
  }
}

// Agrega la validación cuando se sale del campo.
agregarEventosBlur(camposSfia);

// Ejecuta el registro al enviar el formulario.
document.getElementById("formSfia").addEventListener("submit", guardarAreaSfia);

// Permite cancelar la edición.
document.getElementById("btnCancelarSfia").addEventListener("click", limpiarFormularioSfia);

// Actualiza la tabla al escribir en el buscador.
document.getElementById("buscarSfia").addEventListener("input", dibujarTablaSfia);

// Carga las áreas SFIA desde la API al iniciar.
cargarAreasSfia();


// ===== Área CFIA (catálogo separado de Área SFIA) =====
let camposCfia = ["nombreCfia"];

// Áreas CFIA que respondió la API.
let areasCfiaApi = [];

// Id del área que se está editando; vacío si es nueva.
let idCfiaEditando = "";

// Pide las áreas CFIA a la API y actualiza la tabla.
async function cargarAreasCfia() {
  try {
    areasCfiaApi = await pedirApi("GET", "/areasCfia");
  } catch (error) {
    areasCfiaApi = [];
    mostrarMensaje("mensajeCfia", t("No se pudieron cargar las áreas CFIA."), "error");
  }

  mostrarCodigoCfia();
  dibujarTablaCfia();
}

// Busca un área por nombre para no repetirla.
function buscarAreaCfia(nombre, areas) {
  for (let i = 0; i < areas.length; i++) {
    if (areas[i].nombre.toLowerCase() === nombre.toLowerCase()) {
      return areas[i];
    }
  }

  return null;
}

// El código es el número más alto registrado más uno.
function siguienteCodigoCfia(areas) {
  let mayor = 0;

  for (let i = 0; i < areas.length; i++) {
    let numero = Number(areas[i].codigo);

    if (numero > mayor) {
      mayor = numero;
    }
  }

  return mayor + 1;
}

// Muestra el siguiente código disponible.
function mostrarCodigoCfia() {
  document.getElementById("codigoCfia").value =
    siguienteCodigoCfia(areasCfiaApi);
}

// Limpia el formulario y restablece el código.
function limpiarFormularioCfia() {
  document.getElementById("formCfia").reset();

  for (let i = 0; i < camposCfia.length; i++) {
    quitarEstadoCampo(document.getElementById(camposCfia[i]));
  }

  // Sale del modo edición.
  idCfiaEditando = "";
  document.getElementById("tituloFormCfia").textContent = t("Nueva área CFIA");
  document.getElementById("btnCancelarCfia").classList.add("oculto");
  mostrarCodigoCfia();
}

// Elimina el área en la API y actualiza la tabla.
async function eliminarAreaCfia(id) {
  try {
    let resultado = await pedirApi("DELETE", "/areasCfia/" + id);
    limpiarFormularioCfia();
    mostrarMensaje("mensajeCfia", resultado.mensaje, "valido");
    cargarAreasCfia();
  } catch (error) {
    mostrarMensaje("mensajeCfia", error.message, "error");
  }
}

// Pide el área a la API y la carga en el formulario para editarla.
async function editarAreaCfia(id) {
  let area;

  try {
    area = await pedirApi("GET", "/areasCfia/" + id);
  } catch (error) {
    mostrarMensaje("mensajeCfia", error.message, "error");
    return;
  }

  ocultarMensaje("mensajeCfia");
  quitarEstadoCampo(document.getElementById("nombreCfia"));
  idCfiaEditando = area._id;
  document.getElementById("codigoCfia").value = area.codigo;
  document.getElementById("nombreCfia").value = area.nombre;
  document.getElementById("descripcionCfia").value = area.descripcion || "";
  document.getElementById("tituloFormCfia").textContent = t("Editar área CFIA");
  document.getElementById("btnCancelarCfia").classList.remove("oculto");
  document.getElementById("nombreCfia").focus();
}

// Revisa si el código o el nombre contienen el texto buscado.
function coincideCfia(area, texto) {
  let codigo = String(area.codigo).toLowerCase();
  let nombre = area.nombre.toLowerCase();

  return codigo.includes(texto) || nombre.includes(texto);
}

// Muestra las áreas CFIA que coinciden con la búsqueda.
function dibujarTablaCfia() {
  let areas = areasCfiaApi;
  let texto = document.getElementById("buscarCfia").value.trim().toLowerCase();
  let tabla = document.getElementById("tablaCfia");
  let encontradas = 0;

  tabla.innerHTML = "";

  for (let i = 0; i < areas.length; i++) {
    if (!coincideCfia(areas[i], texto)) {
      continue;
    }

    encontradas++;

    let fila = document.createElement("tr");
    let celdaCodigo = document.createElement("td");
    let celdaNombre = document.createElement("td");
    let celdaDescripcion = document.createElement("td");
    let celdaAcciones = document.createElement("td");
    let botonEditar = document.createElement("button");

    celdaCodigo.textContent = areas[i].codigo;
    celdaNombre.textContent = areas[i].nombre;
    celdaDescripcion.textContent = areas[i].descripcion || "";

    // Crea el botón para editar.
    botonEditar.type = "button";
    botonEditar.className = "btn-enlace";
    botonEditar.textContent = t("Editar");
    botonEditar.addEventListener("click", function () {
      editarAreaCfia(areas[i]._id);
    });
    celdaAcciones.appendChild(botonEditar);

    // Crea el botón para eliminar, que pide confirmación.
    let botonEliminar = document.createElement("button");
    botonEliminar.type = "button";
    botonEliminar.className = "btn-enlace ms-3";
    botonEliminar.textContent = t("Eliminar");
    botonEliminar.addEventListener("click", function () {
      confirmarEliminar(t("¿Desea eliminar el área CFIA ") + areas[i].nombre + "?", function () {
        eliminarAreaCfia(areas[i]._id);
      });
    });
    celdaAcciones.appendChild(botonEliminar);

    fila.appendChild(celdaCodigo);
    fila.appendChild(celdaNombre);
    fila.appendChild(celdaDescripcion);
    fila.appendChild(celdaAcciones);

    tabla.appendChild(fila);
  }

  // Muestra u oculta el mensaje según existan áreas registradas.
  if (areas.length > 0) {
    document.getElementById("sinCfia").classList.add("oculto");
  } else {
    document.getElementById("sinCfia").classList.remove("oculto");
  }

  // Si hay áreas pero ninguna coincide con la búsqueda, se avisa.
  if (areas.length > 0 && encontradas === 0) {
    document.getElementById("sinResultadosCfia").classList.remove("oculto");
  } else {
    document.getElementById("sinResultadosCfia").classList.add("oculto");
  }
}

// Guarda una nueva área CFIA en la API.
async function guardarAreaCfia(evento) {
  evento.preventDefault();

  ocultarMensaje("mensajeCfia");

  if (!validarFormulario(camposCfia)) {
    return;
  }

  let campoNombre = document.getElementById("nombreCfia");
  let areas = areasCfiaApi;

  // Comprueba que el nombre no esté repetido.
  let repetida = buscarAreaCfia(campoNombre.value.trim(), areas);

  if (repetida !== null && repetida._id !== idCfiaEditando) {
    mostrarError(campoNombre, t("Ya existe un área CFIA con ese nombre."));
    campoNombre.focus();
    return;
  }

  // Crea el objeto con los datos ingresados.
  let area = {
    nombre: campoNombre.value.trim(),
    descripcion: document.getElementById("descripcionCfia").value.trim()
  };

  // Envía el área a la API.
  try {
    let resultado;

    // Modifica el área (PUT) o agrega una nueva (POST).
    if (idCfiaEditando !== "") {
      resultado = await pedirApi("PUT", "/areasCfia/" + idCfiaEditando, area);
    } else {
      resultado = await pedirApi("POST", "/areasCfia", area);
    }

    limpiarFormularioCfia();
    mostrarMensaje("mensajeCfia", resultado.mensaje, "valido");

    // Actualiza la tabla con los registros de la API.
    await cargarAreasCfia();

  } catch (error) {
    mostrarMensaje("mensajeCfia", error.message, "error");
  }
}

// Agrega la validación cuando se sale del campo.
agregarEventosBlur(camposCfia);

// Ejecuta el registro al enviar el formulario.
document.getElementById("formCfia").addEventListener("submit", guardarAreaCfia);

// Permite cancelar la edición.
document.getElementById("btnCancelarCfia").addEventListener("click", limpiarFormularioCfia);

// Actualiza la tabla al escribir en el buscador.
document.getElementById("buscarCfia").addEventListener("input", dibujarTablaCfia);

// Carga las áreas CFIA desde la API al iniciar.
cargarAreasCfia();


let camposCertificacion = ["codigoCertificacion", "nombreCertificacion", "casaCertificacion"];
let codigoCertificacionEditando = "";
let idCertificacionEditando = "";
let certificacionesApi = [];

function buscarCertificacion(codigo, certificaciones) {
  for (let i = 0; i < certificaciones.length; i++) {
    if (certificaciones[i].codigo.toLowerCase() === codigo.toLowerCase()) {
      return certificaciones[i];
    }
  }
  return null;
}

// Llena la lista de casas del formulario de certificaciones y conserva la elegida.
function llenarCasasCertificacion() {
  let lista = document.getElementById("casaCertificacion");
  let elegida = lista.value;

  lista.innerHTML = "";

  let opcion = document.createElement("option");
  opcion.value = "";
  opcion.textContent = t("Seleccione...");
  lista.appendChild(opcion);

  for (let i = 0; i < casasApi.length; i++) {
    let opcionCasa = document.createElement("option");
    opcionCasa.value = casasApi[i].codigo;
    opcionCasa.textContent = casasApi[i].nombre;
    lista.appendChild(opcionCasa);
  }

  lista.value = elegida;
}

// Devuelve el nombre de la casa a partir de su código.
function nombreCasa(codigo) {
  for (let i = 0; i < casasApi.length; i++) {
    if (String(casasApi[i].codigo) === String(codigo)) {
      return casasApi[i].nombre;
    }
  }
  return "—";
}

function limpiarFormularioCertificacion() {
  document.getElementById("formCertificacion").reset();
  codigoCertificacionEditando = "";
  idCertificacionEditando = "";
  document.getElementById("codigoCertificacion").readOnly = false;
  document.getElementById("tituloFormCertificacion").textContent = t("Nueva certificación");
  document.getElementById("btnCancelarCertificacion").classList.add("oculto");

  for (let i = 0; i < camposCertificacion.length; i++) {
    quitarEstadoCampo(document.getElementById(camposCertificacion[i]));
  }
}

// Pide la lista de certificaciones a la API y la dibuja.
async function cargarCertificaciones() {
  try {
    certificacionesApi = await pedirApi("GET", "/certificaciones");
  } catch (error) {
    certificacionesApi = [];
    mostrarMensaje("mensajeCertificacion", t("No se pudieron cargar las certificaciones."), "error");
  }
  dibujarTablaCertificaciones();
}

async function editarCertificacion(id) {
  let certificacion;

  try {
    certificacion = await pedirApi("GET", "/certificaciones/" + id);
  } catch (error) {
    mostrarMensaje("mensajeCertificacion", error.message, "error");
    return;
  }

  limpiarFormularioCertificacion();
  ocultarMensaje("mensajeCertificacion");
  codigoCertificacionEditando = certificacion.codigo;
  idCertificacionEditando = certificacion._id;

  let campoCodigo = document.getElementById("codigoCertificacion");
  let campoNombre = document.getElementById("nombreCertificacion");

  campoCodigo.value = certificacion.codigo;
  campoCodigo.readOnly = true;
  campoNombre.value = certificacion.nombre;
  document.getElementById("casaCertificacion").value = String(certificacion.casa);
  document.getElementById("tituloFormCertificacion").textContent = t("Editar certificación");
  document.getElementById("btnCancelarCertificacion").classList.remove("oculto");
  campoNombre.focus();
}

// Elimina la certificación en la API y actualiza la tabla.
async function eliminarCertificacion(id) {
  try {
    let resultado = await pedirApi("DELETE", "/certificaciones/" + id);
    limpiarFormularioCertificacion();
    mostrarMensaje("mensajeCertificacion", resultado.mensaje, "valido");
    cargarCertificaciones();
  } catch (error) {
    mostrarMensaje("mensajeCertificacion", error.message, "error");
  }
}

// La certificación coincide con la búsqueda por código, nombre o casa certificadora.
function coincideCertificacion(certificacion, texto) {
  let codigo = String(certificacion.codigo).toLowerCase();
  let nombre = certificacion.nombre.toLowerCase();
  let casa = String(nombreCasa(certificacion.casa)).toLowerCase();

  return codigo.includes(texto) || nombre.includes(texto) || casa.includes(texto);
}

function dibujarTablaCertificaciones() {
  let certificaciones = certificacionesApi;
  let cuerpo = document.getElementById("tablaCertificaciones");
  let texto = document.getElementById("buscarCertificacion").value.trim().toLowerCase();

  cuerpo.innerHTML = "";

  // La opción fija «No tiene» se muestra si no hay búsqueda o si coincide con ella.
  if (texto === "" || "no tiene".includes(texto) || t("No tiene").toLowerCase().includes(texto)) {
    agregarFilaNoTiene(cuerpo);
  }

  for (let i = 0; i < certificaciones.length; i++) {
    if (!coincideCertificacion(certificaciones[i], texto)) {
      continue;
    }

    let fila = document.createElement("tr");
    let celdaCodigo = document.createElement("td");
    let celdaNombre = document.createElement("td");
    let celdaCasa = document.createElement("td");
    let celdaAcciones = document.createElement("td");
    let botonEditar = document.createElement("button");
    let botonEliminar = document.createElement("button");

    celdaCodigo.textContent = certificaciones[i].codigo;
    celdaNombre.textContent = certificaciones[i].nombre;
    celdaCasa.textContent = nombreCasa(certificaciones[i].casa);

    botonEditar.type = "button";
    botonEditar.className = "btn-enlace";
    botonEditar.textContent = t("Editar");
    botonEditar.addEventListener("click", function () {
      editarCertificacion(certificaciones[i]._id);
    });

    // Crea el botón para eliminar, que pide confirmación.
    botonEliminar.type = "button";
    botonEliminar.className = "btn-enlace ms-3";
    botonEliminar.textContent = t("Eliminar");
    botonEliminar.addEventListener("click", function () {
      confirmarEliminar(t("¿Desea eliminar la certificación ") + certificaciones[i].nombre + "?", function () {
        eliminarCertificacion(certificaciones[i]._id);
      });
    });

    celdaAcciones.appendChild(botonEditar);
    celdaAcciones.appendChild(botonEliminar);

    fila.appendChild(celdaCodigo);
    fila.appendChild(celdaNombre);
    fila.appendChild(celdaCasa);
    fila.appendChild(celdaAcciones);
    cuerpo.appendChild(fila);
  }
}

// Fila de la opción fija «No tiene», que no se puede editar ni eliminar.
function agregarFilaNoTiene(cuerpo) {
  let filaFija = document.createElement("tr");
  let codigoFijo = document.createElement("td");
  let nombreFijo = document.createElement("td");
  let casaFija = document.createElement("td");
  let accionesFijo = document.createElement("td");

  codigoFijo.textContent = "—";
  nombreFijo.textContent = t("No tiene");
  casaFija.textContent = "—";
  accionesFijo.textContent = t("Opción fija");
  accionesFijo.className = "texto-ayuda";

  filaFija.appendChild(codigoFijo);
  filaFija.appendChild(nombreFijo);
  filaFija.appendChild(casaFija);
  filaFija.appendChild(accionesFijo);
  cuerpo.appendChild(filaFija);
}

async function guardarCertificacion(evento) {
  evento.preventDefault();
  ocultarMensaje("mensajeCertificacion");

  if (!validarFormulario(camposCertificacion)) {
    return;
  }

  let campoCodigo = document.getElementById("codigoCertificacion");
  let campoNombre = document.getElementById("nombreCertificacion");
  let codigo = campoCodigo.value.trim();
  let nombre = campoNombre.value.trim();
  let casa = Number(document.getElementById("casaCertificacion").value);
  let certificaciones = certificacionesApi;

  if (nombre.toLowerCase() === "no tiene") {
    mostrarError(campoNombre, t("La opción «No tiene» ya está incluida."));
    campoNombre.focus();
    return;
  }

  if (idCertificacionEditando !== "") {
    try {
      let resultado = await pedirApi("PUT", "/certificaciones/" + idCertificacionEditando, { codigo: codigo, nombre: nombre, casa: casa });
      limpiarFormularioCertificacion();
      mostrarMensaje("mensajeCertificacion", resultado.mensaje, "valido");
      cargarCertificaciones();
    } catch (error) {
      mostrarMensaje("mensajeCertificacion", error.message, "error");
    }
    return;
  }

  if (buscarCertificacion(codigo, certificaciones) !== null) {
    mostrarError(campoCodigo, t("Ya existe una certificación con ese código."));
    campoCodigo.focus();
    return;
  }

  try {
    let resultado = await pedirApi("POST", "/certificaciones", { codigo: codigo, nombre: nombre, casa: casa });
    limpiarFormularioCertificacion();
    mostrarMensaje("mensajeCertificacion", resultado.mensaje, "valido");
    cargarCertificaciones();
  } catch (error) {
    mostrarMensaje("mensajeCertificacion", error.message, "error");
  }
}

agregarEventosBlur(camposCertificacion);
document.getElementById("formCertificacion").addEventListener("submit", guardarCertificacion);
document.getElementById("btnCancelarCertificacion").addEventListener("click", limpiarFormularioCertificacion);
document.getElementById("buscarCertificacion").addEventListener("input", dibujarTablaCertificaciones);
cargarCertificaciones();

// ===== RF-30: Nivel de complejidad =====
let opcionesNivel = ["Básico", "Intermedio", "Avanzado", "Certificación", "Nivel variable"];
let camposNivel = ["nombreNivel", "tipoNivel", "descripcionNivel"];

// Niveles de complejidad que respondió la API.
let nivelesApi = [];

// Id del nivel que se está editando; vacío si es nuevo.
let idNivelEditando = "";

// Pide los niveles a la API y actualiza la tabla.
async function cargarNiveles() {
  try {
    nivelesApi = await pedirApi("GET", "/nivelesComplejidad");
  } catch (error) {
    nivelesApi = [];
    mostrarMensaje("mensajeNivel", t("No se pudieron cargar los niveles de complejidad."), "error");
  }
  mostrarCodigoNivel();
  dibujarNiveles();
}

function cargarOpcionesNivel() {
  let lista = document.getElementById("tipoNivel");

  for (let i = 0; i < opcionesNivel.length; i++) {
    let opcion = document.createElement("option");
    opcion.value = opcionesNivel[i];
    opcion.textContent = opcionesNivel[i];
    lista.appendChild(opcion);
  }
}

// Busca un nivel por nombre para no repetirlo.
function buscarNivel(nombre, niveles) {
  for (let i = 0; i < niveles.length; i++) {
    if (niveles[i].nombre.toLowerCase() === nombre.toLowerCase()) {
      return niveles[i];
    }
  }
  return null;
}

// El código es el número más alto registrado más uno.
function siguienteCodigoNivel(niveles) {
  let mayor = 0;

  for (let i = 0; i < niveles.length; i++) {
    if (niveles[i].codigo > mayor) {
      mayor = niveles[i].codigo;
    }
  }
  return mayor + 1;
}

function mostrarCodigoNivel() {
  document.getElementById("codigoNivel").value = siguienteCodigoNivel(nivelesApi);
}

function limpiarFormularioNivel() {
  document.getElementById("formNivel").reset();

  for (let i = 0; i < camposNivel.length; i++) {
    quitarEstadoCampo(document.getElementById(camposNivel[i]));
  }

  // Sale del modo edición.
  idNivelEditando = "";
  document.getElementById("tituloFormNivel").textContent = t("Nuevo nivel de complejidad");
  document.getElementById("btnCancelarNivel").classList.add("oculto");
  mostrarCodigoNivel();
}

// Pide el nivel a la API y lo carga en el formulario para editarlo.
async function editarNivel(id) {
  let nivel;

  try {
    nivel = await pedirApi("GET", "/nivelesComplejidad/" + id);
  } catch (error) {
    mostrarMensaje("mensajeNivel", error.message, "error");
    return;
  }

  ocultarMensaje("mensajeNivel");
  for (let i = 0; i < camposNivel.length; i++) {
    quitarEstadoCampo(document.getElementById(camposNivel[i]));
  }

  idNivelEditando = nivel._id;
  document.getElementById("codigoNivel").value = nivel.codigo;
  document.getElementById("nombreNivel").value = nivel.nombre;
  document.getElementById("tipoNivel").value = nivel.nivel;
  document.getElementById("descripcionNivel").value = nivel.descripcion;
  document.getElementById("tituloFormNivel").textContent = t("Editar nivel de complejidad");
  document.getElementById("btnCancelarNivel").classList.remove("oculto");
  document.getElementById("nombreNivel").focus();
}

// Revisa si el código o el nombre contienen el texto buscado.
function coincideNivel(nivel, texto) {
  let codigo = String(nivel.codigo).toLowerCase();
  let nombre = nivel.nombre.toLowerCase();

  return codigo.includes(texto) || nombre.includes(texto);
}

// Elimina el nivel en la API y actualiza la tabla.
async function eliminarNivel(id) {
  try {
    let resultado = await pedirApi("DELETE", "/nivelesComplejidad/" + id);
    limpiarFormularioNivel();
    mostrarMensaje("mensajeNivel", resultado.mensaje, "valido");
    cargarNiveles();
  } catch (error) {
    mostrarMensaje("mensajeNivel", error.message, "error");
  }
}

function dibujarNiveles() {
  let niveles = nivelesApi;
  let texto = document.getElementById("buscarNivel").value.trim().toLowerCase();
  let cuerpo = document.getElementById("tablaNiveles");
  let encontrados = 0;

  cuerpo.innerHTML = "";

  for (let i = 0; i < niveles.length; i++) {
    if (!coincideNivel(niveles[i], texto)) {
      continue;
    }
    encontrados++;

    let fila = document.createElement("tr");
    let celdaCodigo = document.createElement("td");
    let celdaNombre = document.createElement("td");
    let celdaNivel = document.createElement("td");
    let celdaDescripcion = document.createElement("td");

    celdaCodigo.textContent = niveles[i].codigo;
    celdaNombre.textContent = niveles[i].nombre;
    celdaNivel.textContent = niveles[i].nivel;
    celdaDescripcion.textContent = niveles[i].descripcion;

    // Crea el botón para editar.
    let celdaAcciones = document.createElement("td");
    let botonEditar = document.createElement("button");
    botonEditar.type = "button";
    botonEditar.className = "btn-enlace";
    botonEditar.textContent = t("Editar");
    botonEditar.addEventListener("click", function () {
      editarNivel(niveles[i]._id);
    });
    celdaAcciones.appendChild(botonEditar);

    // Crea el botón para eliminar, que pide confirmación.
    let botonEliminar = document.createElement("button");
    botonEliminar.type = "button";
    botonEliminar.className = "btn-enlace ms-3";
    botonEliminar.textContent = t("Eliminar");
    botonEliminar.addEventListener("click", function () {
      confirmarEliminar(t("¿Desea eliminar el nivel de complejidad ") + niveles[i].nombre + "?", function () {
        eliminarNivel(niveles[i]._id);
      });
    });
    celdaAcciones.appendChild(botonEliminar);

    fila.appendChild(celdaCodigo);
    fila.appendChild(celdaNombre);
    fila.appendChild(celdaNivel);
    fila.appendChild(celdaDescripcion);
    fila.appendChild(celdaAcciones);
    cuerpo.appendChild(fila);
  }

  if (niveles.length > 0) {
    document.getElementById("sinNiveles").classList.add("oculto");
  } else {
    document.getElementById("sinNiveles").classList.remove("oculto");
  }

  // Si hay niveles pero ninguno coincide con la búsqueda, se avisa.
  if (niveles.length > 0 && encontrados === 0) {
    document.getElementById("sinResultadosNivel").classList.remove("oculto");
  } else {
    document.getElementById("sinResultadosNivel").classList.add("oculto");
  }
}

async function guardarNivel(evento) {
  evento.preventDefault();
  ocultarMensaje("mensajeNivel");

  if (!validarFormulario(camposNivel)) {
    return;
  }

  let campoNombre = document.getElementById("nombreNivel");
  let niveles = nivelesApi;

  let repetido = buscarNivel(campoNombre.value.trim(), niveles);

  // El nombre no puede ser de otro nivel; al editar se permite el suyo.
  if (repetido !== null && repetido._id !== idNivelEditando) {
    mostrarError(campoNombre, t("Ya existe un nivel de complejidad con ese nombre."));
    campoNombre.focus();
    return;
  }

  let nivel = {
    nombre: campoNombre.value.trim(),
    nivel: document.getElementById("tipoNivel").value,
    descripcion: document.getElementById("descripcionNivel").value.trim()
  };

  try {
    let resultado;

    // Modifica el nivel (PUT) o agrega uno nuevo (POST).
    if (idNivelEditando !== "") {
      resultado = await pedirApi("PUT", "/nivelesComplejidad/" + idNivelEditando, nivel);
    } else {
      resultado = await pedirApi("POST", "/nivelesComplejidad", nivel);
    }
    limpiarFormularioNivel();
    mostrarMensaje("mensajeNivel", resultado.mensaje, "valido");
    cargarNiveles();
  } catch (error) {
    mostrarMensaje("mensajeNivel", error.message, "error");
  }
}

cargarOpcionesNivel();
agregarEventosBlur(camposNivel);
document.getElementById("formNivel").addEventListener("submit", guardarNivel);

// Permite cancelar la edición.
document.getElementById("btnCancelarNivel").addEventListener("click", limpiarFormularioNivel);
document.getElementById("buscarNivel").addEventListener("input", dibujarNiveles);
cargarNiveles();

/* ===== RF-28 y RF-29: Catálogos de cursos ===== */

// Configura el formulario y la tabla de cada catálogo.
// HU-12: funciones que recargan las tablas de temáticas y metodologías después de importar un CSV.
let recargarCatalogo = {};

function configurarCatalogo({
  prefijo,
  ruta,
  descripcionOpcional
}) {
  // Obtiene los elementos HTML del catálogo.
  let formulario = document.getElementById("form" + prefijo);
  let campoCodigo = document.getElementById("codigo" + prefijo);
  let campoNombre = document.getElementById("nombre" + prefijo);
  let campoDescripcion = document.getElementById("descripcion" + prefijo);
  let tabla = document.getElementById("tabla" + (prefijo === "Tematica" ? "Tematicas" : "Metodologias"));
  let mensaje = document.getElementById("mensaje" + prefijo);
  let sinRegistros = document.getElementById("sin" + (prefijo === "Tematica" ? "Tematicas" : "Metodologias"));
  let botonCancelar = document.getElementById("btnCancelar" + prefijo);
  let campoBuscar = document.getElementById("buscar" + prefijo);
  let sinResultados = document.getElementById("sinResultados" + (prefijo === "Tematica" ? "Tematicas" : "Metodologias"));
  let codigoEditando = "";
  let idEditando = "";

  // Registros que respondió la API.
  let registrosApi = [];

  // Campos que se validan; la descripción solo si es obligatoria.
  let campos = ["nombre" + prefijo];
  if (!descripcionOpcional) {
    campos.push("descripcion" + prefijo);
  }

  // El código es el número más alto registrado más uno.
  function siguienteCodigo(registros) {
    let mayor = 0;

    for (let i = 0; i < registros.length; i++) {
      let numero = Number(registros[i].codigo);
      if (numero > mayor) {
        mayor = numero;
      }
    }
    return mayor + 1;
  }

  // Muestra en el formulario el código que se va a asignar.
  function mostrarCodigo() {
    campoCodigo.value = siguienteCodigo(registrosApi);
  }

  // Pide los registros a la API y los dibuja.
  async function cargar() {
    try {
      registrosApi = await pedirApi("GET", ruta);
    } catch (error) {
      registrosApi = [];
      mostrarMensaje(mensaje.id, t("No se pudieron cargar los registros."), "error");
    }
    mostrarCodigo();
    dibujar();
  }

  // Elimina el registro en la API y actualiza la tabla.
  async function eliminar(id) {
    try {
      let resultado = await pedirApi("DELETE", ruta + "/" + id);
      limpiar();
      mostrarMensaje(mensaje.id, resultado.mensaje, "valido");
      cargar();
    } catch (error) {
      mostrarMensaje(mensaje.id, error.message, "error");
    }
  }

  // Limpia el formulario y restablece sus valores.
  function limpiar() {
    formulario.reset();
    codigoEditando = "";
    idEditando = "";
    botonCancelar.classList.add("oculto");
    ocultarMensaje(mensaje.id);

    for (let i = 0; i < campos.length; i++) {
      quitarEstadoCampo(document.getElementById(campos[i]));
    }
    mostrarCodigo();
  }

  // Muestra los registros en la tabla.
  function dibujar() {
    let registros = registrosApi;
    let texto = "";
    let encontrados = 0;
    tabla.innerHTML = "";

    if (campoBuscar !== null) {
      texto = campoBuscar.value.trim().toLowerCase();
    }

    for (let i = 0; i < registros.length; i++) {
      let codigo = String(registros[i].codigo).toLowerCase();
      let nombre = registros[i].nombre.toLowerCase();

      if (!codigo.includes(texto) && !nombre.includes(texto)) {
        continue;
      }
      encontrados++;

      let fila = document.createElement("tr");

      // Agrega los datos de cada registro.
      ["codigo", "nombre", "descripcion"].forEach(function (propiedad) {
        let celda = document.createElement("td");
        celda.textContent = registros[i][propiedad] || "";
        fila.appendChild(celda);
      });

      // Crea el botón para editar.
      let acciones = document.createElement("td");
      let botonEditar = document.createElement("button");
      botonEditar.type = "button";
      botonEditar.className = "btn-enlace";
      botonEditar.textContent = t("Editar");

      botonEditar.addEventListener("click", function () {
        // Carga los datos del registro seleccionado.
        codigoEditando = registros[i].codigo;
        idEditando = registros[i]._id;
        campoCodigo.value = registros[i].codigo;
        campoNombre.value = registros[i].nombre;
        campoDescripcion.value = registros[i].descripcion || "";
        botonCancelar.classList.remove("oculto");
        formulario.scrollIntoView({ behavior: "smooth", block: "start" });
      });

      // Crea el botón para eliminar, que pide confirmación.
      let botonEliminar = document.createElement("button");
      botonEliminar.type = "button";
      botonEliminar.className = "btn-enlace ms-3";
      botonEliminar.textContent = t("Eliminar");

      botonEliminar.addEventListener("click", function () {
        confirmarEliminar(t("¿Desea eliminar ") + registros[i].nombre + "?", function () {
          eliminar(registros[i]._id);
        });
      });

      acciones.appendChild(botonEditar);
      acciones.appendChild(botonEliminar);
      fila.appendChild(acciones);
      tabla.appendChild(fila);
    }

    // Oculta el aviso si existen registros.
    sinRegistros.classList.toggle("oculto", registros.length > 0);

    if (sinResultados !== null) {
      if (registros.length > 0 && encontrados === 0) {
        sinResultados.classList.remove("oculto");
      } else {
        sinResultados.classList.add("oculto");
      }
    }
  }

  // Procesa el envío del formulario.
  formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    ocultarMensaje(mensaje.id);

    let nombre = campoNombre.value.trim();
    let descripcion = campoDescripcion.value.trim();

    // Comprueba los campos obligatorios y muestra el error junto a cada uno.
    if (!validarFormulario(campos)) {
      return;
    }

    let registros = registrosApi;

    // Comprueba que el nombre no esté repetido.
    let duplicado = registros.some(function (registro) {
      return registro.nombre.toLowerCase() === nombre.toLowerCase() &&
        registro.codigo !== codigoEditando;
    });

    if (duplicado) {
      mostrarError(campoNombre, t("Ya existe un registro con ese nombre."));
      campoNombre.focus();
      return;
    }

    // Al editar se conserva el código; si es nuevo, se asigna el siguiente.
    let codigo = codigoEditando;
    if (codigoEditando === "") {
      codigo = siguienteCodigo(registros);
    }

    // Crea el objeto con los datos ingresados.
    let registro = {
      codigo: codigo,
      nombre: nombre,
      descripcion: descripcion
    };

    // Modifica el registro (PUT) o agrega uno nuevo (POST) en la API.
    try {
      let resultado;

      if (idEditando !== "") {
        resultado = await pedirApi("PUT", ruta + "/" + idEditando, registro);
      } else {
        resultado = await pedirApi("POST", ruta, registro);
      }

      limpiar();
      mostrarMensaje(mensaje.id, resultado.mensaje, "valido");
      cargar();
    } catch (error) {
      mostrarMensaje(mensaje.id, error.message, "error");
    }
  });

  // Permite cancelar la edición.
  botonCancelar.addEventListener("click", limpiar);

  // Valida cada campo al salir de él.
  agregarEventosBlur(campos);

  if (campoBuscar !== null) {
    campoBuscar.addEventListener("input", dibujar);
  }

  // Permite recargar la tabla desde la importación CSV (HU-12).
  recargarCatalogo[ruta.slice(1)] = cargar;

  cargar();
}

// Configura el catálogo de temáticas.
configurarCatalogo({
  prefijo: "Tematica",
  ruta: "/tematicas",
  descripcionOpcional: true
});

// Configura el catálogo de metodologías.
configurarCatalogo({
  prefijo: "Metodologia",
  ruta: "/metodologias",
  descripcionOpcional: false
});

// ===== Escuelas =====

// Lista de campos que se validan en el formulario de escuelas.
let camposEscuela = ["codigoEscuela", "nombreEscuela", "directorEscuela"];

// Id de la escuela que se está editando; vacío cuando se registra una nueva.
let idEscuelaEditando = "";

// Directores de escuela y escuelas que respondió la API.
let directoresApi = [];
let escuelasApi = [];

// Pide las escuelas a la API y actualiza las tablas y la lista de carreras.
async function cargarEscuelas() {
  try {
    escuelasApi = await pedirApi("GET", "/escuelas");
  } catch (error) {
    escuelasApi = [];
    mostrarMensaje("mensajeEscuela", t("No se pudieron cargar las escuelas."), "error");
  }
  dibujarTablaEscuelas();
  cargarEscuelasCarrera();
  dibujarTablaCarreras();
}

// Llena la lista con los usuarios que tienen el rol Director de Escuela.
async function cargarDirectores() {
  let lista = document.getElementById("directorEscuela");

  // Pide a la API solo los usuarios con ese rol.
  try {
    directoresApi = await pedirApi("GET", "/usuarios?rol=Director de Escuela");
  } catch (error) {
    mostrarMensaje("mensajeEscuela", t("No se pudieron cargar los directores."), "error");
    return;
  }

  for (let i = 0; i < directoresApi.length; i++) {
    let opcion = document.createElement("option");

    // Asigna el correo como valor y el nombre como texto visible.
    opcion.value = directoresApi[i].correoInstitucional;
    opcion.textContent = directoresApi[i].nombre + " " + directoresApi[i].primerApellido + " " + directoresApi[i].segundoApellido;

    // Agrega el director a la lista.
    lista.appendChild(opcion);
  }

  // Vuelve a dibujar la tabla para mostrar el nombre de cada director.
  dibujarTablaEscuelas();
}

// Busca una escuela por su código.
function buscarEscuelaPorCodigo(codigo, escuelas) {
  // Recorre las escuelas registradas.
  for (let i = 0; i < escuelas.length; i++) {

    // Compara los códigos sin distinguir mayúsculas y minúsculas.
    if (escuelas[i].codigo.toLowerCase() === codigo.toLowerCase()) {
      return escuelas[i];
    }
  }

  // Devuelve null si no encuentra la escuela.
  return null;
}

// Devuelve el nombre del director a partir de su correo.
function nombreDirector(correo) {
  // Busca al director en la lista que respondió la API.
  for (let i = 0; i < directoresApi.length; i++) {
    if (directoresApi[i].correoInstitucional.toLowerCase() === correo.toLowerCase()) {
      return directoresApi[i].nombre + " " + directoresApi[i].primerApellido + " " + directoresApi[i].segundoApellido;
    }
  }

  // Si no lo encuentra, devuelve el correo.
  return correo;
}

// Revisa si el código o el nombre contienen el texto buscado.
function coincideEscuela(escuela, texto) {
  // Convierte el código y el nombre a minúsculas.
  let codigo = escuela.codigo.toLowerCase();
  let nombre = escuela.nombre.toLowerCase();

  // Comprueba si alguno contiene el texto ingresado.
  return codigo.includes(texto) || nombre.includes(texto);
}

// Muestra las escuelas que coinciden con la búsqueda.
function dibujarTablaEscuelas() {
  // Obtiene las escuelas, la tabla y el texto de búsqueda.
  let escuelas = escuelasApi;
  let cuerpo = document.getElementById("tablaEscuelas");
  let texto = document.getElementById("buscarEscuela").value.trim().toLowerCase();
  let encontradas = 0;

  // Limpia la tabla antes de mostrar los resultados.
  cuerpo.innerHTML = "";

  // Recorre las escuelas registradas.
  for (let i = 0; i < escuelas.length; i++) {

    // Omite las escuelas que no coinciden con la búsqueda.
    if (!coincideEscuela(escuelas[i], texto)) {
      continue;
    }

    // Cuenta las escuelas que coinciden.
    encontradas++;

    // Crea una fila y sus celdas.
    let fila = document.createElement("tr");
    let celdaCodigo = document.createElement("td");
    let celdaNombre = document.createElement("td");
    let celdaDirector = document.createElement("td");
    let celdaAcciones = document.createElement("td");
    let botonEditar = document.createElement("button");
    let botonEliminar = document.createElement("button");

    // Asigna la información de la escuela a cada celda.
    celdaCodigo.textContent = escuelas[i].codigo;
    celdaNombre.textContent = escuelas[i].nombre;
    celdaDirector.textContent = nombreDirector(escuelas[i].director);

    // Crea el botón para editar.
    botonEditar.type = "button";
    botonEditar.className = "btn-enlace";
    botonEditar.textContent = t("Editar");
    botonEditar.addEventListener("click", function () {
      editarEscuela(escuelas[i]);
    });

    // Crea el botón para eliminar, que pide confirmación.
    botonEliminar.type = "button";
    botonEliminar.className = "btn-enlace ms-3";
    botonEliminar.textContent = t("Eliminar");
    botonEliminar.addEventListener("click", function () {
      confirmarEliminar(t("¿Desea eliminar la escuela ") + escuelas[i].nombre + "?", function () {
        eliminarEscuela(escuelas[i]._id);
      });
    });

    // Agrega las celdas a la fila.
    celdaAcciones.appendChild(botonEditar);
    celdaAcciones.appendChild(botonEliminar);
    fila.appendChild(celdaCodigo);
    fila.appendChild(celdaNombre);
    fila.appendChild(celdaDirector);
    fila.appendChild(celdaAcciones);

    // Agrega la fila a la tabla.
    cuerpo.appendChild(fila);
  }

  // Muestra u oculta el mensaje según existan escuelas registradas.
  if (escuelas.length > 0) {
    document.getElementById("sinEscuelas").classList.add("oculto");
  } else {
    document.getElementById("sinEscuelas").classList.remove("oculto");
  }

  // Si hay escuelas pero ninguna coincide con la búsqueda, se avisa.
  if (escuelas.length > 0 && encontradas === 0) {
    document.getElementById("sinResultadosEscuelas").classList.remove("oculto");
  } else {
    document.getElementById("sinResultadosEscuelas").classList.add("oculto");
  }
}

// Limpia el formulario y los estados de validación.
function limpiarFormularioEscuela() {
  document.getElementById("formEscuela").reset();
  idEscuelaEditando = "";
  document.getElementById("codigoEscuela").readOnly = false;
  document.getElementById("tituloFormEscuela").textContent = t("Nueva escuela");
  document.getElementById("btnCancelarEscuela").classList.add("oculto");

  // Quita los estados de los campos.
  for (let i = 0; i < camposEscuela.length; i++) {
    quitarEstadoCampo(document.getElementById(camposEscuela[i]));
  }
}

// Carga los datos de la escuela en el formulario para editarla.
function editarEscuela(escuela) {
  limpiarFormularioEscuela();
  ocultarMensaje("mensajeEscuela");

  idEscuelaEditando = escuela._id;
  document.getElementById("codigoEscuela").value = escuela.codigo;
  document.getElementById("codigoEscuela").readOnly = true;
  document.getElementById("nombreEscuela").value = escuela.nombre;
  document.getElementById("directorEscuela").value = escuela.director;
  document.getElementById("tituloFormEscuela").textContent = t("Editar escuela");
  document.getElementById("btnCancelarEscuela").classList.remove("oculto");
  document.getElementById("nombreEscuela").focus();
}

// Elimina la escuela en la API y actualiza la tabla.
async function eliminarEscuela(id) {
  try {
    let resultado = await pedirApi("DELETE", "/escuelas/" + id);
    limpiarFormularioEscuela();
    mostrarMensaje("mensajeEscuela", resultado.mensaje, "valido");
    cargarEscuelas();
  } catch (error) {
    mostrarMensaje("mensajeEscuela", error.message, "error");
  }
}

// Guarda la escuela en la API: la registra o actualiza la que se está editando.
async function guardarEscuela(evento) {
  // Evita que se recargue la página al enviar el formulario.
  evento.preventDefault();

  // Oculta los mensajes anteriores.
  ocultarMensaje("mensajeEscuela");

  // Verifica que los campos sean válidos.
  if (!validarFormulario(camposEscuela)) {
    return;
  }

  // Obtiene el código ingresado y las escuelas registradas.
  let campoCodigo = document.getElementById("codigoEscuela");
  let escuelas = escuelasApi;

  // Al registrar, verifica que no exista otra escuela con el mismo código.
  if (idEscuelaEditando === "" && buscarEscuelaPorCodigo(campoCodigo.value.trim(), escuelas) !== null) {
    mostrarError(campoCodigo, t("Ya existe una escuela con ese código."));
    campoCodigo.focus();
    return;
  }

  let escuela = {
    codigo: campoCodigo.value.trim(),
    nombre: document.getElementById("nombreEscuela").value.trim(),
    director: document.getElementById("directorEscuela").value
  };

  // Envía la escuela a la API.
  try {
    let resultado;

    if (idEscuelaEditando !== "") {
      resultado = await pedirApi("PUT", "/escuelas/" + idEscuelaEditando, escuela);
    } else {
      resultado = await pedirApi("POST", "/escuelas", escuela);
    }

    limpiarFormularioEscuela();
    mostrarMensaje("mensajeEscuela", resultado.mensaje, "valido");
    cargarEscuelas();
  } catch (error) {
    mostrarMensaje("mensajeEscuela", error.message, "error");
  }
}

// Agrega la validación cuando se sale de cada campo.
agregarEventosBlur(camposEscuela);

// Ejecuta la función al enviar el formulario.
document.getElementById("formEscuela").addEventListener("submit", guardarEscuela);

// Cancela la edición y vuelve al formulario de registro.
document.getElementById("btnCancelarEscuela").addEventListener("click", limpiarFormularioEscuela);

// Actualiza la tabla cada vez que se ingresa o modifica el texto de búsqueda.
document.getElementById("buscarEscuela").addEventListener("input", dibujarTablaEscuelas);

// Carga los directores y las escuelas al iniciar.
cargarDirectores();
cargarEscuelas();

let camposCarrera = ["codigoCarrera", "nombreCarrera", "escuelaCarrera"];

// Carreras que respondió la API.
let carrerasApi = [];

// Id de la carrera que se está editando; vacío cuando se registra una nueva.
let idCarreraEditando = "";

// Pide las carreras a la API y las dibuja.
async function cargarCarreras() {
  try {
    carrerasApi = await pedirApi("GET", "/carreras");
  } catch (error) {
    carrerasApi = [];
    mostrarMensaje("mensajeCarrera", t("No se pudieron cargar las carreras."), "error");
  }
  dibujarTablaCarreras();
}

function cargarEscuelasCarrera() {
  let lista = document.getElementById("escuelaCarrera");
  let escuelas = escuelasApi;
  let primera = document.createElement("option");

  lista.innerHTML = "";
  primera.value = "";
  primera.textContent = t("Seleccione...");
  lista.appendChild(primera);

  for (let i = 0; i < escuelas.length; i++) {
    let opcion = document.createElement("option");
    opcion.value = escuelas[i].codigo;
    opcion.textContent = escuelas[i].nombre;
    lista.appendChild(opcion);
  }

  if (escuelas.length > 0) {
    document.getElementById("sinEscuelasCarrera").classList.add("oculto");
  } else {
    document.getElementById("sinEscuelasCarrera").classList.remove("oculto");
  }
}

function buscarCarreraPorCodigo(codigo, carreras) {
  for (let i = 0; i < carreras.length; i++) {
    if (carreras[i].codigo.toLowerCase() === codigo.toLowerCase()) {
      return carreras[i];
    }
  }
  return null;
}

function obtenerNombreEscuela(codigo) {
  let escuela = buscarEscuelaPorCodigo(codigo, escuelasApi);

  if (escuela === null) {
    return codigo;
  }
  return escuela.nombre;
}

function coincideCarrera(carrera, texto) {
  let codigo = carrera.codigo.toLowerCase();
  let nombre = carrera.nombre.toLowerCase();
  let escuela = obtenerNombreEscuela(carrera.escuela).toLowerCase();

  return codigo.includes(texto) || nombre.includes(texto) || escuela.includes(texto);
}

function dibujarTablaCarreras() {
  let carreras = carrerasApi;
  let cuerpo = document.getElementById("tablaCarreras");
  let texto = document.getElementById("buscarCarrera").value.trim().toLowerCase();
  let encontradas = 0;

  cuerpo.innerHTML = "";

  for (let i = 0; i < carreras.length; i++) {
    if (!coincideCarrera(carreras[i], texto)) {
      continue;
    }
    encontradas++;

    let fila = document.createElement("tr");
    let celdaCodigo = document.createElement("td");
    let celdaNombre = document.createElement("td");
    let celdaEscuela = document.createElement("td");
    let celdaAcciones = document.createElement("td");
    let botonEditar = document.createElement("button");
    let botonEliminar = document.createElement("button");

    celdaCodigo.textContent = carreras[i].codigo;
    celdaNombre.textContent = carreras[i].nombre;
    celdaEscuela.textContent = obtenerNombreEscuela(carreras[i].escuela);

    botonEditar.type = "button";
    botonEditar.className = "btn-enlace";
    botonEditar.textContent = t("Editar");
    botonEditar.addEventListener("click", function () {
      editarCarrera(carreras[i]);
    });

    botonEliminar.type = "button";
    botonEliminar.className = "btn-enlace ms-3";
    botonEliminar.textContent = t("Eliminar");
    botonEliminar.addEventListener("click", function () {
      confirmarEliminar(t("¿Desea eliminar la carrera ") + carreras[i].nombre + "?", function () {
        eliminarCarrera(carreras[i]._id);
      });
    });

    celdaAcciones.appendChild(botonEditar);
    celdaAcciones.appendChild(botonEliminar);
    fila.appendChild(celdaCodigo);
    fila.appendChild(celdaNombre);
    fila.appendChild(celdaEscuela);
    fila.appendChild(celdaAcciones);
    cuerpo.appendChild(fila);
  }

  if (carreras.length > 0) {
    document.getElementById("sinCarreras").classList.add("oculto");
  } else {
    document.getElementById("sinCarreras").classList.remove("oculto");
  }

  if (carreras.length > 0 && encontradas === 0) {
    document.getElementById("sinResultadosCarreras").classList.remove("oculto");
  } else {
    document.getElementById("sinResultadosCarreras").classList.add("oculto");
  }
}

function limpiarFormularioCarrera() {
  document.getElementById("formCarrera").reset();
  idCarreraEditando = "";
  document.getElementById("codigoCarrera").readOnly = false;
  document.getElementById("tituloFormCarrera").textContent = t("Nueva carrera");
  document.getElementById("btnCancelarCarrera").classList.add("oculto");

  for (let i = 0; i < camposCarrera.length; i++) {
    quitarEstadoCampo(document.getElementById(camposCarrera[i]));
  }
}

// Carga los datos de la carrera en el formulario para editarla.
function editarCarrera(carrera) {
  limpiarFormularioCarrera();
  ocultarMensaje("mensajeCarrera");
  cargarEscuelasCarrera();

  idCarreraEditando = carrera._id;
  document.getElementById("codigoCarrera").value = carrera.codigo;
  document.getElementById("codigoCarrera").readOnly = true;
  document.getElementById("nombreCarrera").value = carrera.nombre;
  document.getElementById("escuelaCarrera").value = carrera.escuela;
  document.getElementById("tituloFormCarrera").textContent = t("Editar carrera");
  document.getElementById("btnCancelarCarrera").classList.remove("oculto");
  document.getElementById("nombreCarrera").focus();
}

// Elimina la carrera en la API y actualiza la tabla.
async function eliminarCarrera(id) {
  try {
    let resultado = await pedirApi("DELETE", "/carreras/" + id);
    limpiarFormularioCarrera();
    mostrarMensaje("mensajeCarrera", resultado.mensaje, "valido");
    cargarCarreras();
  } catch (error) {
    mostrarMensaje("mensajeCarrera", error.message, "error");
  }
}

// Guarda la carrera en la API: la registra o actualiza la que se está editando.
async function guardarCarrera(evento) {
  evento.preventDefault();
  ocultarMensaje("mensajeCarrera");

  if (!validarFormulario(camposCarrera)) {
    return;
  }

  let campoCodigo = document.getElementById("codigoCarrera");
  let carreras = carrerasApi;

  if (idCarreraEditando === "" && buscarCarreraPorCodigo(campoCodigo.value.trim(), carreras) !== null) {
    mostrarError(campoCodigo, t("Ya existe una carrera con ese código."));
    campoCodigo.focus();
    return;
  }

  let carrera = {
    codigo: campoCodigo.value.trim(),
    nombre: document.getElementById("nombreCarrera").value.trim(),
    escuela: document.getElementById("escuelaCarrera").value
  };

  try {
    let resultado;

    if (idCarreraEditando !== "") {
      resultado = await pedirApi("PUT", "/carreras/" + idCarreraEditando, carrera);
    } else {
      resultado = await pedirApi("POST", "/carreras", carrera);
    }

    limpiarFormularioCarrera();
    mostrarMensaje("mensajeCarrera", resultado.mensaje, "valido");
    cargarCarreras();
  } catch (error) {
    mostrarMensaje("mensajeCarrera", error.message, "error");
  }
}

agregarEventosBlur(camposCarrera);
document.getElementById("formCarrera").addEventListener("submit", guardarCarrera);
document.getElementById("btnCancelarCarrera").addEventListener("click", limpiarFormularioCarrera);
document.getElementById("buscarCarrera").addEventListener("input", dibujarTablaCarreras);
document.getElementById("pestanaCarreras").addEventListener("click", cargarEscuelasCarrera);
cargarCarreras();
