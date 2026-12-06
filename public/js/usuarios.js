// Gestión de usuarios (usuarios.html).

// ===== RF-05: Permisos para registrar usuarios =====
function verificarPermisoRegistro() {
  let usuarioActivo = obtenerSesion();

  return Boolean(usuarioActivo && usuarioActivo.rol === "Administrador");
}


// ===== RF-05: Lista de usuarios =====
/*Permite distinguir si se está registrando un usuario nuevo o modificando uno existente*/
let identificacionUsuarioEditando = "";

// _id del usuario que se edita (lo genera la API).
let idUsuarioEditando = "";

// Lista de usuarios que respondió la API.
let usuariosApi = [];


// Calcula la edad a partir de la fecha de nacimiento (aaaa-mm-dd).
function calcularEdad(fechaTexto) {
  if (!fechaTexto) {
    return "";
  }

  let fecha = new Date(fechaTexto + "T00:00:00");
  let hoy = new Date();
  let edad = hoy.getFullYear() - fecha.getFullYear();

  if (hoy.getMonth() < fecha.getMonth() ||
    (hoy.getMonth() === fecha.getMonth() && hoy.getDate() < fecha.getDate())) {
    edad--;
  }
  return edad;
}

// Agrega una celda con texto a la fila.
function agregarCelda(fila, texto) {
  let celda = document.createElement("td");
  celda.textContent = texto;
  fila.appendChild(celda);
}

// Pide la lista de usuarios a la API y la dibuja.
async function cargarUsuarios() {
  try {
    usuariosApi = await pedirApi("GET", "/usuarios");
  } catch (error) {
    usuariosApi = [];
    mostrarMensaje("mensajeListaUsuarios", t("No se pudieron cargar los usuarios."), "error");
  }
  dibujarUsuarios();
}

function dibujarUsuarios() {
  let tabla = document.getElementById("tablaUsuarios");

  if (tabla === null) {
    return;
  }

  let usuarios = usuariosApi;
  let texto = textoBusquedaUsuario();
  let encontrados = 0;

  tabla.innerHTML = "";

  for (let i = 0; i < usuarios.length; i++) {
    let usuario = usuarios[i];

    if (!coincideUsuario(usuario, texto)) {
      continue;
    }
    encontrados++;

    let fila = document.createElement("tr");
    let celdaAvatar = document.createElement("td");
    let avatar = document.createElement("img");
    let acciones = document.createElement("td");

    avatar.src = "../img/" + (usuario.imagen || "A1") + ".png";
    avatar.alt = t("Avatar de ") + usuario.nombre;
    avatar.className = "avatar-tabla";
    celdaAvatar.appendChild(avatar);
    fila.appendChild(celdaAvatar);

    agregarCelda(fila, usuario.nombre + " " + usuario.primerApellido + " " + usuario.segundoApellido);
    agregarCelda(fila, usuario.identificacion || "");
    agregarCelda(fila, usuario.correoInstitucional || "");
    agregarCelda(fila, usuario.celular || "");
    agregarCelda(fila, calcularEdad(usuario.fechaNacimiento));
    agregarCelda(fila, usuario.sexo || "");
    agregarCelda(fila, usuario.rol || "");
    agregarCelda(fila, usuario.estado);
    acciones.className = "acciones-usuario";

    let editar = document.createElement("button");
    editar.type = "button";
    editar.className = "btn btn-sm btn-outline-primary d-block w-100 mb-1 btn-accion";
    editar.textContent = t("Editar");

    editar.addEventListener("click", function () {
      editarUsuario(usuario._id);
    });

    let cambiarEstado = document.createElement("button");
    cambiarEstado.type = "button";
    cambiarEstado.className = "btn btn-sm btn-outline-primary d-block w-100 text-nowrap btn-accion";
    cambiarEstado.textContent = t("Cambiar estado");

    cambiarEstado.addEventListener("click", function () {
      cambiarEstadoUsuario(usuario._id);
    });

    acciones.appendChild(editar);
    acciones.appendChild(cambiarEstado);
    fila.appendChild(acciones);

    tabla.appendChild(fila);
  }

  let sinUsuarios = document.getElementById("sinUsuarios");

  if (sinUsuarios !== null) {
    sinUsuarios.classList.toggle("oculto", usuarios.length > 0);
  }

  mostrarSinResultadosUsuarios(usuarios.length, encontrados);
}

// ===== RF-14: Catálogo de roles =====
function obtenerRoles() {
  return ["Administrador", "Rectoría", "Vicerrectoría", "Director de Escuela", "Desarrollo Curricular"];
}

function cargarRoles() {
  let roles = obtenerRoles();
  let lista = document.getElementById("rolUsuario");

  for (let i = 0; i < roles.length; i++) {
    let opcion = document.createElement("option");
    opcion.value = roles[i];
    opcion.textContent = roles[i];
    lista.appendChild(opcion);
  }
}

function esRolValido(rol) {
  let roles = obtenerRoles();

  for (let i = 0; i < roles.length; i++) {
    if (roles[i] === rol) {
      return true;
    }
  }
  return false;
}

/* ===== RF-06: Registro de información del usuario ===== */

let formularioUsuario = document.getElementById("formUsuario");

if (formularioUsuario !== null) {
  if (!verificarPermisoRegistro()) {
    // Sin permiso se regresa al inicio, donde se muestra el aviso.
    window.location.href = "inicio.html?sinPermiso=1";
  } else {
    
    // Cargar la lista cuando se abre la página.
    cargarUsuarios();
    cargarRoles();

    // Botón para mostrar el formulario.
    document.getElementById("btnNuevoUsuario")
      .addEventListener("click", function () {
        formularioUsuario.classList.remove("oculto");
        ocultarMensaje("mensajeUsuario");
        ocultarMensaje("mensajeListaUsuarios");

        formularioUsuario.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      });

    // Botón para cancelar el registro.
    document.getElementById("btnCancelarUsuario")
      .addEventListener("click", function () {
        formularioUsuario.reset();

        document.getElementById("imagenUsuario").value = "";
        formularioUsuario.classList.add("oculto");

        ocultarMensaje("mensajeUsuario");

        document.getElementById("listaUsuarios")
          .scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
      });

    // Guardar el avatar elegido en el campo oculto.
    let opcionesAvatar = document.querySelectorAll(
      'input[name="avatarUsuario"]'
    );

    for (let i = 0; i < opcionesAvatar.length; i++) {
      opcionesAvatar[i].addEventListener("change", function () {
        document.getElementById("imagenUsuario").value =
          opcionesAvatar[i].value;
      });
    }

    // Calcula la edad a partir de la fecha de nacimiento.
    function actualizarEdad() {

      // Obtiene la fecha de nacimiento ingresada en el formulario.
      let fechaTexto = document.getElementById("fechaNacimiento").value;

      // Obtener el campo donde se mostrará la edad calculada.
      let campoEdad = document.getElementById("edadUsuario");

      // Comprueba si el usuario todavía no ha ingresado su fecha de nacimiento.
      if (fechaTexto === "") {

        // Deja vacío el campo de edad si no hay una fecha ingresada.
        campoEdad.value = "";
        return;
      }

      // Convierte la fecha ingresada en un objeto de tipo Date.
      // Se agrega la hora para evitar problemas al interpretar la fecha.
      let fecha = new Date(fechaTexto + "T00:00:00");

      // Obtiene la fecha actual del sistema.
      let hoy = new Date();

      // Calcula una edad inicial restando los años.
      let edad = hoy.getFullYear() - fecha.getFullYear();

      // Comprueba si la persona todavía no ha cumplido años este año.
      if (
        hoy.getMonth() < fecha.getMonth() ||
        (
          hoy.getMonth() === fecha.getMonth() &&
          hoy.getDate() < fecha.getDate()
        )
      ) {
        // Resta un año porque todavía no ha llegado su cumpleaños.
        edad--;
      }

      // Muestra la edad calculada en el campo correspondiente del formulario.
      campoEdad.value = edad;
    }

    // Detecta cuando el usuario cambia la fecha de nacimiento.
    // En ese momento, ejecuta la función para actualizar la edad automáticamente.
    document.getElementById("fechaNacimiento")
      .addEventListener("change", actualizarEdad);

    formularioUsuario.addEventListener("submit", async function (evento) {
      evento.preventDefault();

      let mensaje = document.getElementById("mensajeUsuario");
      mensaje.classList.add("oculto");
      mensaje.classList.remove("error", "valido");

      let nombre = document.getElementById("nombreUsuario").value.trim();
      let primerApellido = document.getElementById("primerApellidoUsuario").value.trim();
      let segundoApellido = document.getElementById("segundoApellidoUsuario").value.trim();
      let identificacion = document.getElementById("identificacionUsuario").value.trim();
      let fechaNacimiento = document.getElementById("fechaNacimiento").value;
      let sexo = document.getElementById("sexoUsuario").value;
      // RF-09: Obtener el avatar seleccionado por el usuario. Permite leer directamente la opción seleccionada entre A1 y A8.
      let avatarSeleccionado = document.querySelector('input[name="avatarUsuario"]:checked');
      let imagen = avatarSeleccionado ? avatarSeleccionado.value: "";

      // Mantener actualizado el campo oculto del formulario.
      document.getElementById("imagenUsuario").value = imagen;
      let correoInstitucional = document.getElementById("correoInstitucional").value.trim();
      let correoPersonal = document.getElementById("correoPersonal").value.trim();
      let celular = document.getElementById("celularUsuario").value.trim();
      let rol = document.getElementById("rolUsuario").value;
      let contrasena = document.getElementById("contrasenaUsuario").value;

      function mostrarErrorUsuario(texto) {
        mensaje.textContent = texto;
        mensaje.classList.remove("oculto", "valido");
        mensaje.classList.add("error");
      }

      // Validar los campos obligatorios. La contraseña solo se valida al registrar.
      if (!validarFormulario(camposDelFormulario())) {
        return;
      }

      // RF-09: Validar que el avatar seleccionado sea uno de los permitidos.
      const avataresPermitidos = ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8","A9", "A10"];

      if (!avataresPermitidos.includes(imagen)) {
        mostrarErrorUsuario(t("Selecciona una imagen de perfil válida."));
        return;
      }

      // RF-14: El rol debe ser uno del catálogo de roles.
      if (!esRolValido(rol)) {
        mostrarErrorUsuario(t("Selecciona un rol válido."));
        return;
      }

      // Usuarios que respondió la API.
      let usuarios = usuariosApi;

      // Evitar identificaciones y correos institucionales duplicados.
      let duplicado = usuarios.some(function (usuario) {
        return usuario.identificacion !== identificacionUsuarioEditando && (
          usuario.identificacion === identificacion ||
          (
            usuario.correoInstitucional &&usuario.correoInstitucional.toLowerCase() ===
              correoInstitucional.toLowerCase()
          )
        );
      });

      if (duplicado) {
        mostrarErrorUsuario(t("Ya existe un usuario con esa identificación o correo institucional."));
        return;
      }

      // RF-15: Rectoría, Vicerrectoría y Administrador solo los puede tener un usuario.
      if (rolOcupado(rol)) {
        mostrarError(document.getElementById("rolUsuario"), t("Ya existe un usuario con el rol ") + rol + ".");
        mostrarErrorUsuario(t("Ya existe un usuario con el rol ") + rol + ".");
        return;
      }

      // Crear el objeto del nuevo usuario.
      let nuevoUsuario = {
        nombre: nombre,
        primerApellido: primerApellido,
        segundoApellido: segundoApellido,
        // Se guardan también juntos porque el perfil y las escuelas muestran "apellidos".
        apellidos: primerApellido + " " + segundoApellido,
        identificacion: identificacion,
        fechaNacimiento: fechaNacimiento,
        edad: calcularEdad(fechaNacimiento),
        sexo: sexo,
        imagen: imagen,
        correoInstitucional: correoInstitucional,
        correoPersonal: correoPersonal,
        celular: celular,
        rol: rol
      };

      // La contraseña solo se envía al registrar. La API guarda su hash con bcrypt.
      if (idUsuarioEditando === "") {
        nuevoUsuario.contrasena = contrasena;
      }

      
      // Guardar el usuario en la API: PUT si se edita, POST si es nuevo.
      let textoMensaje;

      try {
        let resultado;

        if (idUsuarioEditando !== "") {
          resultado = await pedirApi("PUT", "/usuarios/" + idUsuarioEditando, nuevoUsuario);
          actualizarSesionUsuario(buscarUsuarioApi(idUsuarioEditando), nuevoUsuario);
        } else {
          resultado = await pedirApi("POST", "/usuarios", nuevoUsuario);
        }
        textoMensaje = resultado.mensaje;
      } catch (error) {
        // La API respondió con un error, o no respondió.
        mostrarErrorUsuario(error.message);
        return;
      }

      // Actualizar la lista de usuarios.
      cargarUsuarios();

      // Limpiar y ocultar el formulario.
      formularioUsuario.reset();
      document.getElementById("imagenUsuario").value = "";
      formularioUsuario.classList.add("oculto");
      limpiarEdicionUsuario();

      // Mostrar el mensaje en la lista.
      mostrarMensaje(
        "mensajeListaUsuarios",
        textoMensaje,
        "valido"
      );

      // Regresar visualmente a la lista.
      document.getElementById("listaUsuarios")
        .scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

    });
  }
}


// Busca un usuario en la lista que respondió la API.
function buscarUsuarioApi(id) {
  for (let i = 0; i < usuariosApi.length; i++) {
    if (usuariosApi[i]._id === id) {
      return usuariosApi[i];
    }
  }
  return null;
}

// Activa o desactiva un usuario. Un usuario inactivo no puede iniciar sesión.
async function cambiarEstadoUsuario(id) {
  let sesion = obtenerSesion();
  let usuario = buscarUsuarioApi(id);

  if (usuario.correoInstitucional.toLowerCase() === sesion.correo.toLowerCase()) {
    mostrarMensaje("mensajeListaUsuarios", t("No puedes cambiar el estado de tu propio usuario."), "error");
    return;
  }

  let estado = usuario.estado === "Inactivo" ? "Activo" : "Inactivo";

  try {
    let resultado = await pedirApi("PATCH", "/usuarios/" + id + "/estado", { estado: estado });
    mostrarMensaje("mensajeListaUsuarios", resultado.mensaje, "valido");
    cargarUsuarios();
  } catch (error) {
    mostrarMensaje("mensajeListaUsuarios", error.message, "error");
  }
}

// Muestra u oculta los campos de contraseña (solo se usan al registrar).
function mostrarCamposContrasena(mostrar) {
  let grupos = ["grupoContrasena", "grupoConfirmarContrasena"];

  for (let i = 0; i < grupos.length; i++) {
    if (mostrar) {
      document.getElementById(grupos[i]).classList.remove("oculto");
    } else {
      document.getElementById(grupos[i]).classList.add("oculto");
    }
  }
}

// Campos que se validan: al editar no se incluye la contraseña.
function camposDelFormulario() {
  if (idUsuarioEditando !== "") {
    return camposUsuario;
  }
  return camposUsuario.concat(camposContrasena);
}

function limpiarEdicionUsuario() {
  identificacionUsuarioEditando = "";
  idUsuarioEditando = "";
  mostrarCamposContrasena(true);
  limpiarEstadosUsuario();
  formularioUsuario.reset();
  document.getElementById("imagenUsuario").value = "";
  document.getElementById("identificacionUsuario").readOnly = false;
}

// Carga en el formulario los datos del usuario que responde la API.
async function editarUsuario(id) {
  let sesion = obtenerSesion();

  if (sesion === null || sesion.rol !== "Administrador") {
    mostrarMensaje("mensajeListaUsuarios", t("Solo el administrador puede editar usuarios."), "error");
    return;
  }

  let usuario;

  try {
    usuario = await pedirApi("GET", "/usuarios/" + id);
  } catch (error) {
    mostrarMensaje("mensajeListaUsuarios", error.message, "error");
    return;
  }

  limpiarEdicionUsuario();
  identificacionUsuarioEditando = usuario.identificacion;
  idUsuarioEditando = usuario._id;

  document.getElementById("nombreUsuario").value = usuario.nombre;
  document.getElementById("primerApellidoUsuario").value = usuario.primerApellido;
  document.getElementById("segundoApellidoUsuario").value = usuario.segundoApellido;
  document.getElementById("identificacionUsuario").value = usuario.identificacion;
  document.getElementById("identificacionUsuario").readOnly = true;
  document.getElementById("fechaNacimiento").value = usuario.fechaNacimiento || "";
  document.getElementById("sexoUsuario").value = usuario.sexo || "";
  document.getElementById("correoInstitucional").value = usuario.correoInstitucional || "";
  document.getElementById("correoPersonal").value = usuario.correoPersonal || "";
  document.getElementById("celularUsuario").value = usuario.celular || "";
  document.getElementById("rolUsuario").value = usuario.rol || "";
  // Al editar no se pide la contraseña: el administrador no la conoce ni la cambia.
  mostrarCamposContrasena(false);
  document.getElementById("imagenUsuario").value = usuario.imagen || "";

  let opcionesAvatar = document.querySelectorAll('input[name="avatarUsuario"]');

  for (let i = 0; i < opcionesAvatar.length; i++) {
    opcionesAvatar[i].checked = opcionesAvatar[i].value === usuario.imagen;
  }

  document.getElementById("fechaNacimiento").dispatchEvent(new Event("change"));

  ocultarMensaje("mensajeUsuario");
  ocultarMensaje("mensajeListaUsuarios");
  formularioUsuario.classList.remove("oculto");
  formularioUsuario.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

if (formularioUsuario !== null) {
  document.getElementById("btnNuevoUsuario").addEventListener("click", limpiarEdicionUsuario);
  document.getElementById("btnCancelarUsuario").addEventListener("click", limpiarEdicionUsuario);
}

function actualizarSesionUsuario(anterior, editado) {
  let sesion = obtenerSesion();

  if (sesion !== null && sesion.correo.toLowerCase() === anterior.correoInstitucional.toLowerCase()) {
    guardarSesion({
      id: sesion.id,
      nombre: editado.nombre,
      apellidos: editado.apellidos,
      correo: editado.correoInstitucional,
      rol: editado.rol,
      imagen: editado.imagen || "A1"
    });
  }
}

function rolOcupado(rol) {
  if (rol !== "Administrador" && rol !== "Rectoría" && rol !== "Vicerrectoría") {
    return false;
  }

  let usuarios = usuariosApi;

  for (let i = 0; i < usuarios.length; i++) {
    if (usuarios[i].identificacion !== identificacionUsuarioEditando && usuarios[i].rol === rol) {
      return true;
    }
  }
  return false;
}

let camposUsuario = [
  "nombreUsuario",
  "primerApellidoUsuario",
  "segundoApellidoUsuario",
  "identificacionUsuario",
  "correoInstitucional",
  "celularUsuario",
  "correoPersonal",
  "fechaNacimiento",
  "rolUsuario",
  "sexoUsuario"
];

// Campos de contraseña: solo se usan al registrar un usuario.
let camposContrasena = ["contrasenaUsuario", "confirmarContrasena"];

function limpiarEstadosUsuario() {
  let campos = camposUsuario.concat(camposContrasena);

  for (let i = 0; i < campos.length; i++) {
    quitarEstadoCampo(document.getElementById(campos[i]));
  }
}

if (formularioUsuario !== null) {
  agregarEventosBlur(camposUsuario.concat(camposContrasena));
}

function textoBusquedaUsuario() {
  let campo = document.getElementById("buscarUsuario");

  if (campo === null) {
    return "";
  }
  return campo.value.trim().toLowerCase();
}

function coincideUsuario(usuario, texto) {
  let identificacion = (usuario.identificacion || "").toLowerCase();
  let nombre = (usuario.nombre || "").toLowerCase();
  let apellidos = (usuario.primerApellido + " " + usuario.segundoApellido).toLowerCase();
  let correo = (usuario.correoInstitucional || "").toLowerCase();

  return identificacion.includes(texto) || nombre.includes(texto) || apellidos.includes(texto) || correo.includes(texto);
}

function mostrarSinResultadosUsuarios(total, encontrados) {
  let aviso = document.getElementById("sinResultadosUsuarios");

  if (aviso === null) {
    return;
  }

  if (total > 0 && encontrados === 0) {
    aviso.classList.remove("oculto");
  } else {
    aviso.classList.add("oculto");
  }
}

if (document.getElementById("buscarUsuario") !== null && formularioUsuario !== null) {
  document.getElementById("buscarUsuario").addEventListener("input", dibujarUsuarios);
}
