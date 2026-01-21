// =====================================================
// UTILIDADES DE PAGINACIÓN
// =====================================================
import { PAGINATION } from '../config/constants.js';

/**
 * Parsear parámetros de paginación desde query string
 */
export const parsePaginationParams = (query) => {
  const page = Math.max(1, parseInt(query.page) || PAGINATION.DEFAULT_PAGE);
  const limit = Math.min(
    PAGINATION.MAX_LIMIT,
    Math.max(1, parseInt(query.limit) || PAGINATION.DEFAULT_LIMIT)
  );
  const offset = (page - 1) * limit;

  return { page, limit, offset };
};

/**
 * Construir objeto de paginación para respuesta
 */
export const buildPaginationInfo = (page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
    nextPage: page < totalPages ? page + 1 : null,
    prevPage: page > 1 ? page - 1 : null
  };
};

/**
 * Construir cláusula LIMIT/OFFSET para SQL
 */
export const buildLimitClause = (limit, offset) => {
  return `LIMIT ${limit} OFFSET ${offset}`;
};

export default {
  parsePaginationParams,
  buildPaginationInfo,
  buildLimitClause
};
