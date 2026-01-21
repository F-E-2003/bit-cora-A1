// =====================================================
// UTILIDADES DE FECHA
// =====================================================

/**
 * Obtener inicio y fin del día actual
 */
export const getTodayRange = () => {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);
  
  return {
    start: formatDateForMySQL(start),
    end: formatDateForMySQL(end)
  };
};

/**
 * Obtener inicio y fin de la semana actual
 */
export const getWeekRange = () => {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const start = new Date(today);
  start.setDate(today.getDate() - dayOfWeek);
  start.setHours(0, 0, 0, 0);
  
  const end = new Date(today);
  end.setHours(23, 59, 59, 999);
  
  return {
    start: formatDateForMySQL(start),
    end: formatDateForMySQL(end)
  };
};

/**
 * Obtener inicio y fin del mes actual
 */
export const getMonthRange = () => {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), 1);
  const end = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999);
  
  return {
    start: formatDateForMySQL(start),
    end: formatDateForMySQL(end)
  };
};

/**
 * Obtener rango personalizado
 */
export const getCustomRange = (startDate, endDate) => {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);
  
  return {
    start: formatDateForMySQL(start),
    end: formatDateForMySQL(end)
  };
};

/**
 * Formatear fecha para MySQL (YYYY-MM-DD HH:mm:ss)
 */
export const formatDateForMySQL = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

/**
 * Formatear fecha para mostrar (DD/MM/YYYY)
 */
export const formatDateForDisplay = (date) => {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  
  return `${day}/${month}/${year}`;
};

/**
 * Formatear fecha y hora para mostrar (DD/MM/YYYY HH:mm)
 */
export const formatDateTimeForDisplay = (date) => {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  
  return `${day}/${month}/${year} ${hours}:${minutes}`;
};

/**
 * Obtener rango de fechas según filtro
 */
export const getDateRangeByFilter = (filter) => {
  switch (filter) {
    case 'hoy':
    case 'today':
      return getTodayRange();
    case 'semana':
    case 'week':
      return getWeekRange();
    case 'mes':
    case 'month':
      return getMonthRange();
    default:
      return null; // Sin filtro de fecha
  }
};

/**
 * Obtener nombre del mes
 */
export const getMonthName = (monthNumber) => {
  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];
  return months[monthNumber] || '';
};

/**
 * Obtener mes y año actuales formateados
 */
export const getCurrentMonthYear = () => {
  const today = new Date();
  return `${getMonthName(today.getMonth())} ${today.getFullYear()}`;
};

export default {
  getTodayRange,
  getWeekRange,
  getMonthRange,
  getCustomRange,
  formatDateForMySQL,
  formatDateForDisplay,
  formatDateTimeForDisplay,
  getDateRangeByFilter,
  getMonthName,
  getCurrentMonthYear
};
