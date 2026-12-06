// eventos.js: envía avisos a las páginas abiertas en el momento en que algo cambia (Lab 17).
// Usa Server-Sent Events (SSE): cada página abre una conexión que no se cierra,
// y la API escribe en ella un aviso cuando quiere.

// Las conexiones abiertas: la respuesta (res) de cada página, con el correo de su usuario.
const conexiones = new Map();

function agregar(res, correo) {
  conexiones.set(res, String(correo).toLowerCase());
}

function quitar(res) {
  conexiones.delete(res);
}

// Envía un aviso a las páginas abiertas de los usuarios indicados.
// correos: a quiénes avisar; tipo: el nombre del aviso; datos: un objeto que viaja como JSON.
function avisar(correos, tipo, datos) {
  const destinatarios = correos.map((correo) => String(correo).toLowerCase());
  const mensaje = `event: ${tipo}\ndata: ${JSON.stringify(datos)}\n\n`;

  conexiones.forEach((correo, res) => {
    if (destinatarios.includes(correo)) {
      res.write(mensaje);
    }
  });
}

module.exports = { agregar, quitar, avisar };
