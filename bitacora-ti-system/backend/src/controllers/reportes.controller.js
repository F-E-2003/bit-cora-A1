// =====================================================
// CONTROLADOR DE REPORTES (STREAMING - ANTI-ESET)
// =====================================================
// IMPORTANTE: Los reportes se generan en memoria
// y se envían directamente al cliente como stream
// NO se escriben archivos temporales en disco
// =====================================================

import soportesRepository from '../repositories/soportes.repository.js';
import dashboardRepository from '../repositories/dashboard.repository.js';
import excelGenerator from '../generators/excel.generator.js';
import pdfGenerator from '../generators/pdf.generator.js';
import { errorResponse } from '../utils/response.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
import { getCurrentMonthYear, getDateRangeByFilter, formatDateForDisplay } from '../utils/dateUtils.js';

/**
 * Generar y descargar reporte Excel
 * El archivo se genera en memoria y se envía directamente como stream
 */
export const downloadExcel = asyncHandler(async (req, res) => {
  const {
    tipo = 'mensual',
    fecha_inicio,
    fecha_fin,
    area_id,
    tipo_soporte_id
  } = req.query;

  // Determinar rango de fechas
  let fechaInicio, fechaFin;
  
  if (fecha_inicio && fecha_fin) {
    fechaInicio = fecha_inicio;
    fechaFin = fecha_fin;
  } else {
    const rango = getDateRangeByFilter(tipo);
    if (rango) {
      fechaInicio = rango.start.split(' ')[0];
      fechaFin = rango.end.split(' ')[0];
    }
  }

  // Obtener datos para el reporte
  const soportes = await soportesRepository.getReportData({
    fechaInicio,
    fechaFin,
    areaId: area_id,
    tipoSoporteId: tipo_soporte_id
  });

  // Obtener estadísticas
  let estadisticas = null;
  if (fechaInicio && fechaFin) {
    estadisticas = await dashboardRepository.getEstadisticasReporte(fechaInicio, fechaFin);
  }

  // Generar nombre del archivo
  const periodo = fechaInicio && fechaFin 
    ? `${formatDateForDisplay(fechaInicio)}_${formatDateForDisplay(fechaFin)}`.replace(/\//g, '-')
    : getCurrentMonthYear().replace(' ', '_');
  const filename = `Reporte_Soportes_${periodo}.xlsx`;

  // Generar Excel en memoria (buffer)
  const buffer = await excelGenerator.generateSoportesReport(soportes, {
    titulo: 'Reporte de Soportes',
    periodo: fechaInicio && fechaFin 
      ? `${formatDateForDisplay(fechaInicio)} al ${formatDateForDisplay(fechaFin)}`
      : getCurrentMonthYear(),
    estadisticas
  });

  // =====================================================
  // ENVÍO DIRECTO AL CLIENTE (SIN ARCHIVO TEMPORAL)
  // =====================================================
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', buffer.length);
  res.setHeader('Cache-Control', 'no-cache');
  
  // Enviar buffer directamente
  return res.send(buffer);
});

/**
 * Generar y descargar reporte PDF
 */
export const downloadPdf = asyncHandler(async (req, res) => {
  const {
    tipo = 'mensual',
    fecha_inicio,
    fecha_fin,
    area_id,
    tipo_soporte_id
  } = req.query;

  // Determinar rango de fechas
  let fechaInicio, fechaFin;
  
  if (fecha_inicio && fecha_fin) {
    fechaInicio = fecha_inicio;
    fechaFin = fecha_fin;
  } else {
    const rango = getDateRangeByFilter(tipo);
    if (rango) {
      fechaInicio = rango.start.split(' ')[0];
      fechaFin = rango.end.split(' ')[0];
    }
  }

  // Obtener datos
  const soportes = await soportesRepository.getReportData({
    fechaInicio,
    fechaFin,
    areaId: area_id,
    tipoSoporteId: tipo_soporte_id
  });

  // Obtener estadísticas
  let estadisticas = null;
  if (fechaInicio && fechaFin) {
    estadisticas = await dashboardRepository.getEstadisticasReporte(fechaInicio, fechaFin);
  }

  // Generar nombre del archivo
  const periodo = fechaInicio && fechaFin 
    ? `${formatDateForDisplay(fechaInicio)}_${formatDateForDisplay(fechaFin)}`.replace(/\//g, '-')
    : getCurrentMonthYear().replace(' ', '_');
  const filename = `Reporte_Soportes_${periodo}.pdf`;

  // Generar PDF en memoria
  const buffer = await pdfGenerator.generateSoportesReport(soportes, {
    titulo: 'Reporte de Soportes',
    estadisticas,
    fechaInicio,
    fechaFin
  });

  // =====================================================
  // ENVÍO DIRECTO AL CLIENTE (SIN ARCHIVO TEMPORAL)
  // =====================================================
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', buffer.length);
  res.setHeader('Cache-Control', 'no-cache');
  
  return res.send(buffer);
});

/**
 * Generar reporte mensual completo (Excel)
 */
export const downloadMonthlyReport = asyncHandler(async (req, res) => {
  // Obtener mes actual
  const now = new Date();
  const fechaInicio = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const fechaFin = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${lastDay}`;

  // Obtener todos los datos necesarios
  const [soportes, estadisticas, distribucionAreas, distribucionTipos] = await Promise.all([
    soportesRepository.getReportData({ fechaInicio, fechaFin }),
    dashboardRepository.getEstadisticasReporte(fechaInicio, fechaFin),
    dashboardRepository.getDistribucionAreaPeriodo(fechaInicio, fechaFin),
    dashboardRepository.getDistribucionTipoPeriodo(fechaInicio, fechaFin)
  ]);

  const filename = `Reporte_Mensual_${getCurrentMonthYear().replace(' ', '_')}.xlsx`;

  // Generar reporte completo
  const buffer = await excelGenerator.generateMonthlyReport(
    soportes, 
    estadisticas, 
    distribucionAreas, 
    distribucionTipos
  );

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', buffer.length);
  
  return res.send(buffer);
});

/**
 * Generar reporte mensual PDF
 */
export const downloadMonthlyPdf = asyncHandler(async (req, res) => {
  const now = new Date();
  const fechaInicio = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const fechaFin = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${lastDay}`;

  const [estadisticas, distribucionAreas, distribucionTipos, topAreas] = await Promise.all([
    dashboardRepository.getEstadisticasReporte(fechaInicio, fechaFin),
    dashboardRepository.getDistribucionAreaPeriodo(fechaInicio, fechaFin),
    dashboardRepository.getDistribucionTipoPeriodo(fechaInicio, fechaFin),
    dashboardRepository.getTopAreas(5)
  ]);

  const filename = `Reporte_Mensual_${getCurrentMonthYear().replace(' ', '_')}.pdf`;

  const buffer = await pdfGenerator.generateMonthlyReport(
    estadisticas,
    distribucionAreas,
    distribucionTipos,
    topAreas
  );

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', buffer.length);
  
  return res.send(buffer);
});

/**
 * Obtener datos para previsualización de reporte
 */
export const getReportPreview = asyncHandler(async (req, res) => {
  const { fecha_inicio, fecha_fin } = req.query;

  if (!fecha_inicio || !fecha_fin) {
    return errorResponse(res, 'Se requieren fecha_inicio y fecha_fin', 400);
  }

  const [estadisticas, distribucionAreas, distribucionTipos] = await Promise.all([
    dashboardRepository.getEstadisticasReporte(fecha_inicio, fecha_fin),
    dashboardRepository.getDistribucionAreaPeriodo(fecha_inicio, fecha_fin),
    dashboardRepository.getDistribucionTipoPeriodo(fecha_inicio, fecha_fin)
  ]);

  return res.json({
    success: true,
    data: {
      estadisticas,
      distribucionAreas,
      distribucionTipos
    }
  });
});

export default {
  downloadExcel,
  downloadPdf,
  downloadMonthlyReport,
  downloadMonthlyPdf,
  getReportPreview
};
