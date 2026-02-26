/**
 * SP Scan Pesado - Server Oracle Cloud
 * Conecta a base de datos Oracle Autonomous Database usando Wallet
 */

require('dotenv').config(); // Cargar variables de .env
const express = require('express');
const oracledb = require('oracledb');
const path = require('path');
const fs = require('fs');

const app = express();

// ════════════════════════════════════════════════════════════════
// CONFIGURACIÓN ORACLE
// ════════════════════════════════════════════════════════════════

const walletDir = path.join(__dirname, 'wallet');

// ⚠️ ESTABLECER TNS_ADMIN COMO VARIABLE DE ENTORNO (crucial para oracledb)
process.env.TNS_ADMIN = walletDir;

console.log(`📁 TNS_ADMIN configurado en: ${walletDir}`);

// Verificar que el wallet existe
if (!fs.existsSync(walletDir)) {
  console.error(`❌ ERROR: La carpeta wallet no existe en ${walletDir}`);
  process.exit(1);
}

const walletFiles = fs.readdirSync(walletDir);
console.log(`📦 Archivos en wallet: ${walletFiles.join(', ')}`);

// Leer credenciales desde .env (o valores por defecto)
const DB_USER = process.env.DB_USER || 'ADMIN';
const DB_PASSWORD = process.env.DB_PASSWORD || 'TuContraseña123!';
const DB_SERVICE = process.env.DB_SERVICE || 'y0ac2xszir01eo8h_high';
const WALLET_PASSWORD = process.env.WALLET_PASSWORD || '';

console.log(`🔐 Conectando como: ${DB_USER} al servicio: ${DB_SERVICE}`);

// Configuración simplificada (TNS_ADMIN ya está seteado como env var)
const dbConfig = {
  user: DB_USER,
  password: DB_PASSWORD,
  connectString: DB_SERVICE
};

// Inicializar cliente Oracle
// Nota: oracledb buscará tnsnames.ora en TNS_ADMIN (ya seteado arriba)
try {
  // Intentar inicializar sin InstantClient si está disponible en el sistema
  // Si no, oracledb usará el InstantClient bundled
  console.log('✓ Usando cliente Oracle nativo del sistema');
} catch (err) {
  console.log('ℹ️  Nota: Asegúrate de tener InstantClient instalado o configurado');
}

// Pool de conexiones
let pool;

// ════════════════════════════════════════════════════════════════
// MIDDLEWARE
// ════════════════════════════════════════════════════════════════

app.use(express.json());
app.use(express.static(__dirname)); // Sirve archivos HTML/CSS/JS

// ════════════════════════════════════════════════════════════════
// INICIALIZACIÓN DEL POOL DE CONEXIONES
// ════════════════════════════════════════════════════════════════

async function initPool() {
  try {
    console.log('🔄 Conectando a Oracle Cloud...');
    console.log(`   Usuario: ${DB_USER}`);
    console.log(`   Servicio: ${DB_SERVICE}`);
    console.log(`   Wallet dir: ${walletDir}`);
    
    pool = await oracledb.createPool({
      ...dbConfig,
      poolMin: 2,
      poolMax: 10,
      poolIncrement: 2
    });
    console.log('✅ Pool de conexiones creado exitosamente');
  } catch (err) {
    console.error('❌ Error conectando a Oracle:', err.message);
    console.error('💡 Soluciones:');
    console.error('   1. Verifica que TNS_ADMIN apunta a la carpeta del wallet');
    console.error('   2. Verifica que tnsnames.ora existe en:', walletDir);
    console.error('   3. Verifica credenciales en .env (DB_USER, DB_PASSWORD, DB_SERVICE)');
    console.error('   4. Verifica que Oracle Cloud es accesible desde tu red');
    process.exit(1);
  }
}

// ════════════════════════════════════════════════════════════════
// ENDPOINTS DE AUTENTICACIÓN
// ════════════════════════════════════════════════════════════════

/**
 * POST /api/login
 * Valida usuario y contraseña contra tabla de usuarios
 */
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  let conn;

  try {
    conn = await pool.getConnection();

    // Ajuste a la estructura real de la tabla de usuarios en tu BD
    // según la captura: ID_USUARIO, NOMBRE_USUARIC, EMAIL, CONTRASENA, TIPO_USUARIO, ACTIVO
    const result = await conn.execute(
      `SELECT id_usuario, nombre_usuariC AS nombre, email, tipo_usuario AS rol
         FROM usuarios
        WHERE LOWER(email) = LOWER(:email)
          AND contrasena = :password
          AND activo = 1`,
      { email, password },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const user = result.rows[0];
    console.log(`✅ Login exitoso: ${user.NOMBRE} (${user.ROL})`);
    
    res.json({
      id: user.ID_USUARIO,
      nombre: user.NOMBRE,
      rol: user.ROL,
      correo: user.EMAIL
    });
  } catch (err) {
    console.error('❌ Error en login:', err);
    // enviar detalle al cliente para diagnósticos
    res.status(500).json({ error: 'Error en login', detail: err.message });
  } finally {
    if (conn) await conn.close();
  }
});

// ════════════════════════════════════════════════════════════════
// ENDPOINTS DE CLIENTES
// ════════════════════════════════════════════════════════════════

/**
 * GET /api/clientes
 * Lista todos los clientes
 */
app.get('/api/clientes', async (req, res) => {
  let conn;

  try {
    conn = await pool.getConnection();

    const result = await conn.execute(
      `SELECT id, razon_social, rfc, correo, telefono
         FROM clientes
        WHERE activo = 1
        ORDER BY razon_social`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json(result.rows);
  } catch (err) {
    console.error('❌ Error en GET /api/clientes:', err.message);
    res.status(500).json({ error: 'Error al obtener clientes' });
  } finally {
    if (conn) await conn.close();
  }
});

// ════════════════════════════════════════════════════════════════
// ENDPOINTS DE USUARIOS
// ════════════════════════════════════════════════════════════════

/**
 * GET /api/usuarios
 * Lista todos los usuarios
 */
app.get('/api/usuarios', async (req, res) => {
  let conn;

  try {
    conn = await pool.getConnection();

    const result = await conn.execute(
      `SELECT id, nombre, correo, rol, activo
         FROM usuarios
        ORDER BY nombre`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json(result.rows);
  } catch (err) {
    console.error('❌ Error en GET /api/usuarios:', err.message);
    res.status(500).json({ error: 'Error al obtener usuarios' });
  } finally {
    if (conn) await conn.close();
  }
});

// ════════════════════════════════════════════════════════════════
// ENDPOINTS DE INSPECCIONES / VERIFICACIONES
// ════════════════════════════════════════════════════════════════

/**
 * GET /api/verificaciones
 * Lista las inspecciones recientes (últimas 10)
 */
app.get('/api/verificaciones', async (req, res) => {
  let conn;

  try {
    conn = await pool.getConnection();

    const result = await conn.execute(
      `SELECT id, folio, unidad, tecnico, fecha, resultado
         FROM verificaciones
        ORDER BY fecha DESC
        FETCH FIRST 10 ROWS ONLY`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    res.json(result.rows);
  } catch (err) {
    console.error('❌ Error en GET /api/verificaciones:', err.message);
    res.status(500).json({ error: 'Error al obtener verificaciones' });
  } finally {
    if (conn) await conn.close();
  }
});

// ════════════════════════════════════════════════════════════════
// ENDPOINTS DE STATS/DASHBOARD
// ════════════════════════════════════════════════════════════════

/**
 * GET /api/stats
 * Retorna estadísticas para el dashboard
 */
app.get('/api/stats', async (req, res) => {
  let conn;

  try {
    conn = await pool.getConnection();

    // Contar clientes
    const clientesResult = await conn.execute(
      `SELECT COUNT(*) as count FROM clientes WHERE activo = 1`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    const clientes = clientesResult.rows[0].COUNT;

    // Contar vehículos
    const vehiculosResult = await conn.execute(
      `SELECT COUNT(*) as count FROM vehiculos WHERE activo = 1`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    const vehiculos = vehiculosResult.rows[0].COUNT;

    // Contar notas activas
    const notasResult = await conn.execute(
      `SELECT COUNT(*) as count FROM notas WHERE estado = 'activa'`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    const notas = notasResult.rows[0].COUNT;

    // Contar verificaciones
    const verificacionesResult = await conn.execute(
      `SELECT COUNT(*) as count FROM verificaciones`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    const verificaciones = verificacionesResult.rows[0].COUNT;

    res.json({
      clientes,
      vehiculos,
      notas,
      verificaciones
    });
  } catch (err) {
    console.error('❌ Error en GET /api/stats:', err.message);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  } finally {
    if (conn) await conn.close();
  }
});

// ════════════════════════════════════════════════════════════════
// MANEJO DE ERRORES
// ════════════════════════════════════════════════════════════════

app.use((err, req, res, next) => {
  console.error('⚠️  Error no capturado:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// ════════════════════════════════════════════════════════════════
// INICIAR SERVIDOR
// ════════════════════════════════════════════════════════════════

const PORT = process.env.PORT || 3000;

async function start() {
  await initPool();
  
  const server = app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════╗
║  SP Scan Pesado - Sistema de Verificación ║
║  🚀 Servidor corriendo en puerto ${PORT}         │
║  📍 http://localhost:${PORT}                 │
╚════════════════════════════════════════════╝
    `);
  });

  server.on('error', err => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Puerto ${PORT} ocupado. Cambia el valor PORT en .env o cierra la otra instancia.`);
      process.exit(1);
    } else {
      console.error('❌ Error del servidor:', err);
      process.exit(1);
    }
  });
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n📛 Cerrando...');
  if (pool) {
    await pool.close();
  }
  process.exit(0);
});

start().catch(err => {
  console.error('❌ Error al iniciar:', err);
  process.exit(1);
});
