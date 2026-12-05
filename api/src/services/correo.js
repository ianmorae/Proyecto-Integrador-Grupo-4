// correo.js: envía por correo las notificaciones de los cursos, en HTML y con el logo (HU-17).
// Usa una cuenta de Gmail con contraseña de aplicación, configurada en el .env.
const path = require('path');
const nodemailer = require('nodemailer');

// Logo de la universidad que se adjunta dentro del correo.
const LOGO = path.join(__dirname, '..', '..', '..', 'public', 'img', 'logo.png');

// Mientras el proyecto use usuarios de prueba, los correos solo se envían a CORREO_PRUEBAS,
// para no escribirle a personas reales con las direcciones de los datos de ejemplo.
function correoConfigurado() {
  return Boolean(
    process.env.CORREO_USUARIO &&
    process.env.CORREO_CONTRASENA &&
    process.env.CORREO_PRUEBAS
  );
}

// El transporte se crea solo la primera vez que se necesita.
let transporte = null;

function obtenerTransporte() {
  if (!transporte) {
    transporte = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.CORREO_USUARIO,
        pass: process.env.CORREO_CONTRASENA
      }
    });
  }
  return transporte;
}

// Evita que el mensaje se interprete como HTML.
function escaparHtml(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Arma el correo con los colores institucionales y un botón para abrir el curso.
function plantilla(mensaje, enlace) {
  return `
<div style="background-color:#F4F6F8;padding:24px;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" style="max-width:560px;margin:0 auto;background-color:#FFFFFF;border-radius:8px;border-collapse:collapse;">
    <tr>
      <td style="background-color:#01469A;padding:16px 24px;border-radius:8px 8px 0 0;">
        <img src="cid:logo" alt="Universidad CENFOTEC" height="40" style="background-color:#FFFFFF;padding:4px 8px;border-radius:4px;">
      </td>
    </tr>
    <tr>
      <td style="padding:24px;color:#333333;font-size:15px;line-height:1.5;">
        <h1 style="color:#01469A;font-size:20px;margin:0 0 12px;">Sistema de Gestión Curricular</h1>
        <p style="margin:0 0 20px;">${escaparHtml(mensaje)}</p>
        <a href="${enlace}" style="display:inline-block;background-color:#0169E9;color:#FFFFFF;text-decoration:none;padding:10px 20px;border-radius:6px;">Ver el curso</a>
      </td>
    </tr>
    <tr>
      <td style="padding:12px 24px;color:#666666;font-size:12px;border-top:1px solid #E0E0E0;">
        © 2026 Universidad CENFOTEC · Este es un correo automático, no lo responda.
      </td>
    </tr>
  </table>
</div>`;
}

// Envía la notificación por correo. Si no hay configuración, no hace nada.
async function enviarCorreo(mensaje, curso) {
  if (!correoConfigurado()) {
    return;
  }

  const origen = process.env.ORIGEN_FRONTEND || 'http://localhost:3000';
  const enlace = origen + '/pages/curso-detalle.html?id=' + encodeURIComponent(String(curso._id));

  await obtenerTransporte().sendMail({
    from: '"Sistema de Gestión Curricular" <' + process.env.CORREO_USUARIO + '>',
    to: process.env.CORREO_PRUEBAS,
    subject: 'Notificación: ' + curso.nombreOficial,
    text: mensaje + '\n\nVer el curso: ' + enlace,
    html: plantilla(mensaje, enlace),
    attachments: [{ filename: 'logo.png', path: LOGO, cid: 'logo' }]
  });
}

module.exports = { enviarCorreo };
