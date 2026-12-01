// certificaciones.js: datos en memoria. Más adelante se reemplazan por MongoDB.
// casa: código de la casa certificadora a la que pertenece la certificación.
const certificaciones = [
  { _id: '1', codigo: 'CER-01', nombre: 'CCNA', casa: 10 },
  { _id: '2', codigo: 'CER-02', nombre: 'Azure Fundamentals', casa: 20 },
  { _id: '3', codigo: 'CER-03', nombre: 'Oracle Certified Associate', casa: 30 }
];

module.exports = certificaciones;
