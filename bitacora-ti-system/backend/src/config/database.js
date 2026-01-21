// =====================================================
// CONFIGURACIÓN DE BASE DE DATOS - MySQL Pool
// =====================================================
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Crear pool de conexiones
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'bitacora_ti',
  
  // Configuración del pool
  waitForConnections: true,
  connectionLimit: parseInt(process.env.DB_POOL_MAX) || 10,
  queueLimit: 0,
  
  // Configuración adicional
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  
  // Manejo de fechas
  dateStrings: true,
  timezone: '-05:00', // Colombia timezone
  
  // Charset
  charset: 'utf8mb4'
});

// Verificar conexión al iniciar
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Conexión a MySQL establecida correctamente');
    console.log(`   📍 Host: ${process.env.DB_HOST}:${process.env.DB_PORT}`);
    console.log(`   📁 Base de datos: ${process.env.DB_NAME}`);
    connection.release();
    return true;
  } catch (error) {
    console.error('❌ Error al conectar con MySQL:', error.message);
    return false;
  }
};

// Ejecutar query con manejo de errores
const query = async (sql, params = []) => {
  try {
    const [results] = await pool.execute(sql, params);
    return results;
  } catch (error) {
    console.error('Error en query:', error.message);
    console.error('SQL:', sql);
    console.error('Params:', params);
    throw error;
  }
};

// Ejecutar transacción
const transaction = async (callback) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// Cerrar pool (para cleanup)
const closePool = async () => {
  await pool.end();
  console.log('🔒 Pool de conexiones MySQL cerrado');
};

export {
  pool,
  query,
  transaction,
  testConnection,
  closePool
};

export default pool;
