// =====================================================
// REPOSITORIO DE TIPOS DE EQUIPO
// =====================================================
import BaseRepository from './base.repository.js';
import { query } from '../config/database.js';

class TiposEquipoRepository extends BaseRepository {
  constructor() {
    super('tipos_equipo');
  }

  /**
   * Obtener tipos de equipo con conteo de usos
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
        te.id,
        te.nombre,
        te.descripcion,
        te.icono,
        te.activo,
        te.created_at,
        COUNT(s.id) AS total_usos
      FROM tipos_equipo te
      LEFT JOIN soportes s ON te.id = s.tipo_equipo_id
    `;

    if (activo !== undefined) {
      whereConditions.push('te.activo = ?');
      params.push(activo);
    }

    if (busqueda) {
      whereConditions.push('(te.nombre LIKE ? OR te.descripcion LIKE ?)');
      const searchTerm = `%${busqueda}%`;
      params.push(searchTerm, searchTerm);
    }

    if (whereConditions.length > 0) {
      sql += ` WHERE ${whereConditions.join(' AND ')}`;
    }

    sql += ` GROUP BY te.id, te.nombre, te.descripcion, te.icono, te.activo, te.created_at`;

    // Count total
    const countSql = `
      SELECT COUNT(*) as total FROM tipos_equipo te
      ${whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : ''}
    `;
    const countResult = await query(countSql, params);
    const total = countResult[0].total;

    sql += ` ORDER BY ${orderBy === 'total_usos' ? 'total_usos' : 'te.' + orderBy} ${order}`;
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
   * Obtener tipos activos para selectores
   */
  async getActivos() {
    const sql = `
      SELECT id, nombre, descripcion, icono
      FROM tipos_equipo
      WHERE activo = TRUE
      ORDER BY nombre
    `;
    return await query(sql);
  }

  /**
   * Obtener resumen
   */
  async getResumen() {
    const sql = `
      SELECT 
        COUNT(*) AS total_tipos,
        COUNT(CASE WHEN activo = TRUE THEN 1 END) AS tipos_activos,
        (SELECT COUNT(*) FROM soportes) AS total_usos,
        (SELECT te.nombre FROM tipos_equipo te 
         INNER JOIN soportes s ON te.id = s.tipo_equipo_id 
         GROUP BY te.id ORDER BY COUNT(s.id) DESC LIMIT 1) AS tipo_mas_usado,
        (SELECT COUNT(s.id) FROM tipos_equipo te 
         INNER JOIN soportes s ON te.id = s.tipo_equipo_id 
         GROUP BY te.id ORDER BY COUNT(s.id) DESC LIMIT 1) AS max_usos
      FROM tipos_equipo
    `;
    const results = await query(sql);
    return results[0];
  }

  /**
   * Verificar si el nombre ya existe
   */
  async nombreExists(nombre, excludeId = null) {
    let sql = 'SELECT COUNT(*) as count FROM tipos_equipo WHERE nombre = ?';
    const params = [nombre];
    
    if (excludeId) {
      sql += ' AND id != ?';
      params.push(excludeId);
    }
    
    const results = await query(sql, params);
    return results[0].count > 0;
  }
}

export default new TiposEquipoRepository();
