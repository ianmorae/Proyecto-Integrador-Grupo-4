// tablas.js: funciones que comparten las páginas que muestran cursos en tablas
// (cursos, reportes, revisión y detalle del curso), para no repetirlas en cada archivo.

// Nombre de un registro de una lista a partir de su código, por ejemplo el de una escuela.
// Si no lo encuentra, devuelve el mismo código.
function nombreDeCodigo(lista, codigo) {
  for (let i = 0; i < lista.length; i++) {
    if (String(lista[i].codigo) === String(codigo)) {
      return lista[i].nombre;
    }
  }
  return codigo;
}

// Texto de la columna del código: el código, o un aviso si lo asigna Desarrollo Curricular.
function textoCodigo(curso) {
  if (curso.codigoDc) {
    return t("Lo genera DC");
  }
  return curso.codigo;
}

// Texto con la cantidad de cursos encontrados.
function textoTotal(total) {
  if (total === 1) {
    return t("1 curso encontrado");
  }
  return total + t(" cursos encontrados");
}

// Celda de una tabla con el texto recibido. Si está vacío, muestra un guion.
function crearCelda(texto) {
  let celda = document.createElement("td");

  if (texto === undefined || texto === null || texto === "") {
    texto = "—";
  }
  celda.textContent = texto;
  return celda;
}

// Clase del badge según el estado del curso (colores de la guía visual).
function claseEstado(estado) {
  if (estado === "Borrador") {
    return "badge-estado borrador";
  }
  if (estado === "En desarrollo") {
    return "badge-estado en-desarrollo";
  }
  if (estado === "Aprobado") {
    return "badge-estado aprobado";
  }
  if (estado === "En producción") {
    return "badge-estado en-produccion";
  }
  if (estado === "Inactivo") {
    return "badge-estado inactivo";
  }
  return "badge text-bg-secondary";
}

// Celda con el badge del estado del curso.
function crearCeldaEstado(estado) {
  let celda = document.createElement("td");
  let badge = document.createElement("span");

  badge.className = claseEstado(estado);
  badge.textContent = estado ? t(estado) : "—";
  celda.appendChild(badge);
  return celda;
}

// Agrega una opción a una lista desplegable.
function agregarOpcion(id, valor, texto) {
  let opcion = document.createElement("option");

  opcion.value = valor;
  opcion.textContent = t(texto);
  document.getElementById(id).appendChild(opcion);
}
