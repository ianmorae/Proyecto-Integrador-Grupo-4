// importaciones.controller.js: importa registros de catálogo desde un archivo CSV (HU-12, RF-35).
// Cada fila se revisa con las reglas del catálogo. Las válidas se guardan juntas con insertMany
// y las inválidas se informan con su número de fila y su motivo, sin guardarse.
const Tematica = require('../models/Tematica');
const Metodologia = require('../models/Metodologia');
const AreaSfia = require('../models/AreaSfia');
const AreaCfia = require('../models/AreaCfia');
const NivelComplejidad = require('../models/NivelComplejidad');
const CasaCertificadora = require('../models/CasaCertificadora');
const Certificacion = require('../models/Certificacion');

// Compara textos sin importar mayúsculas y minúsculas.
const SIN_MAYUSCULAS = { locale: 'es', strength: 2 };

// Máximo de filas que se aceptan en un archivo.
const MAXIMO_FILAS = 500;

// Catálogos que se pueden importar: su modelo, sus columnas y cuáles son obligatorias.
// codigoAutomatico: el código lo asigna el sistema (el más alto más uno).
const CATALOGOS = {
  tematicas: {
    nombre: 'temáticas', modelo: Tematica, codigoAutomatico: true,
    columnas: ['nombre', 'descripcion'], obligatorias: ['nombre']
  },
  metodologias: {
    nombre: 'metodologías', modelo: Metodologia, codigoAutomatico: true,
    columnas: ['nombre', 'descripcion'], obligatorias: ['nombre', 'descripcion']
  },
  areasSfia: {
    nombre: 'áreas SFIA', modelo: AreaSfia, codigoAutomatico: true,
    columnas: ['nombre', 'descripcion'], obligatorias: ['nombre']
  },
  areasCfia: {
    nombre: 'áreas CFIA', modelo: AreaCfia, codigoAutomatico: true,
    columnas: ['nombre', 'descripcion'], obligatorias: ['nombre']
  },
  nivelesComplejidad: {
    nombre: 'niveles de complejidad', modelo: NivelComplejidad, codigoAutomatico: true,
    columnas: ['nombre', 'nivel', 'descripcion'], obligatorias: ['nombre', 'nivel', 'descripcion']
  },
  casasCertificadoras: {
    nombre: 'casas certificadoras', modelo: CasaCertificadora, codigoAutomatico: false,
    columnas: ['codigo', 'nombre'], obligatorias: ['codigo', 'nombre']
  },
  certificaciones: {
    nombre: 'certificaciones', modelo: Certificacion, codigoAutomatico: false,
    columnas: ['codigo', 'nombre', 'casa'], obligatorias: ['codigo', 'nombre', 'casa']
  }
};

// Separa una línea del CSV en sus valores. Acepta valores entre comillas con el separador
// adentro y comillas dobles escritas como "".
function separarLinea(linea, separador) {
  const valores = [];
  let actual = '';
  let entreComillas = false;

  for (let i = 0; i < linea.length; i++) {
    const caracter = linea[i];

    if (entreComillas) {
      if (caracter === '"' && linea[i + 1] === '"') {
        actual += '"';
        i++;
      } else if (caracter === '"') {
        entreComillas = false;
      } else {
        actual += caracter;
      }
    } else if (caracter === '"') {
      entreComillas = true;
    } else if (caracter === separador) {
      valores.push(actual.trim());
      actual = '';
    } else {
      actual += caracter;
    }
  }

  valores.push(actual.trim());
  return valores;
}

// Convierte el texto del CSV en encabezados y filas. Cada fila guarda su número de línea.
function leerCsv(contenido) {
  // Quita la marca BOM que agrega Excel al inicio del archivo.
  const lineas = contenido.replace(/^\uFEFF/, '').split(/\r?\n/);
  const primera = lineas[0] || '';

  // Excel en español guarda los CSV con punto y coma; los demás programas, con coma.
  const separador = primera.includes(';') && !primera.includes(',') ? ';' : ',';

  // Los títulos se comparan sin mayúsculas ni tildes: «Descripción» equivale a «descripcion».
  const encabezados = separarLinea(primera, separador).map(
    (titulo) => titulo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  );
  const filas = [];

  for (let i = 1; i < lineas.length; i++) {
    if (lineas[i].trim() !== '') {
      filas.push({ numero: i + 1, valores: separarLinea(lineas[i], separador) });
    }
  }

  return { encabezados, filas };
}

// El código es el más alto del catálogo más uno.
async function siguienteCodigo(modelo) {
  const ultimo = await modelo.findOne().sort({ codigo: -1 });
  return ultimo ? ultimo.codigo + 1 : 1;
}

// Revisa una fila. Devuelve el motivo del rechazo o null si es válida.
// vistos guarda los nombres y códigos de las filas anteriores del mismo archivo.
async function revisarFila(clave, catalogo, datos, vistos) {
  for (const columna of catalogo.obligatorias) {
    if (datos[columna] === '') {
      return 'Falta el valor de «' + columna + '»';
    }
  }

  // Las reglas de cada campo (por ejemplo, el nivel o el código entero) las revisa el esquema.
  // Solo se validan las columnas del CSV: el código automático todavía no se ha asignado.
  try {
    await new catalogo.modelo(datos).validate(catalogo.columnas);
  } catch (error) {
    const primerError = Object.values(error.errors || {})[0];

    if (!primerError) {
      return 'Datos no válidos';
    }

    // Por ejemplo, letras donde va un número.
    if (primerError.name === 'CastError') {
      return 'El valor de «' + primerError.path + '» no es válido';
    }
    return primerError.message;
  }

  const nombre = datos.nombre.toLowerCase();

  if (vistos.nombres.has(nombre)) {
    return 'El nombre está repetido dentro del archivo';
  }

  if (await catalogo.modelo.exists({ nombre: datos.nombre }).collation(SIN_MAYUSCULAS) !== null) {
    return 'Ya existe un registro con ese nombre';
  }

  if (!catalogo.codigoAutomatico) {
    const codigo = String(datos.codigo).toLowerCase();

    if (vistos.codigos.has(codigo)) {
      return 'El código está repetido dentro del archivo';
    }

    if (await catalogo.modelo.exists({ codigo: datos.codigo }).collation(SIN_MAYUSCULAS) !== null) {
      return 'Ya existe un registro con ese código';
    }
  }

  // Reglas propias de las certificaciones, iguales a las del formulario.
  if (clave === 'certificaciones') {
    if (nombre === 'no tiene') {
      return 'La opción «No tiene» ya está incluida';
    }

    if (await CasaCertificadora.exists({ codigo: Number(datos.casa) }) === null) {
      return 'La casa certificadora ' + datos.casa + ' no existe';
    }
  }

  // La fila es válida: se recuerdan su nombre y su código para revisar las siguientes.
  vistos.nombres.add(nombre);
  if (!catalogo.codigoAutomatico) {
    vistos.codigos.add(String(datos.codigo).toLowerCase());
  }
  return null;
}

// POST /api/v1/importaciones/:catalogo
async function importar(req, res) {
  const clave = req.params.catalogo;
  const catalogo = CATALOGOS[clave];

  if (!catalogo) {
    return res.status(404).json({ mensaje: 'Ese catálogo no se puede importar' });
  }

  // Si la petición llega sin cuerpo, se usa un objeto vacío para responder 400 y no 500.
  const { contenido } = req.body || {};

  if (typeof contenido !== 'string' || contenido.trim() === '') {
    return res.status(400).json({ mensaje: 'El archivo CSV está vacío' });
  }

  const { encabezados, filas } = leerCsv(contenido);

  // El archivo debe traer en su primera línea todas las columnas del catálogo.
  const faltantes = catalogo.columnas.filter((columna) => !encabezados.includes(columna));
  if (faltantes.length > 0) {
    return res.status(400).json({
      mensaje: 'Al archivo le faltan las columnas: ' + faltantes.join(', ') +
        '. La primera línea debe ser: ' + catalogo.columnas.join(',')
    });
  }

  if (filas.length === 0) {
    return res.status(400).json({ mensaje: 'El archivo no tiene filas para importar' });
  }

  if (filas.length > MAXIMO_FILAS) {
    return res.status(400).json({ mensaje: 'El archivo tiene más de ' + MAXIMO_FILAS + ' filas' });
  }

  const validas = [];
  const rechazadas = [];
  const vistos = { nombres: new Set(), codigos: new Set() };

  // 1. Revisa cada fila con las reglas del catálogo.
  for (const fila of filas) {
    const datos = {};
    catalogo.columnas.forEach((columna) => {
      datos[columna] = fila.valores[encabezados.indexOf(columna)] || '';
    });

    const motivo = await revisarFila(clave, catalogo, datos, vistos);

    if (motivo) {
      rechazadas.push({ fila: fila.numero, motivo });
    } else {
      validas.push(datos);
    }
  }

  // 2. Asigna el código a los catálogos que lo generan solos.
  if (catalogo.codigoAutomatico && validas.length > 0) {
    let codigo = await siguienteCodigo(catalogo.modelo);
    validas.forEach((datos) => {
      datos.codigo = codigo;
      codigo++;
    });
  }

  // 3. Guarda todas las filas válidas en una sola operación.
  if (validas.length > 0) {
    await catalogo.modelo.insertMany(validas);
  }

  const mensaje = 'Se cargaron ' + validas.length + ' ' + catalogo.nombre +
    (rechazadas.length > 0 ? ' y se rechazaron ' + rechazadas.length + ' filas.' : '.');

  res.status(validas.length > 0 ? 201 : 200).json({
    mensaje,
    cargados: validas.length,
    rechazadas
  });
}

module.exports = { importar };
