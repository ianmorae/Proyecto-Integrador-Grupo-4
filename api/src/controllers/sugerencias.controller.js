// sugerencias.controller.js: recibe un texto del curso y responde una propuesta de Gemini (HU-21).
const { proponerTexto } = require('../services/gemini');

// Límite de caracteres que se aceptan y que puede tener una propuesta.
const LARGO_MAXIMO = 2000;

// Recorta un texto al máximo de caracteres sin cortar una palabra a la mitad.
function recortar(texto, maximo) {
  if (texto.length <= maximo) {
    return texto;
  }

  const corte = texto.slice(0, maximo);
  const ultimoEspacio = corte.lastIndexOf(' ');

  return (ultimoEspacio > 0 ? corte.slice(0, ultimoEspacio) : corte).trim();
}

// POST /api/v1/sugerencias
async function sugerir(req, res) {
  // Si la petición llega sin cuerpo, se usa un objeto vacío para responder 400 y no 500.
  const datos = req.body || {};
  const { texto, contexto } = datos;

  // 1. Revisa los datos antes de gastar una consulta a Gemini.
  if (typeof texto !== 'string' || texto.trim() === '') {
    return res.status(400).json({ mensaje: 'Escriba un texto antes de pedir una propuesta.' });
  }

  if (texto.length > LARGO_MAXIMO) {
    return res.status(400).json({
      mensaje: `El texto es muy largo: el máximo es ${LARGO_MAXIMO} caracteres.`
    });
  }

  // El límite del campo: si no llega o no es válido, se usa el máximo general.
  let maximo = Number(datos.maximo);
  if (!Number.isInteger(maximo) || maximo < 1 || maximo > LARGO_MAXIMO) {
    maximo = LARGO_MAXIMO;
  }

  const descripcion = typeof contexto === 'string' && contexto.trim() !== ''
    ? contexto.trim()
    : 'un texto de un curso';

  // 2. Pide la propuesta. Gemini es otro servidor: puede fallar.
  try {
    const propuesta = await proponerTexto(texto, descripcion, maximo);

    // HU-21: la propuesta nunca supera el límite de caracteres del campo.
    res.json({ sugerencia: recortar(propuesta, maximo) });
  } catch (error) {
    console.error('Error de Gemini:', error.message);

    if (error.status === 429) {
      return res.status(429).json({
        mensaje: 'Se alcanzó el límite de consultas a Gemini. Espere un minuto.'
      });
    }

    res.status(502).json({ mensaje: 'No fue posible obtener la propuesta de IA.' });
  }
}

module.exports = { sugerir };
