// Funciones de validación y mensajes que comparten todos los formularios.

function esCorreo(valor) {
  let arroba = valor.indexOf("@");
  let punto = valor.lastIndexOf(".");

  if (valor.includes(" ")) {
    return false;
  }
  return arroba > 0 && punto > arroba + 1 && punto < valor.length - 1;
}

// Cédula costarricense: un dígito, guion, cuatro dígitos, guion y cuatro dígitos.
function esIdentificacion(valor) {
  return /^[1-9]-[0-9]{4}-[0-9]{4}$/.test(valor);
}

// El correo institucional debe ser de la universidad.
function esCorreoInstitucional(valor) {
  return esCorreo(valor) && valor.toLowerCase().endsWith("@ucenfotec.ac.cr");
}

function cumplePolitica(valor) {
  let mayuscula = false;
  let minuscula = false;
  let numero = false;

  if (valor.length < 8 || valor.length > 15) {
    return false;
  }

  for (let i = 0; i < valor.length; i++) {
    let letra = valor[i];

    if (letra >= "A" && letra <= "Z") {
      mayuscula = true;
    } else if (letra >= "a" && letra <= "z") {
      minuscula = true;
    } else if (letra >= "0" && letra <= "9") {
      numero = true;
    } else {
      return false;
    }
  }
  return mayuscula && minuscula && numero;
}

function esNumeroEntero(valor) {
  if (valor === "") {
    return false;
  }

  for (let i = 0; i < valor.length; i++) {
    if (valor[i] < "0" || valor[i] > "9") {
      return false;
    }
  }
  return Number(valor) >= 1;
}

function esEnteroNoNegativo(valor) {
  if (valor === "") {
    return false;
  }

  for (let i = 0; i < valor.length; i++) {
    if (valor[i] < "0" || valor[i] > "9") {
      return false;
    }
  }
  return true;
}

function tieneExtension(valor, extensiones) {
  let nombre = valor.toLowerCase();

  for (let i = 0; i < extensiones.length; i++) {
    if (nombre.endsWith(extensiones[i])) {
      return true;
    }
  }
  return false;
}

function esCelular(valor) {
  if (valor.length !== 8) {
    return false;
  }

  for (let i = 0; i < valor.length; i++) {
    if (valor[i] < "0" || valor[i] > "9") {
      return false;
    }
  }
  return true;
}

function obtenerMensaje(id, valor) {
  if (id === "correoLogin" && !esCorreo(valor)) {
    return t("Ingresa un correo válido.");
  }
  if (id === "contrasenaLogin" && valor === "") {
    return t("Ingresa tu contraseña.");
  }
  if (id === "contrasena" && !cumplePolitica(valor)) {
    return t("La contraseña debe tener entre 8 y 15 caracteres, con mayúscula, minúscula y número.");
  }
  if (id === "codigoCasa" && valor === "") {
    return t("El código es obligatorio.");
  }
  if (id === "codigoCasa" && !esNumeroEntero(valor)) {
    return t("El código debe ser un número entero mayor o igual a 1.");
  }
  if (id === "nombreCasa" && valor === "") {
    return t("El nombre es obligatorio.");
  }

// Verifica que el código de la escuela no esté vacío.
  if (id === "codigoEscuela" && valor === "") {
    return t("El código es obligatorio.");
  }

  // Verifica que el nombre de la escuela no esté vacío.
  if (id === "nombreEscuela" && valor === "") {
    return t("El nombre es obligatorio.");
  }

  // Verifica que se haya seleccionado un director.
  if (id === "directorEscuela" && valor === "") {
    return t("Selecciona un director.");
  }
  if (id === "escuela" && valor === "") {
    return t("Selecciona una escuela.");
  }
  if (id === "codigo" && valor === "" && !document.getElementById("codigoDc").checked) {
    return t("El código es obligatorio.");
  }
  if (id === "nombreOficial" && valor === "") {
    return t("El nombre oficial es obligatorio.");
  }
  if (id === "nombrePowerCampus" && valor === "") {
    return t("El nombre en Power Campus es obligatorio.");
  }
  if (id === "nombrePowerCampus" && valor.length > 40) {
    return t("El nombre no puede superar 40 caracteres.");
  }
  if ((id === "periodo" || id === "estado" || id === "tematica" || id === "modalidad" || id === "nivel" || id === "metodologia" || id === "moneda" || id === "certificacion") && valor === "") {
    return t("Selecciona una opción.");
  }
  if ((id === "creditos" || id === "horasClase") && !esNumeroEntero(valor)) {
    return t("Debe ser un número entero mayor o igual a 1.");
  }
  if (id === "horasExtraclase" && !esEnteroNoNegativo(valor)) {
    return t("Debe ser un número entero mayor o igual a 0.");
  }
  if ((id === "requisitosIndispensables" || id === "programa" || id === "competencia" || id === "capacidades" || id === "descripcionLarga" || id === "perfilIngreso" || id === "perfilSalida" || id === "palabrasClave" || id === "metadata") && valor === "") {
    return t("Este campo es obligatorio.");
  }
  if (id === "descripcionCorta" && valor === "") {
    return t("La descripción corta es obligatoria.");
  }
  if (id === "descripcionCorta" && valor.length > 250) {
    return t("El texto supera el límite de 250 caracteres.");
  }
  if (id === "metaDescripcion" && valor === "") {
    return t("La meta-descripción es obligatoria.");
  }
  if (id === "metaDescripcion" && valor.length > 155) {
    return t("El texto supera el límite de 155 caracteres.");
  }
  if (id === "documentoWord" && valor === "") {
    return t("Adjunta el programa en Word.");
  }
  if (id === "documentoWord" && !tieneExtension(valor, [".doc", ".docx"])) {
    return t("El archivo debe ser .doc o .docx.");
  }
  if (id === "documentoPdf" && valor === "") {
    return t("Adjunta el programa en PDF.");
  }
  if (id === "documentoPdf" && !tieneExtension(valor, [".pdf"])) {
    return t("El archivo debe ser .pdf.");
  }
  if (id === "codigoCarrera" && valor === "") {
    return t("El código es obligatorio.");
  }
  if (id === "nombreCarrera" && valor === "") {
    return t("El nombre es obligatorio.");
  }
  if (id === "escuelaCarrera" && valor === "") {
    return t("Selecciona una escuela.");
  }

  if (id === "nombreTematica" && valor === "") {
    return t("El nombre es obligatorio.");
  }
  if (id === "nombreMetodologia" && valor === "") {
    return t("El nombre es obligatorio.");
  }
  if (id === "descripcionMetodologia" && valor === "") {
    return t("La descripción es obligatoria.");
  }
  if (id === "nombreSfia" && valor === "") {
    return t("El nombre es obligatorio.");
  }
  if (id === "nombreCfia" && valor === "") {
    return t("El nombre es obligatorio.");
  }
  if (id === "nombreNivel" && valor === "") {
    return t("El nombre es obligatorio.");
  }
  if (id === "tipoNivel" && valor === "") {
    return t("Selecciona un nivel.");
  }
  if (id === "descripcionNivel" && valor === "") {
    return t("La descripción es obligatoria.");
  }
  if (id === "codigoCertificacion" && valor === "") {
    return t("El código es obligatorio.");
  }
  if (id === "nombreCertificacion" && valor === "") {
    return t("El nombre es obligatorio.");
  }
  if (id === "casaCertificacion" && valor === "") {
    return t("Selecciona una casa certificadora.");
  }
  if (id === "nombreUsuario" && valor === "") {
    return t("El nombre es obligatorio.");
  }
  if (id === "primerApellidoUsuario" && valor === "") {
    return t("El primer apellido es obligatorio.");
  }
  if (id === "segundoApellidoUsuario" && valor === "") {
    return t("El segundo apellido es obligatorio.");
  }
  if (id === "identificacionUsuario" && valor === "") {
    return t("La identificación es obligatoria.");
  }
  if (id === "identificacionUsuario" && !esIdentificacion(valor)) {
    return t("La identificación debe tener el formato 1-1111-1111.");
  }
  if (id === "correoInstitucional" && !esCorreo(valor)) {
    return t("Ingresa un correo institucional válido.");
  }
  if (id === "correoInstitucional" && !esCorreoInstitucional(valor)) {
    return t("El correo institucional debe terminar en @ucenfotec.ac.cr.");
  }
  if (id === "celularUsuario" && !esCelular(valor)) {
    return t("El celular debe tener 8 dígitos.");
  }
  if (id === "correoPersonal" && !esCorreo(valor)) {
    return t("Ingresa un correo personal válido.");
  }
  if (id === "fechaNacimiento" && (valor === "" || new Date(valor + "T00:00:00") > new Date())) {
    return t("La fecha de nacimiento no es válida.");
  }
  if (id === "sexoUsuario" && valor === "") {
    return t("Selecciona una opción.");
  }
  if (id === "rolUsuario" && valor === "") {
    return t("Selecciona un rol.");
  }
  if (id === "contrasenaUsuario" && !cumplePolitica(valor)) {
    return t("La contraseña debe tener entre 8 y 15 caracteres, con mayúscula, minúscula y número.");
  }
  if (id === "confirmarContrasena" && valor === "") {
    return t("Confirma la contraseña.");
  }
  if (id === "confirmarContrasena" && valor !== document.getElementById("contrasenaUsuario").value) {
    return t("Las contraseñas no coinciden.");
  }
  return "";
}

function mostrarError(campo, mensaje) {
  campo.classList.remove("valido");
  campo.classList.add("error");
  campo.parentElement.querySelector(".mensaje-error").textContent = mensaje;
}

function mostrarValido(campo) {
  campo.classList.remove("error");
  campo.classList.add("valido");
  campo.parentElement.querySelector(".mensaje-error").textContent = "";
}

function quitarEstadoCampo(campo) {
  campo.classList.remove("error", "valido");
  campo.parentElement.querySelector(".mensaje-error").textContent = "";
}

// Tamaño máximo de cada documento adjunto: 3 MB.
let tamanoMaximoArchivo = 3 * 1024 * 1024;

// Revisa que el archivo elegido no supere el tamaño máximo.
function mensajeTamanoArchivo(campo) {
  if (campo.type === "file" && campo.files.length > 0 && campo.files[0].size > tamanoMaximoArchivo) {
    return t("El archivo no puede superar 3 MB.");
  }
  return "";
}

function validarCampo(campo) {
  let mensaje = obtenerMensaje(campo.id, campo.value.trim());

  if (mensaje === "") {
    mensaje = mensajeTamanoArchivo(campo);
  }

  if (mensaje !== "") {
    mostrarError(campo, mensaje);
    return false;
  }
  mostrarValido(campo);
  return true;
}

function validarFormulario(ids) {
  let primerError = null;

  for (let i = 0; i < ids.length; i++) {
    let campo = document.getElementById(ids[i]);
    if (!validarCampo(campo) && primerError === null) {
      primerError = campo;
    }
  }

  if (primerError !== null) {
    primerError.focus();
    return false;
  }
  return true;
}

function agregarEventosBlur(ids) {
  for (let i = 0; i < ids.length; i++) {
    let campo = document.getElementById(ids[i]);
    campo.addEventListener("blur", function () {
      validarCampo(campo);
    });
  }
}

// Muestra un mensaje del sistema como alerta de Bootstrap: roja si es un error y verde si salió bien.
// tipo: "error" o "valido". Nunca se usan las alertas del navegador.
function mostrarMensaje(id, texto, tipo) {
  let mensaje = document.getElementById(id);
  mensaje.textContent = texto;
  mensaje.classList.remove("oculto", "error", "valido", "alert-danger", "alert-success");
  mensaje.classList.add("alert", tipo, tipo === "error" ? "alert-danger" : "alert-success");
  mensaje.setAttribute("role", tipo === "error" ? "alert" : "status");
}

// Muestra un spinner de Bootstrap en un botón mientras se espera una respuesta.
function mostrarEspera(boton, texto) {
  let spinner = document.createElement("span");

  spinner.className = "spinner-border spinner-border-sm me-2";
  spinner.setAttribute("aria-hidden", "true");
  boton.textContent = "";
  boton.appendChild(spinner);
  boton.appendChild(document.createTextNode(texto));
}

function ocultarMensaje(id) {
  document.getElementById(id).classList.add("oculto");
}
