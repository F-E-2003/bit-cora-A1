// =====================================================
// MIDDLEWARE DE LOGGING
// =====================================================

/**
 * Logger de requests HTTP
 */
export const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  // Guardar referencia al método original
  const originalSend = res.send;
  
  res.send = function(body) {
    const duration = Date.now() - start;
    const timestamp = new Date().toISOString();
    
    // Log formateado
    const logLine = [
      `[${timestamp}]`,
      `${req.method}`,
      `${req.originalUrl}`,
      `→ ${res.statusCode}`,
      `(${duration}ms)`
    ].join(' ');
    
    // Color según status code
    if (res.statusCode >= 500) {
      console.error(`❌ ${logLine}`);
    } else if (res.statusCode >= 400) {
      console.warn(`⚠️ ${logLine}`);
    } else {
      console.log(`✅ ${logLine}`);
    }
    
    // Llamar al método original
    return originalSend.call(this, body);
  };
  
  next();
};

/**
 * Logger detallado para desarrollo
 */
export const devLogger = (req, res, next) => {
  if (process.env.NODE_ENV === 'development') {
    console.log('\n--- Request ---');
    console.log('Method:', req.method);
    console.log('URL:', req.originalUrl);
    console.log('Query:', req.query);
    if (req.body && Object.keys(req.body).length > 0) {
      console.log('Body:', JSON.stringify(req.body, null, 2));
    }
    console.log('---------------\n');
  }
  next();
};

export default {
  requestLogger,
  devLogger
};
