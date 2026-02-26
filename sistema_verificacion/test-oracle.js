/**
 * Test para verificar la conexión a Oracle
 * Ejecuta con: node test-oracle.js
 */

const path = require('path');
const fs = require('fs');

const walletDir = path.join(__dirname, 'wallet');

console.log('🔍 Verificando configuración de Oracle...\n');

// 1. Verificar que el directorio wallet existe
console.log('1️⃣  Verificando carpeta wallet...');
if (fs.existsSync(walletDir)) {
  console.log(`   ✅ Carpeta encontrada: ${walletDir}\n`);
} else {
  console.error(`   ❌ Carpeta NO found: ${walletDir}\n`);
  process.exit(1);
}

// 2. Listar archivos en wallet
console.log('2️⃣  Archivos en wallet:');
const files = fs.readdirSync(walletDir);
files.forEach(file => {
  const fullPath = path.join(walletDir, file);
  const size = fs.statSync(fullPath).size;
  console.log(`   • ${file} (${size} bytes)`);
});
console.log();

// 3. Verificar tnsnames.ora
console.log('3️⃣  Verificando tnsnames.ora...');
const tnsPath = path.join(walletDir, 'tnsnames.ora');
if (fs.existsSync(tnsPath)) {
  console.log(`   ✅ Archivo encontrado\n`);
  console.log('   Servicios disponibles:\n');
  const tnsContent = fs.readFileSync(tnsPath, 'utf8');
  const lines = tnsContent.split('\n');
  lines.forEach(line => {
    if (line.includes(' = ')) {
      const serviceName = line.split(' = ')[0].trim();
      if (serviceName) {
        console.log(`      • ${serviceName}`);
      }
    }
  });
} else {
  console.error(`   ❌ NO encontrado: ${tnsPath}\n`);
}

// 4. Verificar variables de entorno
console.log('\n4️⃣  Variables de entorno:');
console.log(`   TNS_ADMIN = ${process.env.TNS_ADMIN || '(no configurada)'}`);

// 5. Verificar .env
console.log('\n5️⃣  Verificando archivo .env...');
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  console.log('   ✅ Archivo .env encontrado');
  require('dotenv').config();
  console.log(`   DB_USER = ${process.env.DB_USER}`);
  console.log(`   DB_SERVICE = ${process.env.DB_SERVICE}`);
  console.log(`   DB_PASSWORD = ${process.env.DB_PASSWORD ? '***' : '(vacía)'}`);
} else {
  console.error(`   ❌ NO encontrado: ${envPath}`);
  console.log('   Copia .env.example a .env y configura tus credenciales\n');
}

console.log('\n✅ Verificación completada.');
console.log('Si todo está en verde, ejecuta: npm start\n');
