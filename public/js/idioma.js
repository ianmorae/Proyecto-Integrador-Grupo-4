// idioma.js: muestra la interfaz en español o en inglés (RF-74, HU-24).
// Los textos de cada idioma están en i18n/es.json e i18n/en.json.
// Cada texto de la página tiene una clave en el atributo data-i18n.
// La elección se guarda en localStorage para que se mantenga al cambiar de página o recargar.

// Textos del idioma que se está mostrando.
let traducciones = {};

// El idioma guardado. La primera vez no hay nada guardado y se usa español.
function obtenerIdioma() {
  if (localStorage.getItem("idioma") === "en") {
    return "en";
  }
  return "es";
}

// El login está en la raíz y las demás páginas en /pages.
function rutaIdioma(idioma) {
  if (window.location.pathname.includes("/pages/")) {
    return "../i18n/" + idioma + ".json";
  }
  return "i18n/" + idioma + ".json";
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

// Cambia los textos, los placeholders y las etiquetas de accesibilidad.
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

// Pide el archivo del idioma y cambia la página. Si falla, la página queda en español.
async function aplicarIdioma(idioma) {
  try {
    let respuesta = await fetch(rutaIdioma(idioma));
    traducciones = await respuesta.json();
    cambiarTextos();
    document.documentElement.lang = idioma;
    marcarBotonesIdioma(idioma);
  } catch (error) {
    marcarBotonesIdioma("es");
  }
  document.documentElement.classList.remove("cargando-idioma");
}

// Guarda el idioma elegido y lo aplica.
function elegirIdioma(idioma) {
  localStorage.setItem("idioma", idioma);
  aplicarIdioma(idioma);
}

let botonesIdioma = document.querySelectorAll("[data-idioma]");
for (let i = 0; i < botonesIdioma.length; i++) {
  botonesIdioma[i].addEventListener("click", function () {
    elegirIdioma(botonesIdioma[i].dataset.idioma);
  });
}

// El HTML ya está en español: solo hace falta cambiarlo si se eligió inglés.
if (obtenerIdioma() === "en") {
  // Oculta la página mientras llegan los textos para que no se vea el cambio.
  document.documentElement.classList.add("cargando-idioma");
  aplicarIdioma("en");
} else {
  marcarBotonesIdioma("es");
}
