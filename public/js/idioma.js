// idioma.js: muestra la interfaz en español o en inglés (RF-74, HU-24).
// Los textos en inglés están en i18n/en.json (i18n/es.json tiene la lista de claves en español).
// - Los textos fijos del HTML tienen su clave en el atributo data-i18n.
// - Los textos que escribe el JavaScript pasan por t("texto en español").
// El idioma elegido y sus textos se guardan en localStorage para que se mantengan
// al cambiar de página o recargar.

// Textos del idioma que se está mostrando. En español queda vacío y se usa el texto original.
let traducciones = {};

// El idioma guardado. La primera vez no hay nada guardado y se usa español.
function obtenerIdioma() {
  if (localStorage.getItem("idioma") === "en") {
    return "en";
  }
  return "es";
}

// Lee los textos guardados apenas carga la página, para que t() ya los tenga.
if (obtenerIdioma() === "en") {
  traducciones = JSON.parse(localStorage.getItem("traduccionesEn") || "{}");
}

// Devuelve el texto en el idioma elegido. Si no tiene traducción, deja el español.
function t(texto) {
  return traducciones[texto] || texto;
}

// El login está en la raíz y las demás páginas en /pages.
function rutaIdioma(idioma) {
  if (window.location.pathname.includes("/pages/")) {
    return "../i18n/" + idioma + ".json";
  }
  return "i18n/" + idioma + ".json";
}

// Pide en.json y lo guarda en localStorage.
async function guardarTextosEn() {
  let respuesta = await fetch(rutaIdioma("en"));
  let textos = await respuesta.json();
  localStorage.setItem("traduccionesEn", JSON.stringify(textos));
}

// Marca el botón ES o EN del idioma que se está mostrando.
function marcarBotonesIdioma(idioma) {
  let botones = document.querySelectorAll("[data-idioma]");

  for (let i = 0; i < botones.length; i++) {
    let activo = botones[i].dataset.idioma === idioma;

    botones[i].classList.toggle("active", activo);
    botones[i].setAttribute("aria-pressed", String(activo));
  }
}

// Cambia los textos fijos, los placeholders y las etiquetas de accesibilidad.
function cambiarTextos() {
  let elementos = document.querySelectorAll("[data-i18n]");
  for (let i = 0; i < elementos.length; i++) {
    let texto = traducciones[elementos[i].dataset.i18n];
    if (texto) {
      elementos[i].textContent = texto;
    }
  }

  let campos = document.querySelectorAll("[data-i18n-placeholder]");
  for (let i = 0; i < campos.length; i++) {
    let texto = traducciones[campos[i].dataset.i18nPlaceholder];
    if (texto) {
      campos[i].placeholder = texto;
    }
  }

  let etiquetas = document.querySelectorAll("[data-i18n-aria-label]");
  for (let i = 0; i < etiquetas.length; i++) {
    let texto = traducciones[etiquetas[i].dataset.i18nAriaLabel];
    if (texto) {
      etiquetas[i].setAttribute("aria-label", texto);
    }
  }
}

// Guarda el idioma elegido y recarga la página para que todo salga en ese idioma.
async function elegirIdioma(idioma) {
  if (idioma === "en") {
    try {
      await guardarTextosEn();
    } catch (error) {
      return; // Sin el archivo de inglés la página se queda en español.
    }
  }
  localStorage.setItem("idioma", idioma);
  window.location.reload();
}

// Cuando la página terminó de cargar: conecta los botones y cambia los textos fijos.
document.addEventListener("DOMContentLoaded", function () {
  let botones = document.querySelectorAll("[data-idioma]");
  for (let i = 0; i < botones.length; i++) {
    botones[i].addEventListener("click", function () {
      elegirIdioma(botones[i].dataset.idioma);
    });
  }

  let idioma = obtenerIdioma();
  marcarBotonesIdioma(idioma);

  if (idioma === "en") {
    // Si se eligió inglés pero todavía no hay textos guardados, los pide y recarga una vez.
    if (localStorage.getItem("traduccionesEn") === null) {
      elegirIdioma("en");
      return;
    }
    document.documentElement.lang = "en";
    cambiarTextos();
    // Actualiza los textos guardados por si en.json cambió.
    guardarTextosEn().catch(function () {});
  }
});
