// =====================================================
// CONTROLADOR DEL DASHBOARD
// =====================================================
import dashboardRepository from '../repositories/dashboard.repository.js';
import soportesRepository from '../repositories/soportes.repository.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

/**
 * Obtener todos los datos del dashboard
 */
export const getDashboardData = asyncHandler(async (req, res) => {
  // Obtener KPIs
  const kpis = await dashboardRepository.getKPIs();
  
  // Obtener tipo más común
  const tipoMasComun = await dashboardRepository.getTipoMasComun();
  
  // Obtener área principal
  const areaPrincipal = await dashboardRepository.getAreaPrincipal();
  
  // Obtener top áreas
  const topAreas = await dashboardRepository.getTopAreas(5);
  
  // Obtener distribución por tipo de soporte
  const distribucionTipos = await dashboardRepository.getDistribucionTipoSoporte();
  
  // Obtener estadísticas del mes
  const estadisticasMes = await dashboardRepository.getEstadisticasMes();
  
  // Obtener actividad reciente
  const actividadReciente = await soportesRepository.getRecentActivity(5);
  
  // Top 5 tipos de soporte
  const topTiposSoporte = await dashboardRepository.getTopTiposSoporte(5);

  return successResponse(res, {
    kpis: {
      soportesHoy: kpis.soportes_hoy,
      soportesMes: kpis.soportes_mes,
      soportesSemana: kpis.soportes_semana,
      totalSoportes: kpis.total_soportes,
      usuariosActivos: kpis.usuarios_activos,
      areasActivas: kpis.areas_activas,
      tiposSoporteActivos: kpis.tipos_soporte_activos
    },
    tipoMasComun,
    areaPrincipal,
    topAreas,
    distribucionTipos,
    estadisticasMes,
    topTiposSoporte,
    actividadReciente
  }, 'Dashboard obtenido exitosamente');
});

/**
 * Obtener solo KPIs
 */
export const getKPIs = asyncHandler(async (req, res) => {
  const kpis = await dashboardRepository.getKPIs();
  const tipoMasComun = await dashboardRepository.getTipoMasComun();
  const areaPrincipal = await dashboardRepository.getAreaPrincipal();

  return successResponse(res, {
    soportesHoy: kpis.soportes_hoy,
    soportesMes: kpis.soportes_mes,
    tipoMasComun: tipoMasComun?.nombre || 'N/A',
    areaPrincipal: areaPrincipal?.nombre || 'N/A'
  });
});

/**
 * Obtener estadísticas para gráficos
 */
export const getChartData = asyncHandler(async (req, res) => {
  const topAreas = await dashboardRepository.getTopAreas(5);
  const distribucionTipos = await dashboardRepository.getDistribucionTipoSoporte();

  return successResponse(res, {
    topAreas,
    distribucionTipos
  });
});

/**
 * Obtener actividad reciente
 */
export const getRecentActivity = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const actividad = await soportesRepository.getRecentActivity(limit);
  return successResponse(res, actividad);
});

/**
 * Obtener estadísticas del mes
 */
export const getMonthlyStats = asyncHandler(async (req, res) => {
  const estadisticas = await dashboardRepository.getEstadisticasMes();
  const soportesPorDia = await dashboardRepository.getSoportesPorDia();
  
  return successResponse(res, {
    ...estadisticas,
    soportesPorDia
  });
});

export default {
  getDashboardData,
  getKPIs,
  getChartData,
  getRecentActivity,
  getMonthlyStats
};
