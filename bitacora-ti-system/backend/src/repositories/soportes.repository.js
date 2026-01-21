// =====================================================
// REPOSITORIO DE SOPORTES
// =====================================================
import BaseRepository from './base.repository.js';
import { query } from '../config/database.js';

class SoportesRepository extends BaseRepository {
  constructor() {
    super('soportes');
  }

  /**
   * Obtener soportes con información completa (joins)
   */
  async findAllComplete(options = {}) {
    const {
      page = 1,
      limit = 10,
      filtroTiempo,
      fechaInicio,
      fechaFin,
      areaId,
      tipoSoporteId,
      tipoEquipoId,
      tecnicoId,
      busqueda,
      orderBy = 'fecha_soporte',
      order = 'DESC'
    } = options;

    const offset = (page - 1) * limit;
    const params = [];
    let whereConditions = [];

    // Base query usando la vista
    let sql = `
      SELECT 
        s.id,
        s.numero_ticket,
        s.fecha_soporte,
        s.descripcion,
        s.solucion,
        s.observaciones,
        s.estado,
        s.prioridad,
        s.created_at,
        u.id AS usuario_id,
        CONCAT(u.nombre, ' ', u.apellido) AS usuario_nombre,
        u.email AS usuario_email,
        t.id AS tecnico_id,
        CONCAT(t.nombre, ' ', t.apellido) AS tecnico_nombre,
        a.id AS area_id,
        a.nombre AS area_nombre,
        a.color AS area_color,
        ts.id AS tipo_soporte_id,
        ts.nombre AS tipo_soporte_nombre,
        ts.color AS tipo_soporte_color,
        ts.icono AS tipo_soporte_icono,
        te.id AS tipo_equipo_id,
        te.nombre AS tipo_equipo_nombre,
        te.icono AS tipo_equipo_icono
      FROM soportes s
      INNER JOIN usuarios u ON s.usuario_id = u.id
      INNER JOIN usuarios t ON s.tecnico_id = t.id
      INNER JOIN areas a ON s.area_id = a.id
      INNER JOIN tipos_soporte ts ON s.tipo_soporte_id = ts.id
      INNER JOIN tipos_equipo te ON s.tipo_equipo_id = te.id
    `;

    // Filtro por tiempo
    if (filtroTiempo) {
      const now = new Date();
      switch (filtroTiempo) {
        case 'hoy':
          whereConditions.push('DATE(s.fecha_soporte) = CURDATE()');
          break;
        case 'semana':
          whereConditions.push('s.fecha_soporte >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)');
          break;
        case 'mes':
          whereConditions.push('MONTH(s.fecha_soporte) = MONTH(CURDATE()) AND YEAR(s.fecha_soporte) = YEAR(CURDATE())');
          break;
      }
    }

    // Filtro por rango de fechas personalizado
    if (fechaInicio && fechaFin) {
      whereConditions.push('DATE(s.fecha_soporte) BETWEEN ? AND ?');
      params.push(fechaInicio, fechaFin);
    } else if (fechaInicio) {
      whereConditions.push('DATE(s.fecha_soporte) >= ?');
      params.push(fechaInicio);
    } else if (fechaFin) {
      whereConditions.push('DATE(s.fecha_soporte) <= ?');
      params.push(fechaFin);
    }

    // Filtros específicos
    if (areaId) {
      whereConditions.push('s.area_id = ?');
      params.push(areaId);
    }

    if (tipoSoporteId) {
      whereConditions.push('s.tipo_soporte_id = ?');
      params.push(tipoSoporteId);
    }

    if (tipoEquipoId) {
      whereConditions.push('s.tipo_equipo_id = ?');
      params.push(tipoEquipoId);
    }

    if (tecnicoId) {
      whereConditions.push('s.tecnico_id = ?');
      params.push(tecnicoId);
    }

    // Búsqueda
    if (busqueda) {
      whereConditions.push(`(
        s.numero_ticket LIKE ? OR
        s.descripcion LIKE ? OR
        CONCAT(u.nombre, ' ', u.apellido) LIKE ? OR
        a.nombre LIKE ? OR
        ts.nombre LIKE ?
      )`);
      const searchTerm = `%${busqueda}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }

    // Agregar WHERE si hay condiciones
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

    // Agregar ORDER BY y paginación
    sql += ` ORDER BY s.${orderBy} ${order}`;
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
   * Obtener soporte por ID con información completa
   */
  async findByIdComplete(id) {
    const sql = `
      SELECT 
        s.*,
        CONCAT(u.nombre, ' ', u.apellido) AS usuario_nombre,
        u.email AS usuario_email,
        CONCAT(t.nombre, ' ', t.apellido) AS tecnico_nombre,
        a.nombre AS area_nombre,
        a.color AS area_color,
        ts.nombre AS tipo_soporte_nombre,
        ts.color AS tipo_soporte_color,
        ts.icono AS tipo_soporte_icono,
        te.nombre AS tipo_equipo_nombre,
        te.icono AS tipo_equipo_icono
      FROM soportes s
      INNER JOIN usuarios u ON s.usuario_id = u.id
      INNER JOIN usuarios t ON s.tecnico_id = t.id
      INNER JOIN areas a ON s.area_id = a.id
      INNER JOIN tipos_soporte ts ON s.tipo_soporte_id = ts.id
      INNER JOIN tipos_equipo te ON s.tipo_equipo_id = te.id
      WHERE s.id = ?
    `;
    const results = await query(sql, [id]);
    return results[0] || null;
  }

  /**
   * Obtener actividad reciente
   */
  async getRecentActivity(limit = 10) {
    const sql = `
      SELECT 
        s.id,
        s.numero_ticket,
        s.fecha_soporte,
        s.descripcion,
        CONCAT(u.nombre, ' ', u.apellido) AS usuario_nombre,
        a.nombre AS area_nombre,
        ts.nombre AS tipo_soporte_nombre,
        ts.color AS tipo_soporte_color,
        te.nombre AS tipo_equipo_nombre
      FROM soportes s
      INNER JOIN usuarios u ON s.usuario_id = u.id
      INNER JOIN areas a ON s.area_id = a.id
      INNER JOIN tipos_soporte ts ON s.tipo_soporte_id = ts.id
      INNER JOIN tipos_equipo te ON s.tipo_equipo_id = te.id
      ORDER BY s.fecha_soporte DESC
      LIMIT ?
    `;
    return await query(sql, [limit]);
  }

  /**
   * Obtener datos para reportes (sin paginación)
   */
  async getReportData(options = {}) {
    const { fechaInicio, fechaFin, areaId, tipoSoporteId } = options;
    const params = [];
    let whereConditions = [];

    let sql = `
      SELECT 
        s.id,
        s.numero_ticket,
        s.fecha_soporte,
        s.descripcion,
        s.solucion,
        s.estado,
        CONCAT(u.nombre, ' ', u.apellido) AS usuario_nombre,
        u.email AS usuario_email,
        CONCAT(t.nombre, ' ', t.apellido) AS tecnico_nombre,
        a.nombre AS area_nombre,
        ts.nombre AS tipo_soporte_nombre,
        te.nombre AS tipo_equipo_nombre
      FROM soportes s
      INNER JOIN usuarios u ON s.usuario_id = u.id
      INNER JOIN usuarios t ON s.tecnico_id = t.id
      INNER JOIN areas a ON s.area_id = a.id
      INNER JOIN tipos_soporte ts ON s.tipo_soporte_id = ts.id
      INNER JOIN tipos_equipo te ON s.tipo_equipo_id = te.id
    `;

    if (fechaInicio && fechaFin) {
      whereConditions.push('DATE(s.fecha_soporte) BETWEEN ? AND ?');
      params.push(fechaInicio, fechaFin);
    }

    if (areaId) {
      whereConditions.push('s.area_id = ?');
      params.push(areaId);
    }

    if (tipoSoporteId) {
      whereConditions.push('s.tipo_soporte_id = ?');
      params.push(tipoSoporteId);
    }

    if (whereConditions.length > 0) {
      sql += ` WHERE ${whereConditions.join(' AND ')}`;
    }

    sql += ' ORDER BY s.fecha_soporte DESC';

    return await query(sql, params);
  }
}

export default new SoportesRepository();
