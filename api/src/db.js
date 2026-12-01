// db.js: conecta la API con MongoDB por medio de Mongoose.
const mongoose = require('mongoose');

async function conectarDB() {
  // Evita que los datos recibidos se usen como operadores de MongoDB.
  mongoose.set('sanitizeFilter', true);

  await mongoose.connect(process.env.MONGODB_URI);
  console.log(`Conectado a MongoDB, base: ${mongoose.connection.name}`);
}

module.exports = conectarDB;
