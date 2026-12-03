// gemini.js: se comunica con la API de Google Gemini (HU-21).
const { GoogleGenAI } = require('@google/genai');

// El cliente usa la clave del .env. La clave nunca va en el frontend.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Las instrucciones le dicen a Gemini qué papel cumple y cómo responder.
const INSTRUCCIONES = [
  'Usted redacta y mejora textos de cursos universitarios, escritos en español.',
  'Corrija la ortografía, la gramática y la puntuación, y haga el texto más claro y formal.',
  'Conserve el significado y los datos del original. No invente información.',
  'Responda solo con el texto propuesto, sin comillas, títulos ni explicaciones.'
].join(' ');

// Pide a Gemini una propuesta de texto.
//   texto:    lo que escribió la persona
//   contexto: qué es el texto, por ejemplo 'la descripción corta de un curso'
//   maximo:   el límite de caracteres del campo
async function proponerTexto(texto, contexto, maximo) {
  const entrada = `Este texto es ${contexto}. La propuesta debe tener como máximo ${maximo} caracteres:\n\n${texto}`;

  const respuesta = await ai.interactions.create({
    model: process.env.GEMINI_MODELO,
    system_instruction: INSTRUCCIONES,
    input: entrada,
    store: false
  });

  if (!respuesta.output_text) {
    throw new Error('Gemini no respondió ningún texto');
  }

  return respuesta.output_text.trim();
}

module.exports = { proponerTexto };
