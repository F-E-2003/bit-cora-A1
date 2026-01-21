// =====================================================
// ENTRY POINT - SERVIDOR NODE.JS
// Sistema de Bitácora TI
// =====================================================
import dotenv from 'dotenv';
import app from './app.js';
import { testConnection, closePool } from './config/database.js';

// Cargar variables de entorno
dotenv.config();

// Configuración
const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0';

// =====================================================
// INICIAR SERVIDOR
// =====================================================
const startServer = async () => {
  try {
    // Banner
    console.log('\n');
    console.log('╔═══════════════════════════════════════════════════════╗');
    console.log('║                                                       ║');
    console.log('║         🖥️  SISTEMA DE BITÁCORA TI                   ║');
    console.log('║              API REST v1.0.0                          ║');
    console.log('║                                                       ║');
    console.log('╚═══════════════════════════════════════════════════════╝');
    console.log('\n');

    // Verificar conexión a base de datos
    console.log('🔄 Verificando conexión a base de datos...');
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
      console.error('❌ No se pudo conectar a la base de datos');
      console.error('   Verifica que XAMPP MySQL esté corriendo');
      process.exit(1);
    }

    // Iniciar servidor HTTP
    const server = app.listen(PORT, HOST, () => {
      console.log('\n');
      console.log('🚀 Servidor iniciado exitosamente!');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`   🌐 URL Local:    http://localhost:${PORT}`);
      console.log(`   🌐 URL Red:      http://${HOST}:${PORT}`);
      console.log(`   📡 API Base:     http://localhost:${PORT}/api`);
      console.log(`   💚 Health:       http://localhost:${PORT}/api/health`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`   📊 Dashboard:    GET /api/dashboard`);
      console.log(`   📝 Soportes:     GET/POST /api/soportes`);
      console.log(`   👥 Usuarios:     GET/POST /api/usuarios`);
      console.log(`   🏢 Áreas:        GET/POST /api/areas`);
      console.log(`   📊 Reportes:     GET /api/reportes/excel`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`   🕐 Iniciado:     ${new Date().toLocaleString('es-CO')}`);
      console.log(`   🔧 Entorno:      ${process.env.NODE_ENV || 'development'}`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    });

    // =====================================================
    // MANEJO DE SHUTDOWN GRACEFUL
    // =====================================================
    const gracefulShutdown = async (signal) => {
      console.log(`\n⚠️ Señal ${signal} recibida. Cerrando servidor...`);
      
      server.close(async () => {
        console.log('🔌 Servidor HTTP cerrado');
        
        try {
          await closePool();
          console.log('✅ Shutdown completado exitosamente');
          process.exit(0);
        } catch (err) {
          console.error('❌ Error durante shutdown:', err);
          process.exit(1);
        }
      });

      // Forzar cierre después de 10 segundos
      setTimeout(() => {
        console.error('⏰ Timeout de shutdown. Forzando cierre...');
        process.exit(1);
      }, 10000);
    };

    // Escuchar señales de sistema
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Manejar errores no capturados
    process.on('uncaughtException', (error) => {
      console.error('❌ Uncaught Exception:', error);
      gracefulShutdown('UNCAUGHT_EXCEPTION');
    });

    process.on('unhandledRejection', (reason, promise) => {
      console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    });

  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error);
    process.exit(1);
  }
};

// Iniciar
startServer();
