// =====================================================
// CONSTANTES DEL SISTEMA
// =====================================================

// Estados de soporte
export const ESTADOS_SOPORTE = {
  PENDIENTE: 'pendiente',
  EN_PROCESO: 'en_proceso',
  COMPLETADO: 'completado',
  CANCELADO: 'cancelado'
};

// Prioridades de soporte
export const PRIORIDADES = {
  BAJA: 'baja',
  MEDIA: 'media',
  ALTA: 'alta',
  URGENTE: 'urgente'
};

// Configuración de paginación
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100
};

// Filtros de tiempo
export const TIME_FILTERS = {
  TODAY: 'hoy',
  THIS_WEEK: 'semana',
  THIS_MONTH: 'mes',
  ALL: 'todos'
};

// Colores del sistema (basados en mockups)
export const COLORS = {
  PRIMARY: '#DD0610',        // Terracota/Naranja corporativo
  SECONDARY: '#F97316',      // Naranja
  SUCCESS: '#10B981',        // Verde
  WARNING: '#F59E0B',        // Amarillo
  DANGER: '#EF4444',         // Rojo
  INFO: '#3B82F6',           // Azul
  GRAY: '#6B7280'            // Gris
};

// Colores para tipos de soporte
export const TIPO_SOPORTE_COLORS = {
  'Antivirus': '#F97316',
  'Red': '#EF4444',
  'Hardware': '#3B82F6',
  'Software': '#8B5CF6',
  'Contraseña': '#F59E0B',
  'Impresión': '#10B981',
  'VideoBeam': '#6366F1',
  'Aire Acondicionado': '#06B6D4',
  'Reunión': '#EC4899',
  'Otro': '#6B7280'
};

// Configuración de reportes
export const REPORTS = {
  COMPANY_NAME: process.env.COMPANY_NAME || 'Ladrillera Meléndez',
  SYSTEM_NAME: process.env.SYSTEM_NAME || 'Sistema de Bitácora TI',
  DATE_FORMAT: 'DD/MM/YYYY',
  TIME_FORMAT: 'HH:mm',
  DATETIME_FORMAT: 'DD/MM/YYYY HH:mm'
};

// Mensajes de error comunes
export const ERROR_MESSAGES = {
  NOT_FOUND: 'Recurso no encontrado',
  INVALID_DATA: 'Datos inválidos',
  SERVER_ERROR: 'Error interno del servidor',
  UNAUTHORIZED: 'No autorizado',
  FORBIDDEN: 'Acceso denegado',
  VALIDATION_ERROR: 'Error de validación'
};

// Mensajes de éxito
export const SUCCESS_MESSAGES = {
  CREATED: 'Registro creado exitosamente',
  UPDATED: 'Registro actualizado exitosamente',
  DELETED: 'Registro eliminado exitosamente'
};

export default {
  ESTADOS_SOPORTE,
  PRIORIDADES,
  PAGINATION,
  TIME_FILTERS,
  COLORS,
  TIPO_SOPORTE_COLORS,
  REPORTS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES
};
