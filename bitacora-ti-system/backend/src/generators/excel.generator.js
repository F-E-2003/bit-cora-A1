// =====================================================
// GENERADOR DE EXCEL EN MEMORIA (ANTI-ESET)
// =====================================================
// IMPORTANTE: Este generador NO escribe archivos temporales
// Todo se genera en memoria usando streams/buffers
// Esto evita falsos positivos del antivirus ESET
// =====================================================

import ExcelJS from 'exceljs';
import { REPORTS, COLORS } from '../config/constants.js';
import { formatDateTimeForDisplay, formatDateForDisplay, getCurrentMonthYear } from '../utils/dateUtils.js';

class ExcelGenerator {
  constructor() {
    this.primaryColor = COLORS.PRIMARY;
  }

  /**
   * Generar reporte de soportes en memoria
   * @returns {Promise<Buffer>} Buffer del archivo Excel
   */
  async generateSoportesReport(data, options = {}) {
    const {
      titulo = 'Reporte de Soportes',
      periodo = getCurrentMonthYear(),
      estadisticas = null
    } = options;

    // Crear workbook en memoria
    const workbook = new ExcelJS.Workbook();
    workbook.creator = REPORTS.SYSTEM_NAME;
    workbook.created = new Date();
    
    // ==========================================
    // HOJA 1: Detalle de Soportes
    // ==========================================
    const wsDetalle = workbook.addWorksheet('Detalle Soportes', {
      properties: { tabColor: { argb: 'DD0610' } }
    });

    // Configurar anchos de columna
    wsDetalle.columns = [
      { header: 'ID', key: 'numero_ticket', width: 18 },
      { header: 'Fecha/Hora', key: 'fecha_soporte', width: 18 },
      { header: 'Usuario', key: 'usuario_nombre', width: 25 },
      { header: 'Área', key: 'area_nombre', width: 18 },
      { header: 'Tipo Soporte', key: 'tipo_soporte_nombre', width: 16 },
      { header: 'Equipo', key: 'tipo_equipo_nombre', width: 14 },
      { header: 'Descripción', key: 'descripcion', width: 45 },
      { header: 'Técnico', key: 'tecnico_nombre', width: 22 },
      { header: 'Estado', key: 'estado', width: 12 }
    ];

    // Título del reporte (filas 1-2)
    wsDetalle.mergeCells('A1:I1');
    const titleCell = wsDetalle.getCell('A1');
    titleCell.value = REPORTS.COMPANY_NAME;
    titleCell.font = { size: 16, bold: true, color: { argb: 'FFFFFF' } };
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'DD0610' } };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
    wsDetalle.getRow(1).height = 30;

    wsDetalle.mergeCells('A2:I2');
    const subtitleCell = wsDetalle.getCell('A2');
    subtitleCell.value = `${titulo} - ${periodo}`;
    subtitleCell.font = { size: 12, bold: true };
    subtitleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F3F4F6' } };
    subtitleCell.alignment = { horizontal: 'center', vertical: 'middle' };
    wsDetalle.getRow(2).height = 25;

    // Fila vacía
    wsDetalle.addRow([]);

    // Headers de la tabla (fila 4)
    const headerRow = wsDetalle.addRow([
      'Ticket', 'Fecha/Hora', 'Usuario', 'Área', 'Tipo Soporte', 
      'Equipo', 'Descripción', 'Técnico', 'Estado'
    ]);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '374151' } };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
    headerRow.height = 22;

    // Datos
    data.forEach((item, index) => {
      const row = wsDetalle.addRow({
        numero_ticket: item.numero_ticket,
        fecha_soporte: formatDateTimeForDisplay(item.fecha_soporte),
        usuario_nombre: item.usuario_nombre,
        area_nombre: item.area_nombre,
        tipo_soporte_nombre: item.tipo_soporte_nombre,
        tipo_equipo_nombre: item.tipo_equipo_nombre,
        descripcion: item.descripcion,
        tecnico_nombre: item.tecnico_nombre,
        estado: item.estado?.charAt(0).toUpperCase() + item.estado?.slice(1)
      });

      // Alternar colores de fila
      const fillColor = index % 2 === 0 ? 'FFFFFF' : 'F9FAFB';
      row.eachCell((cell) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillColor } };
        cell.border = {
          top: { style: 'thin', color: { argb: 'E5E7EB' } },
          left: { style: 'thin', color: { argb: 'E5E7EB' } },
          bottom: { style: 'thin', color: { argb: 'E5E7EB' } },
          right: { style: 'thin', color: { argb: 'E5E7EB' } }
        };
        cell.alignment = { vertical: 'middle', wrapText: true };
      });
    });

    // Fila de totales
    wsDetalle.addRow([]);
    const totalRow = wsDetalle.addRow([`Total de registros: ${data.length}`]);
    totalRow.getCell(1).font = { bold: true };

    // ==========================================
    // HOJA 2: Resumen (si hay estadísticas)
    // ==========================================
    if (estadisticas) {
      const wsResumen = workbook.addWorksheet('Resumen', {
        properties: { tabColor: { argb: '10B981' } }
      });

      wsResumen.columns = [
        { width: 25 },
        { width: 20 },
        { width: 25 },
        { width: 20 }
      ];

      // Título
      wsResumen.mergeCells('A1:D1');
      const resTitleCell = wsResumen.getCell('A1');
      resTitleCell.value = `Resumen del Período - ${periodo}`;
      resTitleCell.font = { size: 14, bold: true, color: { argb: 'FFFFFF' } };
      resTitleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'DD0610' } };
      resTitleCell.alignment = { horizontal: 'center', vertical: 'middle' };
      wsResumen.getRow(1).height = 28;

      wsResumen.addRow([]);

      // KPIs
      const kpis = [
        ['Total de Soportes', estadisticas.total_soportes || data.length],
        ['Usuarios Atendidos', estadisticas.usuarios_atendidos || '-'],
        ['Técnicos Activos', estadisticas.tecnicos_activos || '-'],
        ['Áreas Activas', estadisticas.areas_activas || '-'],
        ['Promedio Diario', estadisticas.promedio_diario || '-'],
        ['Tasa de Cumplimiento', estadisticas.tasa_cumplimiento ? `${estadisticas.tasa_cumplimiento}%` : '-']
      ];

      kpis.forEach(([label, value]) => {
        const row = wsResumen.addRow([label, value]);
        row.getCell(1).font = { bold: true };
        row.getCell(2).alignment = { horizontal: 'center' };
      });
    }

    // ==========================================
    // Generar buffer (NO archivo)
    // ==========================================
    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
  }

  /**
   * Generar reporte de estadísticas por área
   */
  async generateAreasReport(data, estadisticas = {}) {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = REPORTS.SYSTEM_NAME;
    
    const ws = workbook.addWorksheet('Soportes por Área');

    ws.columns = [
      { header: 'Área', key: 'nombre', width: 25 },
      { header: 'Total Soportes', key: 'total', width: 18 },
      { header: 'Porcentaje', key: 'porcentaje', width: 15 }
    ];

    // Título
    ws.mergeCells('A1:C1');
    const titleCell = ws.getCell('A1');
    titleCell.value = `${REPORTS.COMPANY_NAME} - Distribución por Área`;
    titleCell.font = { size: 14, bold: true, color: { argb: 'FFFFFF' } };
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'DD0610' } };
    titleCell.alignment = { horizontal: 'center' };
    ws.getRow(1).height = 28;

    ws.addRow([]);

    // Headers
    const headerRow = ws.addRow(['Área', 'Total Soportes', 'Porcentaje']);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '374151' } };
      cell.alignment = { horizontal: 'center' };
    });

    // Datos
    data.forEach((item, index) => {
      const row = ws.addRow([
        item.nombre,
        item.total,
        `${item.porcentaje || 0}%`
      ]);
      
      const fillColor = index % 2 === 0 ? 'FFFFFF' : 'F9FAFB';
      row.eachCell((cell) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillColor } };
      });
    });

    return await workbook.xlsx.writeBuffer();
  }

  /**
   * Generar reporte mensual completo
   */
  async generateMonthlyReport(soportes, estadisticas, distribucionAreas, distribucionTipos) {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = REPORTS.SYSTEM_NAME;
    workbook.created = new Date();

    const periodo = getCurrentMonthYear();

    // Hoja 1: Resumen ejecutivo
    const wsResumen = workbook.addWorksheet('Resumen Ejecutivo');
    this._addResumenSheet(wsResumen, estadisticas, periodo);

    // Hoja 2: Por Área
    const wsAreas = workbook.addWorksheet('Por Área');
    this._addDistribucionSheet(wsAreas, distribucionAreas, 'Distribución por Área');

    // Hoja 3: Por Tipo de Soporte
    const wsTipos = workbook.addWorksheet('Por Tipo Soporte');
    this._addDistribucionSheet(wsTipos, distribucionTipos, 'Distribución por Tipo de Soporte');

    // Hoja 4: Detalle
    const wsDetalle = workbook.addWorksheet('Detalle');
    this._addDetalleSheet(wsDetalle, soportes);

    return await workbook.xlsx.writeBuffer();
  }

  // Métodos auxiliares privados
  _addResumenSheet(ws, estadisticas, periodo) {
    ws.columns = [{ width: 30 }, { width: 20 }];

    ws.mergeCells('A1:B1');
    const title = ws.getCell('A1');
    title.value = `Reporte Mensual - ${periodo}`;
    title.font = { size: 16, bold: true, color: { argb: 'FFFFFF' } };
    title.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'DD0610' } };
    title.alignment = { horizontal: 'center' };
    ws.getRow(1).height = 35;

    ws.addRow([]);
    ws.addRow(['Indicador', 'Valor']).eachCell(c => {
      c.font = { bold: true };
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'E5E7EB' } };
    });

    const kpis = [
      ['Total de Soportes', estadisticas.total_soportes],
      ['Usuarios Atendidos', estadisticas.usuarios_atendidos],
      ['Técnicos Activos', estadisticas.tecnicos_activos],
      ['Áreas Activas', estadisticas.areas_activas],
      ['Promedio Diario', estadisticas.promedio_diario],
      ['Soportes Completados', estadisticas.completados],
      ['Tasa de Cumplimiento', `${estadisticas.tasa_cumplimiento || 0}%`]
    ];

    kpis.forEach(([label, value]) => {
      ws.addRow([label, value]);
    });
  }

  _addDistribucionSheet(ws, data, titulo) {
    ws.columns = [{ width: 25 }, { width: 15 }, { width: 15 }];

    ws.mergeCells('A1:C1');
    const title = ws.getCell('A1');
    title.value = titulo;
    title.font = { size: 14, bold: true };
    title.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'E5E7EB' } };
    title.alignment = { horizontal: 'center' };

    ws.addRow([]);
    ws.addRow(['Nombre', 'Total', 'Porcentaje']).eachCell(c => {
      c.font = { bold: true };
    });

    data.forEach(item => {
      ws.addRow([item.nombre, item.total, `${item.porcentaje || 0}%`]);
    });
  }

  _addDetalleSheet(ws, soportes) {
    ws.columns = [
      { width: 16 }, { width: 16 }, { width: 22 }, { width: 15 },
      { width: 14 }, { width: 12 }, { width: 40 }, { width: 20 }
    ];

    ws.addRow(['Ticket', 'Fecha', 'Usuario', 'Área', 'Tipo', 'Equipo', 'Descripción', 'Técnico'])
      .eachCell(c => {
        c.font = { bold: true, color: { argb: 'FFFFFF' } };
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '374151' } };
      });

    soportes.forEach(s => {
      ws.addRow([
        s.numero_ticket,
        formatDateTimeForDisplay(s.fecha_soporte),
        s.usuario_nombre,
        s.area_nombre,
        s.tipo_soporte_nombre,
        s.tipo_equipo_nombre,
        s.descripcion,
        s.tecnico_nombre
      ]);
    });
  }
}

export default new ExcelGenerator();
