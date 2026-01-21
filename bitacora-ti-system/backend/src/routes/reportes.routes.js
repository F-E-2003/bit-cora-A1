// =====================================================
// RUTAS DE REPORTES
// =====================================================
import { Router } from 'express';
import reportesController from '../controllers/reportes.controller.js';

const router = Router();

// GET /api/reportes/excel - Descargar reporte Excel
router.get('/excel', reportesController.downloadExcel);

// GET /api/reportes/pdf - Descargar reporte PDF
router.get('/pdf', reportesController.downloadPdf);

// GET /api/reportes/mensual/excel - Reporte mensual Excel
router.get('/mensual/excel', reportesController.downloadMonthlyReport);

// GET /api/reportes/mensual/pdf - Reporte mensual PDF
router.get('/mensual/pdf', reportesController.downloadMonthlyPdf);

// GET /api/reportes/preview - Previsualización de datos
router.get('/preview', reportesController.getReportPreview);

export default router;
