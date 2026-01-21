// =====================================================
// REPOSITORIO DEL DASHBOARD
// =====================================================
import { query } from '../config/database.js';

class DashboardRepository {
  /**
   * Obtener KPIs principales
   */
  async getKPIs() {
    const sql = `
      SELECT 
        -- Soportes hoy
        (SELECT COUNT(*) FROM soportes WHERE DATE(fecha_soporte) = CURDATE()) AS soportes_hoy,
        
        -- Soportes este mes
        (SELECT COUNT(*) FROM soportes 
         WHERE MONTH(fecha_soporte) = MONTH(CURDATE()) 
         AND YEAR(fecha_soporte) = YEAR(CURDATE())) AS soportes_mes,
        
        -- Soportes esta semana
        (SELECT COUNT(*) FROM soportes 
         WHERE fecha_soporte >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)) AS soportes_semana,
        
        -- Total general
        (SELECT COUNT(*) FROM soportes) AS total_soportes,
        
        -- Usuarios activos
        (SELECT COUNT(*) FROM usuarios WHERE activo = TRUE) AS usuarios_activos,
        
        -- Áreas activas
        (SELECT COUNT(*) FROM areas WHERE activo = TRUE) AS areas_activas,
        
        -- Tipos de soporte activos
        (SELECT COUNT(*) FROM tipos_soporte WHERE activo = TRUE) AS tipos_soporte_activos
    `;
    
    const results = await query(sql);
    return results[0];
  }

  /**
   * Obtener tipo de soporte más común
   */
  async getTipoMasComun() {
    const sql = `
      SELECT 
        ts.nombre,
        ts.color,
        ts.icono,
        COUNT(s.id) AS total
      FROM soportes s
      INNER JOIN tipos_soporte ts ON s.tipo_soporte_id = ts.id
      WHERE MONTH(s.fecha_soporte) = MONTH(CURDATE()) 
        AND YEAR(s.fecha_soporte) = YEAR(CURDATE())
      GROUP BY ts.id, ts.nombre, ts.color, ts.icono
      ORDER BY total DESC
      LIMIT 1
    `;
    
    const results = await query(sql);
    return results[0] || null;
  }

  /**
   * Obtener área con más soportes
   */
  async getAreaPrincipal() {
    const sql = `
      SELECT 
        a.nombre,
        a.color,
        a.icono,
        COUNT(s.id) AS total
      FROM soportes s
      INNER JOIN areas a ON s.area_id = a.id
      WHERE MONTH(s.fecha_soporte) = MONTH(CURDATE()) 
        AND YEAR(s.fecha_soporte) = YEAR(CURDATE())
      GROUP BY a.id, a.nombre, a.color, a.icono
      ORDER BY total DESC
      LIMIT 1
    `;
    
    const results = await query(sql);
    return results[0] || null;
  }

  /**
   * Obtener top 5 áreas con más soportes
   */
  async getTopAreas(limit = 5) {
    const sql = `
      SELECT 
        a.id,
        a.nombre,
        a.color,
        a.icono,
        COUNT(s.id) AS total
      FROM areas a
      LEFT JOIN soportes s ON a.id = s.area_id 
        AND MONTH(s.fecha_soporte) = MONTH(CURDATE()) 
        AND YEAR(s.fecha_soporte) = YEAR(CURDATE())
      WHERE a.activo = TRUE
      GROUP BY a.id, a.nombre, a.color, a.icono
      ORDER BY total DESC
      LIMIT ?
    `;
    
    return await query(sql, [limit]);
  }

  /**
   * Obtener distribución por tipo de soporte
   */
  async getDistribucionTipoSoporte() {
    const sql = `
      SELECT 
        ts.id,
        ts.nombre,
        ts.color,
        ts.icono,
        COUNT(s.id) AS total,
        ROUND(COUNT(s.id) * 100.0 / NULLIF(
          (SELECT COUNT(*) FROM soportes 
           WHERE MONTH(fecha_soporte) = MONTH(CURDATE()) 
           AND YEAR(fecha_soporte) = YEAR(CURDATE())), 0
        ), 1) AS porcentaje
      FROM tipos_soporte ts
      LEFT JOIN soportes s ON ts.id = s.tipo_soporte_id 
        AND MONTH(s.fecha_soporte) = MONTH(CURDATE()) 
        AND YEAR(s.fecha_soporte) = YEAR(CURDATE())
      WHERE ts.activo = TRUE
      GROUP BY ts.id, ts.nombre, ts.color, ts.icono
      ORDER BY total DESC
    `;
    
    return await query(sql);
  }

  /**
   * Obtener top 5 tipos de soporte
   */
  async getTopTiposSoporte(limit = 5) {
    const sql = `
      SELECT 
        ts.nombre,
        COUNT(s.id) AS total
      FROM tipos_soporte ts
      LEFT JOIN soportes s ON ts.id = s.tipo_soporte_id
      WHERE ts.activo = TRUE
      GROUP BY ts.id, ts.nombre
      ORDER BY total DESC
      LIMIT ?
    `;
    
    return await query(sql, [limit]);
  }

  /**
   * Obtener estadísticas del mes
   */
  async getEstadisticasMes() {
    const sql = `
      SELECT 
        COUNT(*) AS total_soportes,
        COUNT(DISTINCT usuario_id) AS usuarios_atendidos,
        COUNT(DISTINCT tecnico_id) AS tecnicos_activos,
        COUNT(DISTINCT area_id) AS areas_activas,
        ROUND(COUNT(*) / DAY(LAST_DAY(CURDATE())), 1) AS promedio_diario,
        (SELECT COUNT(*) FROM soportes WHERE estado = 'completado'
         AND MONTH(fecha_soporte) = MONTH(CURDATE()) 
         AND YEAR(fecha_soporte) = YEAR(CURDATE())) AS completados,
        ROUND((SELECT COUNT(*) FROM soportes WHERE estado = 'completado'
               AND MONTH(fecha_soporte) = MONTH(CURDATE()) 
               AND YEAR(fecha_soporte) = YEAR(CURDATE())) * 100.0 / 
              NULLIF(COUNT(*), 0), 1) AS tasa_cumplimiento
      FROM soportes
      WHERE MONTH(fecha_soporte) = MONTH(CURDATE()) 
        AND YEAR(fecha_soporte) = YEAR(CURDATE())
    `;
    
    const results = await query(sql);
    return results[0];
  }

  /**
   * Obtener soportes por día del mes actual
   */
  async getSoportesPorDia() {
    const sql = `
      SELECT 
        DATE(fecha_soporte) AS fecha,
        DAY(fecha_soporte) AS dia,
        COUNT(*) AS total
      FROM soportes
      WHERE MONTH(fecha_soporte) = MONTH(CURDATE()) 
        AND YEAR(fecha_soporte) = YEAR(CURDATE())
      GROUP BY DATE(fecha_soporte), DAY(fecha_soporte)
      ORDER BY fecha
    `;
    
    return await query(sql);
  }

  /**
   * Obtener estadísticas completas para reportes
   */
  async getEstadisticasReporte(fechaInicio, fechaFin) {
    const sql = `
      SELECT 
        COUNT(*) AS total_soportes,
        COUNT(DISTINCT usuario_id) AS usuarios_atendidos,
        COUNT(DISTINCT tecnico_id) AS tecnicos_activos,
        COUNT(DISTINCT area_id) AS areas_activas,
        ROUND(COUNT(*) / DATEDIFF(?, ?) + 1, 1) AS promedio_diario,
        (SELECT COUNT(*) FROM soportes 
         WHERE estado = 'completado' 
         AND DATE(fecha_soporte) BETWEEN ? AND ?) AS completados
      FROM soportes
      WHERE DATE(fecha_soporte) BETWEEN ? AND ?
    `;
    
    const results = await query(sql, [
      fechaFin, fechaInicio, 
      fechaInicio, fechaFin,
      fechaInicio, fechaFin
    ]);
    return results[0];
  }

  /**
   * Obtener distribución por área para un período
   */
  async getDistribucionAreaPeriodo(fechaInicio, fechaFin) {
    const sql = `
      SELECT 
        a.nombre,
        a.color,
        COUNT(s.id) AS total,
        ROUND(COUNT(s.id) * 100.0 / NULLIF(
          (SELECT COUNT(*) FROM soportes 
           WHERE DATE(fecha_soporte) BETWEEN ? AND ?), 0
        ), 1) AS porcentaje
      FROM areas a
      LEFT JOIN soportes s ON a.id = s.area_id 
        AND DATE(s.fecha_soporte) BETWEEN ? AND ?
      WHERE a.activo = TRUE
      GROUP BY a.id, a.nombre, a.color
      ORDER BY total DESC
    `;
    
    return await query(sql, [fechaInicio, fechaFin, fechaInicio, fechaFin]);
  }

  /**
   * Obtener distribución por tipo de soporte para un período
   */
  async getDistribucionTipoPeriodo(fechaInicio, fechaFin) {
    const sql = `
      SELECT 
        ts.nombre,
        ts.color,
        COUNT(s.id) AS total,
        ROUND(COUNT(s.id) * 100.0 / NULLIF(
          (SELECT COUNT(*) FROM soportes 
           WHERE DATE(fecha_soporte) BETWEEN ? AND ?), 0
        ), 1) AS porcentaje
      FROM tipos_soporte ts
      LEFT JOIN soportes s ON ts.id = s.tipo_soporte_id 
        AND DATE(s.fecha_soporte) BETWEEN ? AND ?
      WHERE ts.activo = TRUE
      GROUP BY ts.id, ts.nombre, ts.color
      ORDER BY total DESC
    `;
    
    return await query(sql, [fechaInicio, fechaFin, fechaInicio, fechaFin]);
  }
}

export default new DashboardRepository();
