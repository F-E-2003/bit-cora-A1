// =====================================================
// REPOSITORIO DE ÁREAS
// =====================================================
import BaseRepository from './base.repository.js';
import { query } from '../config/database.js';

class AreasRepository extends BaseRepository {
  constructor() {
    super('areas');
  }

  /**
   * Obtener áreas con conteo de soportes
   */
  async findAllWithStats(options = {}) {
    const {
      page = 1,
      limit = 20,
      activo,
      busqueda,
      orderBy = 'nombre',
      order = 'ASC'
    } = options;

    const offset = (page - 1) * limit;
    const params = [];
    let whereConditions = [];

    let sql = `
      SELECT 
        a.id,
        a.nombre,
        a.descripcion,
        a.icono,
        a.color,
        a.activo,
        a.created_at,
        COUNT(s.id) AS total_soportes,
        COUNT(CASE WHEN MONTH(s.fecha_soporte) = MONTH(CURDATE()) 
                   AND YEAR(s.fecha_soporte) = YEAR(CURDATE()) 
              THEN 1 END) AS soportes_mes
      FROM areas a
      LEFT JOIN soportes s ON a.id = s.area_id
    `;

    if (activo !== undefined) {
      whereConditions.push('a.activo = ?');
      params.push(activo);
    }

    if (busqueda) {
      whereConditions.push('(a.nombre LIKE ? OR a.descripcion LIKE ?)');
      const searchTerm = `%${busqueda}%`;
      params.push(searchTerm, searchTerm);
    }

    if (whereConditions.length > 0) {
      sql += ` WHERE ${whereConditions.join(' AND ')}`;
    }

    sql += ` GROUP BY a.id, a.nombre, a.descripcion, a.icono, a.color, a.activo, a.created_at`;

    // Count total (sin GROUP BY)
    const countSql = `
      SELECT COUNT(*) as total FROM areas a
      ${whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : ''}
    `;
    const countResult = await query(countSql, params);
    const total = countResult[0].total;

    sql += ` ORDER BY ${orderBy === 'total_soportes' ? 'total_soportes' : 'a.' + orderBy} ${order}`;
    sql += ` LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}`;

    const results = await query(sql, params);

    return {
      data: results,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Obtener áreas activas para selectores
   */
  async getActivas() {
    const sql = `
      SELECT id, nombre, descripcion, icono, color
      FROM areas
      WHERE activo = TRUE
      ORDER BY nombre
    `;
    return await query(sql);
  }

  /**
   * Obtener resumen de áreas
   */
  async getResumen() {
    const sql = `
      SELECT 
        COUNT(*) AS total_areas,
        COUNT(CASE WHEN activo = TRUE THEN 1 END) AS areas_activas,
        (SELECT a.nombre FROM areas a 
         INNER JOIN soportes s ON a.id = s.area_id 
         GROUP BY a.id ORDER BY COUNT(s.id) DESC LIMIT 1) AS area_mas_soportes,
        (SELECT COUNT(s.id) FROM areas a 
         INNER JOIN soportes s ON a.id = s.area_id 
         GROUP BY a.id ORDER BY COUNT(s.id) DESC LIMIT 1) AS max_soportes,
        (SELECT a.nombre FROM areas a 
         LEFT JOIN soportes s ON a.id = s.area_id 
         WHERE a.activo = TRUE
         GROUP BY a.id ORDER BY COUNT(s.id) ASC LIMIT 1) AS area_menos_soportes,
        ROUND((SELECT COUNT(*) FROM soportes) / NULLIF(COUNT(CASE WHEN activo = TRUE THEN 1 END), 0), 0) AS promedio_soportes
      FROM areas
    `;
    const results = await query(sql);
    return results[0];
  }

  /**
   * Verificar si el nombre ya existe
   */
  async nombreExists(nombre, excludeId = null) {
    let sql = 'SELECT COUNT(*) as count FROM areas WHERE nombre = ?';
    const params = [nombre];
    
    if (excludeId) {
      sql += ' AND id != ?';
      params.push(excludeId);
    }
    
    const results = await query(sql, params);
    return results[0].count > 0;
  }
}

export default new AreasRepository();
