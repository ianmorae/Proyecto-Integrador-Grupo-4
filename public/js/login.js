// Inicio de sesión del sistema.

let camposLogin = ["correoLogin", "contrasenaLogin"];

// Guarda los datos públicos del usuario y sus permisos, y abre el inicio.
function iniciarSesion(respuesta) {
  guardarSesion(respuesta.usuario);
  guardarPermisos(respuesta.permisos);
  window.location.href = "pages/inicio.html";
}

// Iniciar sesión con correo y contraseña.
async function ingresar(evento) {
  evento.preventDefault();
  ocultarMensaje("mensajeLogin");

  if (!validarFormulario(camposLogin)) {
    return;
  }

  let correo = document.getElementById("correoLogin").value.trim();
  let contrasena = document.getElementById("contrasenaLogin").value;

  try {
    let respuesta = await pedirApi("POST", "/sesiones/login", {
      correo,
      contrasena
    });

    iniciarSesion(respuesta);

  } catch (error) {
    mostrarMensaje("mensajeLogin", error.message, "error");
  }
}

// Iniciar sesión con Google.
async function ingresarConGoogle(respuestaGoogle) {
  ocultarMensaje("mensajeLogin");

  try {
    let respuesta = await pedirApi("POST", "/sesiones/google", {
      credential: respuestaGoogle.credential
    });

    iniciarSesion(respuesta);

  } catch (error) {
    mostrarMensaje("mensajeLogin", error.message, "error");
  }
}

// Oculta el botón de Google y la "o" que lo separa del formulario.
function ocultarGoogle() {
  document.getElementById("googleButtonContainer").classList.add("oculto");
  document.getElementById("separadorGoogle").classList.add("oculto");
}

// Espera a que termine de cargar el script de Google.
// Se carga con async, así que puede llegar después que login.js.
// Revisa cada 100 ms; si en 5 segundos no cargó, se rechaza para mostrar el mensaje.
function esperarScriptGoogle() {
  return new Promise(function (resolver, rechazar) {
    let intentos = 0;

    let revision = setInterval(function () {
      intentos++;

      if (window.google && window.google.accounts) {
        clearInterval(revision);
        resolver();
      } else if (intentos >= 50) {
        clearInterval(revision);
        rechazar(new Error(t("No se pudo cargar Google.")));
      }
    }, 100);
  });
}

// Configura el botón oficial de Google.
async function configurarGoogle() {
  let contenedor = document.getElementById("googleButtonContainer");

  try {
    let configuracion = await pedirApi(
      "GET",
      "/sesiones/configuracion-google"
    );

    if (!configuracion.clientId) {
      ocultarGoogle();
      return;
    }

    // Espera el script antes de usar window.google.
    await esperarScriptGoogle();

    window.google.accounts.id.initialize({
      client_id: configuracion.clientId,
      callback: ingresarConGoogle
    });

    window.google.accounts.id.renderButton(contenedor, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "rectangular",
      width: 350
    });

  } catch (error) {
    ocultarGoogle();

    // Si la API no responde, se muestra ese mensaje y no el de Google.
    if (error.message === t("No se pudo conectar con la API")) {
      mostrarMensaje("mensajeLogin", error.message, "error");
    } else {
      mostrarMensaje(
        "mensajeLogin",
        t("No se pudo configurar el inicio de sesión con Google."),
        "error"
      );
    }
  }
}

agregarEventosBlur(camposLogin);

document.getElementById("formLogin").addEventListener(
  "submit",
  ingresar
);

configurarGoogle();