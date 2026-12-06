// Página de inicio (inicio.html).

let sesion = obtenerSesion();

if (sesion === null) {
  window.location.href = "../index.html";
} else {
  document.getElementById("saludoInicio").textContent = t("Bienvenido, ") + sesion.nombre;
  document.getElementById("rolInicio").textContent = t("Rol: ") + t(sesion.rol);

  // Aviso cuando se intentó entrar a una página sin permiso (RF-16).
  if (window.location.search === "?sinPermiso=1") {
    document.getElementById("mensajeInicio").classList.remove("oculto");
  }

  // Los accesos rápidos tienen data-permiso: menu.js oculta los que el usuario no puede usar.
  let visibles = document.querySelectorAll(".contenido .acciones a:not(.oculto)").length;

  // Si no tiene ningún acceso rápido, se oculta la sección.
  if (visibles === 0) {
    document.getElementById("accesosRapidos").classList.add("oculto");
  }

  cargarResumen();
}

// Resumen de cursos por estado. La API ya filtra los cursos según el rol
// (el Director de Escuela solo recibe los de su escuela).
async function cargarResumen() {
  let estados = ["Borrador", "En desarrollo", "Aprobado", "En producción", "Inactivo"];
  let contenedor = document.getElementById("tarjetasResumen");

  try {
    let cursos = await pedirApi("GET", "/cursos");

    contenedor.innerHTML = "";
    for (let i = 0; i < estados.length; i++) {
      let cantidad = 0;

      for (let j = 0; j < cursos.length; j++) {
        if (cursos[j].estado === estados[i]) {
          cantidad++;
        }
      }
      contenedor.appendChild(crearTarjetaResumen(estados[i], cantidad));
    }
  } catch (error) {
    mostrarMensaje("mensajeResumen", t("No se pudo cargar el resumen de cursos."), "error");
  }
}

// Tarjeta de Bootstrap con el estado y la cantidad de cursos.
function crearTarjetaResumen(estado, cantidad) {
  let columna = document.createElement("div");
  let tarjeta = document.createElement("a");
  let cuerpo = document.createElement("div");
  let badge = document.createElement("span");
  let numero = document.createElement("p");

  columna.className = "col";
  tarjeta.className = "card h-100 text-decoration-none";
  tarjeta.href = "cursos.html";
  cuerpo.className = "card-body";
  badge.className = claseEstado(estado);
  badge.textContent = t(estado);
  numero.className = "fs-2 fw-bold mb-0 mt-2";
  numero.textContent = cantidad;

  cuerpo.appendChild(badge);
  cuerpo.appendChild(numero);
  tarjeta.appendChild(cuerpo);
  columna.appendChild(tarjeta);
  return columna;
}
