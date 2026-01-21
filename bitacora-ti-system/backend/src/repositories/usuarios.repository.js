// =====================================================
// REPOSITORIO DE USUARIOS
// =====================================================
import BaseRepository from './base.repository.js';
import { query } from '../config/database.js';

class UsuariosRepository extends BaseRepository {
  constructor() {
    super('usuarios');
  }

  /**
   * Obtener usuarios con información de área y rol
   */
  async findAllComplete(options = {}) {
    const {
      page = 1,
      limit = 10,
      activo,
      areaId,
      rolId,
      busqueda,
      orderBy = 'nombre',
      order = 'ASC'
    } = options;

    const offset = (page - 1) * limit;
    const params = [];
    let whereConditions = [];

    let sql = `
      SELECT 
        u.id,
        u.nombre,
        u.apellido,
        CONCAT(u.nombre, ' ', u.apellido) AS nombre_completo,
        u.email,
        u.telefono,
        u.cargo,
        u.avatar_iniciales,
        u.activo,
        u.ultimo_acceso,
        u.created_at,
        a.id AS area_id,
        a.nombre AS area_nombre,
        a.color AS area_color,
        r.id AS rol_id,
        r.nombre AS rol_nombre
      FROM usuarios u
      INNER JOIN areas a ON u.area_id = a.id
      INNER JOIN roles r ON u.rol_id = r.id
    `;

    if (activo !== undefined) {
      whereConditions.push('u.activo = ?');
      params.push(activo);
    }

    if (areaId) {
      whereConditions.push('u.area_id = ?');
      params.push(areaId);
    }

    if (rolId) {
      whereConditions.push('u.rol_id = ?');
      params.push(rolId);
    }

    if (busqueda) {
      whereConditions.push(`(
        CONCAT(u.nombre, ' ', u.apellido) LIKE ? OR
        u.email LIKE ? OR
        u.cargo LIKE ?
      )`);
      const searchTerm = `%${busqueda}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (whereConditions.length > 0) {
      sql += ` WHERE ${whereConditions.join(' AND ')}`;
    }

    // Count total
    const countSql = sql.replace(
      /SELECT[\s\S]*?FROM/,
      'SELECT COUNT(*) as total FROM'
    );
    const countResult = await query(countSql, params);
    const total = countResult[0].total;

    sql += ` ORDER BY u.${orderBy} ${order}`;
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
   * Obtener usuario por ID con información completa
   */
  async findByIdComplete(id) {
    const sql = `
      SELECT 
        u.*,
        a.nombre AS area_nombre,
        a.color AS area_color,
        r.nombre AS rol_nombre
      FROM usuarios u
      INNER JOIN areas a ON u.area_id = a.id
      INNER JOIN roles r ON u.rol_id = r.id
      WHERE u.id = ?
    `;
    const results = await query(sql, [id]);
    return results[0] || null;
  }

  /**
   * Obtener técnicos (usuarios con rol técnico o admin)
   */
  async getTecnicos() {
    const sql = `
      SELECT 
        u.id,
        CONCAT(u.nombre, ' ', u.apellido) AS nombre_completo,
        u.email,
        u.avatar_iniciales,
        r.nombre AS rol
      FROM usuarios u
      INNER JOIN roles r ON u.rol_id = r.id
      WHERE u.activo = TRUE AND r.nombre IN ('Administrador', 'Técnico')
      ORDER BY u.nombre
    `;
    return await query(sql);
  }

  /**
   * Buscar usuarios para selector (autocompletado)
   */
  async search(term, limit = 10) {
    const sql = `
      SELECT 
        u.id,
        CONCAT(u.nombre, ' ', u.apellido) AS nombre_completo,
        u.email,
        u.avatar_iniciales,
        a.nombre AS area_nombre
      FROM usuarios u
      INNER JOIN areas a ON u.area_id = a.id
      WHERE u.activo = TRUE 
        AND (CONCAT(u.nombre, ' ', u.apellido) LIKE ? OR u.email LIKE ?)
      ORDER BY u.nombre
      LIMIT ?
    `;
    const searchTerm = `%${term}%`;
    return await query(sql, [searchTerm, searchTerm, limit]);
  }

  /**
   * Verificar email único
   */
  async emailExists(email, excludeId = null) {
    let sql = 'SELECT COUNT(*) as count FROM usuarios WHERE email = ?';
    const params = [email];
    
    if (excludeId) {
      sql += ' AND id != ?';
      params.push(excludeId);
    }
    
    const results = await query(sql, params);
    return results[0].count > 0;
  }
}

export default new UsuariosRepository();
