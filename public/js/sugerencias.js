// sugerencias.js: agrega el botón «Proponer con IA» a los campos de texto del curso (HU-21).
// La API le pide a Gemini una propuesta, que aparece en una ventana. La persona decide si la usa.
// Se activa con dos atributos en el campo:
//   data-sugerir: qué es el texto, por ejemplo "la descripción corta de un curso"
//   data-maximo:  el límite de caracteres del campo

// Campo que pidió la propuesta que se muestra en la ventana.
let campoSugerencia = null;

// Devuelve la ventana de la propuesta, que está en el HTML de la página.
function ventanaSugerencia() {
  return bootstrap.Modal.getOrCreateInstance(document.getElementById("modalSugerencia"));
}

// Agrega el botón y el mensaje de error debajo de un campo.
function agregarSugerencia(campo) {
  let contenedor = document.createElement("div");
  let boton = document.createElement("button");
  let mensaje = document.createElement("p");

  contenedor.className = "sugerir";

  boton.type = "button";
  boton.className = "btn btn-outline-primary btn-sm";
  boton.textContent = t("Proponer con IA");

  mensaje.id = "mensajeSugerencia-" + campo.id;
  mensaje.className = "mensaje-general oculto";
  mensaje.setAttribute("role", "alert");

  contenedor.appendChild(boton);
  contenedor.appendChild(mensaje);
  campo.parentElement.appendChild(contenedor);

  boton.addEventListener("click", function () {
    pedirSugerencia(campo, boton, mensaje.id);
  });
}

// Pide la propuesta a la API con el texto del campo y la muestra en la ventana.
async function pedirSugerencia(campo, boton, idMensaje) {
  ocultarMensaje(idMensaje);

  if (campo.value.trim() === "") {
    mostrarMensaje(idMensaje, t("Escriba un texto antes de pedir una propuesta."), "error");
    campo.focus();
    return;
  }

  // Desactiva el botón mientras espera, para no pedir dos veces.
  boton.disabled = true;
  mostrarEspera(boton, t("Pidiendo propuesta…"));

  try {
    let resultado = await pedirApi("POST", "/sugerencias", {
      texto: campo.value,
      contexto: campo.dataset.sugerir,
      maximo: Number(campo.dataset.maximo)
    });

    campoSugerencia = campo;
    document.getElementById("textoSugerencia").textContent = resultado.sugerencia;
    document.getElementById("contadorSugerencia").textContent =
      resultado.sugerencia.length + " / " + campo.dataset.maximo + t(" caracteres");
    ventanaSugerencia().show();
  } catch (error) {
    mostrarMensaje(idMensaje, error.message, "error");
  } finally {
    boton.disabled = false;
    boton.textContent = t("Proponer con IA");
  }
}

// Aceptar: reemplaza el texto del campo por la propuesta.
function aceptarSugerencia() {
  if (campoSugerencia !== null) {
    campoSugerencia.value = document.getElementById("textoSugerencia").textContent;

    // Avisa del cambio para que se actualicen los contadores y la validación.
    campoSugerencia.dispatchEvent(new Event("input"));
  }
  ventanaSugerencia().hide();
}

// Al cerrar la ventana, el foco vuelve al campo que pidió la propuesta.
document.getElementById("modalSugerencia").addEventListener("hidden.bs.modal", function () {
  if (campoSugerencia !== null) {
    campoSugerencia.focus();
    campoSugerencia = null;
  }
});

document.getElementById("btnAceptarSugerencia").addEventListener("click", aceptarSugerencia);

// Inicio: activa todos los campos que tienen data-sugerir, si el usuario puede usar Gemini (Lab 19).
if (puede("sugerencias:usar")) {
  document.querySelectorAll("[data-sugerir]").forEach(agregarSugerencia);
}
