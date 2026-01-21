// =====================================================
// MIDDLEWARE DE MANEJO DE ERRORES
// =====================================================

/**
 * Clase de error personalizado
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Error de validación
 */
export class ValidationError extends AppError {
  constructor(errors) {
    super('Error de validación', 400, errors);
  }
}

/**
 * Error de recurso no encontrado
 */
export class NotFoundError extends AppError {
  constructor(resource = 'Recurso') {
    super(`${resource} no encontrado`, 404);
  }
}

/**
 * Middleware de manejo de errores
 */
export const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err.message);
  
  if (process.env.NODE_ENV === 'development') {
    console.error('Stack:', err.stack);
  }

  // Si el error es operacional (AppError), enviar respuesta estructurada
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors || null,
      timestamp: new Date().toISOString()
    });
  }

  // Errores de MySQL
  if (err.code) {
    switch (err.code) {
      case 'ER_DUP_ENTRY':
        return res.status(409).json({
          success: false,
          message: 'El registro ya existe',
          timestamp: new Date().toISOString()
        });
      
      case 'ER_NO_REFERENCED_ROW_2':
      case 'ER_NO_REFERENCED_ROW':
        return res.status(400).json({
          success: false,
          message: 'Referencia a registro inexistente',
          timestamp: new Date().toISOString()
        });
      
      case 'ER_ROW_IS_REFERENCED_2':
      case 'ER_ROW_IS_REFERENCED':
        return res.status(409).json({
          success: false,
          message: 'No se puede eliminar: el registro tiene dependencias',
          timestamp: new Date().toISOString()
        });
      
      case 'ECONNREFUSED':
        return res.status(503).json({
          success: false,
          message: 'Error de conexión con la base de datos',
          timestamp: new Date().toISOString()
        });
    }
  }

  // Error genérico del servidor
  return res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' 
      ? 'Error interno del servidor' 
      : err.message,
    timestamp: new Date().toISOString()
  });
};

/**
 * Wrapper para manejar errores async
 */
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Middleware para rutas no encontradas
 */
export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    timestamp: new Date().toISOString()
  });
};

export default {
  AppError,
  ValidationError,
  NotFoundError,
  errorHandler,
  asyncHandler,
  notFoundHandler
};
