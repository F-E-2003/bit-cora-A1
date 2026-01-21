// =====================================================
// RUTAS DEL DASHBOARD
// =====================================================
import { Router } from 'express';
import dashboardController from '../controllers/dashboard.controller.js';

const router = Router();

// GET /api/dashboard - Obtener todos los datos del dashboard
router.get('/', dashboardController.getDashboardData);

// GET /api/dashboard/kpis - Obtener solo KPIs
router.get('/kpis', dashboardController.getKPIs);

// GET /api/dashboard/charts - Datos para gráficos
router.get('/charts', dashboardController.getChartData);

// GET /api/dashboard/activity - Actividad reciente
router.get('/activity', dashboardController.getRecentActivity);

// GET /api/dashboard/monthly - Estadísticas del mes
router.get('/monthly', dashboardController.getMonthlyStats);

export default router;
