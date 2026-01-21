// =====================================================
// CONFIGURACIÓN DE EXPRESS - APP.JS
// =====================================================
import express from 'express';
import cors from 'cors';
import corsOptions from './config/cors.js';
import routes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { requestLogger } from './middlewares/logger.js';

// Crear aplicación Express
const app = express();

// =====================================================
// MIDDLEWARES GLOBALES
// =====================================================

// CORS - Configurado para permitir acceso desde la intranet
app.use(cors(corsOptions));

// Parser de JSON
app.use(express.json({ limit: '10mb' }));

// Parser de URL-encoded
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logger de requests
app.use(requestLogger);

// =====================================================
// RUTAS
// =====================================================

// Ruta raíz
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Sistema de Bitácora TI - API REST',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      dashboard: '/api/dashboard',
      soportes: '/api/soportes',
      usuarios: '/api/usuarios',
      areas: '/api/areas',
      tiposSoporte: '/api/tipos-soporte',
      tiposEquipo: '/api/tipos-equipo',
      reportes: '/api/reportes'
    },
    documentation: '/api/docs'
  });
});

// Montar rutas de API
app.use('/api', routes);

// =====================================================
// MANEJO DE ERRORES
// =====================================================

// Ruta no encontrada
app.use(notFoundHandler);

// Manejador global de errores
app.use(errorHandler);

export default app;
