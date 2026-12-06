// db.js: conecta la API con MongoDB por medio de Mongoose.
const dns = require('dns');
const mongoose = require('mongoose');
const { asegurarRoles } = require('./models/Rol');

// Si la red no deja resolver la dirección mongodb+srv de Atlas,
// en el .env se puede indicar otro DNS, por ejemplo DNS_SERVIDORES=8.8.8.8,1.1.1.1
if (process.env.DNS_SERVIDORES) {
  dns.setServers(process.env.DNS_SERVIDORES.split(',').map((servidor) => servidor.trim()));
}

async function conectarDB() {
  // Evita que los datos recibidos se usen como operadores de MongoDB.
  mongoose.set('sanitizeFilter', true);

  await mongoose.connect(process.env.MONGODB_URI);
  console.log(`Conectado a MongoDB, base: ${mongoose.connection.name}`);

  // La colección roles siempre tiene los cinco roles del sistema (RF-14).
  await asegurarRoles();
}

module.exports = conectarDB;
