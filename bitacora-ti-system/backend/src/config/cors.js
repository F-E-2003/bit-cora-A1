// =====================================================
// CONFIGURACIÓN DE CORS
// =====================================================
import dotenv from 'dotenv';

dotenv.config();

// Obtener orígenes permitidos desde variables de entorno
const getAllowedOrigins = () => {
  const origins = process.env.CORS_ORIGINS || 'http://localhost:5173';
  return origins.split(',').map(origin => origin.trim());
};

const corsOptions = {
  origin: (origin, callback) => {
    const allowedOrigins = getAllowedOrigins();
    
    // Permitir requests sin origin (como Postman o curl)
    if (!origin) {
      return callback(null, true);
    }
    
    // Verificar si el origin está permitido
    if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      callback(null, true);
    } else {
      console.warn(`⚠️ CORS bloqueado para origen: ${origin}`);
      callback(new Error('No permitido por CORS'));
    }
  },
  
  // Métodos HTTP permitidos
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  
  // Headers permitidos
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin'
  ],
  
  // Headers expuestos al cliente
  exposedHeaders: [
    'Content-Disposition',
    'Content-Length',
    'Content-Type'
  ],
  
  // Permitir cookies
  credentials: true,
  
  // Cache de preflight
  maxAge: 86400, // 24 horas
  
  // Responder a preflight
  preflightContinue: false,
  optionsSuccessStatus: 204
};

export default corsOptions;
