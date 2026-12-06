// importar-csv.js: importa registros de catálogo desde un archivo CSV (HU-12).
// La API revisa cada fila; aquí se muestra cuántas se cargaron y cuáles se rechazaron.

// Columnas que debe tener la primera línea del CSV de cada catálogo.
const columnasCsv = {
  tematicas: "nombre,descripcion",
  metodologias: "nombre,descripcion",
  areasSfia: "nombre,descripcion",
  areasCfia: "nombre,descripcion",
  nivelesComplejidad: "nombre,nivel,descripcion",
  casasCertificadoras: "codigo,nombre",
  certificaciones: "codigo,nombre,casa"
};

// Funciones que vuelven a cargar la tabla de cada catálogo después de importar.
function recargarTabla(catalogo) {
  let recargas = {
    areasSfia: cargarAreasSfia,
    areasCfia: cargarAreasCfia,
    nivelesComplejidad: cargarNiveles,
    casasCertificadoras: cargarCasas,
    certificaciones: cargarCertificaciones
  };

  let recargar = recargas[catalogo] || recargarCatalogo[catalogo];
  if (recargar) {
    recargar();
  }
}

// Muestra qué columnas debe tener el archivo según el catálogo elegido.
function mostrarColumnasCsv() {
  let catalogo = document.getElementById("catalogoCsv").value;
  document.getElementById("columnasCsv").textContent = columnasCsv[catalogo];
}

// Lee el archivo elegido como texto.
function leerTextoCsv(archivo) {
  return new Promise(function (resolver, rechazar) {
    let lector = new FileReader();

    lector.onload = function () {
      resolver(lector.result);
    };
    lector.onerror = function () {
      rechazar(new Error(t("No se pudo leer el archivo ") + archivo.name + "."));
    };
    lector.readAsText(archivo, "UTF-8");
  });
}

// Dibuja la lista de filas rechazadas con su número y su motivo.
function mostrarRechazadas(rechazadas) {
  let contenedor = document.getElementById("rechazadasCsv");
  let cuerpo = document.getElementById("tablaRechazadasCsv");

  cuerpo.innerHTML = "";

  if (rechazadas.length === 0) {
    contenedor.classList.add("oculto");
    return;
  }

  for (let i = 0; i < rechazadas.length; i++) {
    let fila = document.createElement("tr");
    let celdaFila = document.createElement("td");
    let celdaMotivo = document.createElement("td");

    celdaFila.textContent = rechazadas[i].fila;
    celdaMotivo.textContent = rechazadas[i].motivo;

    fila.appendChild(celdaFila);
    fila.appendChild(celdaMotivo);
    cuerpo.appendChild(fila);
  }

  contenedor.classList.remove("oculto");
}

// Envía el archivo a la API y muestra el resultado.
async function importarCsv(evento) {
  evento.preventDefault();

  let catalogo = document.getElementById("catalogoCsv").value;
  let campoArchivo = document.getElementById("archivoCsv");
  let boton = document.getElementById("btnImportarCsv");

  ocultarMensaje("mensajeCsv");
  mostrarRechazadas([]);
  quitarEstadoCampo(campoArchivo);

  if (campoArchivo.files.length === 0) {
    mostrarError(campoArchivo, t("Elija un archivo CSV."));
    return;
  }

  let archivo = campoArchivo.files[0];

  if (!archivo.name.toLowerCase().endsWith(".csv")) {
    mostrarError(campoArchivo, t("El archivo debe ser .csv."));
    return;
  }

  // Desactiva el botón mientras la API revisa el archivo.
  boton.disabled = true;
  mostrarEspera(boton, t("Importando…"));

  try {
    let contenido = await leerTextoCsv(archivo);
    let resultado = await pedirApi("POST", "/importaciones/" + catalogo, { contenido: contenido });

    mostrarMensaje("mensajeCsv", resultado.mensaje, resultado.cargados > 0 ? "valido" : "error");
    mostrarRechazadas(resultado.rechazadas);
    campoArchivo.value = "";
    recargarTabla(catalogo);
  } catch (error) {
    mostrarMensaje("mensajeCsv", error.message, "error");
  } finally {
    boton.disabled = false;
    boton.textContent = t("Importar");
  }
}

document.getElementById("formCsv").addEventListener("submit", importarCsv);
document.getElementById("catalogoCsv").addEventListener("change", mostrarColumnasCsv);
mostrarColumnasCsv();
