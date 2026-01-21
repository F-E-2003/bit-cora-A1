// =====================================================
// GENERADOR DE PDF EN MEMORIA (ANTI-ESET)
// =====================================================
import PdfPrinter from 'pdfmake';
import { REPORTS } from '../config/constants.js';
import { formatDateTimeForDisplay, formatDateForDisplay, getCurrentMonthYear } from '../utils/dateUtils.js';

const fonts = {
  Roboto: {
    normal: 'Helvetica',
    bold: 'Helvetica-Bold',
    italics: 'Helvetica-Oblique',
    bolditalics: 'Helvetica-BoldOblique'
  }
};

const printer = new PdfPrinter(fonts);

class PdfGenerator {
  constructor() {
    this.primaryColor = '#DD0610';
    this.grayColor = '#374151';
    this.lightGray = '#F3F4F6';
  }

  async generateSoportesReport(data, options = {}) {
    const {
      titulo = 'Reporte de Soportes',
      periodo = getCurrentMonthYear(),
      estadisticas = null,
      fechaInicio,
      fechaFin
    } = options;

    const fechaGeneracion = new Date().toLocaleString('es-CO');
    const periodoTexto = fechaInicio && fechaFin 
      ? `${formatDateForDisplay(fechaInicio)} al ${formatDateForDisplay(fechaFin)}`
      : periodo;

    const tableBody = [
      ['Ticket', 'Fecha/Hora', 'Usuario', 'Área', 'Tipo', 'Equipo', 'Descripción', 'Técnico'].map(h => ({
        text: h, bold: true, fillColor: this.grayColor, color: 'white', fontSize: 8
      }))
    ];

    data.forEach((item, index) => {
      const fillColor = index % 2 === 0 ? null : '#FAFAFA';
      tableBody.push([
        { text: item.numero_ticket || '', fillColor, fontSize: 7 },
        { text: formatDateTimeForDisplay(item.fecha_soporte), fillColor, fontSize: 7 },
        { text: item.usuario_nombre || '', fillColor, fontSize: 7 },
        { text: item.area_nombre || '', fillColor, fontSize: 7 },
        { text: item.tipo_soporte_nombre || '', fillColor, fontSize: 7 },
        { text: item.tipo_equipo_nombre || '', fillColor, fontSize: 7 },
        { text: (item.descripcion || '').substring(0, 50) + (item.descripcion?.length > 50 ? '...' : ''), fillColor, fontSize: 7 },
        { text: item.tecnico_nombre || '', fillColor, fontSize: 7 }
      ]);
    });

    const docDefinition = {
      pageSize: 'LETTER',
      pageOrientation: 'landscape',
      pageMargins: [30, 50, 30, 50],
      
      header: (currentPage, pageCount) => ({
        columns: [
          { text: REPORTS.COMPANY_NAME, fontSize: 11, bold: true, color: this.primaryColor, margin: [30, 15, 0, 0] },
          { text: `Página ${currentPage} de ${pageCount}`, alignment: 'right', fontSize: 8, color: '#6B7280', margin: [0, 15, 30, 0] }
        ]
      }),
      
      footer: {
        columns: [
          { text: `Generado: ${fechaGeneracion}`, fontSize: 7, color: '#9CA3AF', margin: [30, 0, 0, 0] },
          { text: REPORTS.SYSTEM_NAME, alignment: 'right', fontSize: 7, color: '#9CA3AF', margin: [0, 0, 30, 0] }
        ]
      },
      
      content: [
        { text: titulo, fontSize: 16, bold: true, color: this.grayColor, margin: [0, 0, 0, 3] },
        { text: `Período: ${periodoTexto}`, fontSize: 10, color: '#6B7280', margin: [0, 0, 0, 15] },
        
        ...(estadisticas ? this._buildResumen(estadisticas) : []),
        
        {
          table: {
            headerRows: 1,
            widths: [50, 50, 65, 50, 50, 45, '*', 60],
            body: tableBody
          },
          layout: {
            hLineWidth: (i) => (i === 1 ? 1 : 0.3),
            vLineWidth: () => 0.3,
            hLineColor: () => '#E5E7EB',
            vLineColor: () => '#E5E7EB'
          }
        },
        
        { text: `Total de registros: ${data.length}`, fontSize: 9, bold: true, margin: [0, 10, 0, 0] }
      ],
      
      defaultStyle: { font: 'Roboto', fontSize: 9 }
    };

    return this._generateBuffer(docDefinition);
  }

  _buildResumen(estadisticas) {
    const kpis = [
      ['Total Soportes', estadisticas.total_soportes || 0],
      ['Usuarios Atendidos', estadisticas.usuarios_atendidos || 0],
      ['Técnicos Activos', estadisticas.tecnicos_activos || 0],
      ['Promedio Diario', estadisticas.promedio_diario || 0],
      ['Cumplimiento', `${estadisticas.tasa_cumplimiento || 0}%`]
    ];

    return [
      { text: 'Resumen del Período', fontSize: 11, bold: true, margin: [0, 0, 0, 8] },
      {
        table: {
          widths: ['*', '*', '*', '*', '*'],
          body: [kpis.map(([label, value]) => ({
            stack: [
              { text: label, fontSize: 8, color: '#6B7280', alignment: 'center' },
              { text: String(value), fontSize: 14, bold: true, color: this.primaryColor, alignment: 'center' }
            ],
            fillColor: this.lightGray,
            margin: [5, 8, 5, 8]
          }))]
        },
        layout: { hLineWidth: () => 0, vLineWidth: () => 0 },
        margin: [0, 0, 0, 15]
      }
    ];
  }

  async generateMonthlyReport(estadisticas, distribucionAreas, distribucionTipos, topAreas) {
    const periodo = getCurrentMonthYear();
    const fechaGeneracion = new Date().toLocaleString('es-CO');

    const docDefinition = {
      pageSize: 'LETTER',
      pageMargins: [40, 50, 40, 50],
      
      header: {
        columns: [
          { text: REPORTS.COMPANY_NAME, fontSize: 11, bold: true, color: this.primaryColor, margin: [40, 15, 0, 0] },
          { text: 'Reporte Mensual', alignment: 'right', fontSize: 9, margin: [0, 15, 40, 0] }
        ]
      },
      
      footer: {
        text: `Generado: ${fechaGeneracion} | ${REPORTS.SYSTEM_NAME}`,
        alignment: 'center',
        fontSize: 7,
        color: '#9CA3AF'
      },
      
      content: [
        { text: `Reporte Mensual - ${periodo}`, fontSize: 18, bold: true, alignment: 'center', margin: [0, 0, 0, 20] },
        
        this._buildKpiSection(estadisticas),
        
        { text: 'Top 5 Áreas con más Soportes', fontSize: 12, bold: true, margin: [0, 20, 0, 10] },
        this._buildSimpleTable(topAreas, ['Área', 'Total']),
        
        { text: 'Distribución por Tipo de Soporte', fontSize: 12, bold: true, margin: [0, 20, 0, 10] },
        this._buildSimpleTable(distribucionTipos.filter(t => t.total > 0).slice(0, 10), ['Tipo', 'Total', '%'])
      ],
      
      defaultStyle: { font: 'Roboto', fontSize: 10 }
    };

    return this._generateBuffer(docDefinition);
  }

  _buildKpiSection(estadisticas) {
    const kpis = [
      ['Soportes Mes', estadisticas.total_soportes || 0],
      ['Usuarios', estadisticas.usuarios_atendidos || 0],
      ['Promedio/Día', estadisticas.promedio_diario || 0],
      ['Cumplimiento', `${estadisticas.tasa_cumplimiento || 0}%`]
    ];

    return {
      table: {
        widths: ['*', '*', '*', '*'],
        body: [kpis.map(([label, value]) => ({
          stack: [
            { text: label, fontSize: 9, color: '#6B7280', alignment: 'center' },
            { text: String(value), fontSize: 16, bold: true, color: this.primaryColor, alignment: 'center' }
          ],
          fillColor: this.lightGray,
          margin: [8, 12, 8, 12]
        }))]
      },
      layout: { hLineWidth: () => 0, vLineWidth: () => 1, vLineColor: () => '#E5E7EB' }
    };
  }

  _buildSimpleTable(data, headers) {
    const body = [
      headers.map(h => ({ text: h, bold: true, fillColor: this.grayColor, color: 'white' }))
    ];

    data.forEach((item, i) => {
      const fillColor = i % 2 === 0 ? null : '#FAFAFA';
      const row = [{ text: item.nombre, fillColor }];
      if (item.total !== undefined) row.push({ text: String(item.total), fillColor, alignment: 'center' });
      if (item.porcentaje !== undefined) row.push({ text: `${item.porcentaje}%`, fillColor, alignment: 'center' });
      body.push(row);
    });

    const widths = headers.length === 2 ? ['*', 80] : ['*', 60, 60];

    return {
      table: { headerRows: 1, widths, body },
      layout: {
        hLineWidth: () => 0.3,
        vLineWidth: () => 0.3,
        hLineColor: () => '#E5E7EB',
        vLineColor: () => '#E5E7EB'
      }
    };
  }

  _generateBuffer(docDefinition) {
    return new Promise((resolve, reject) => {
      try {
        const pdfDoc = printer.createPdfKitDocument(docDefinition);
        const chunks = [];

        pdfDoc.on('data', (chunk) => chunks.push(chunk));
        pdfDoc.on('end', () => resolve(Buffer.concat(chunks)));
        pdfDoc.on('error', (error) => reject(error));

        pdfDoc.end();
      } catch (error) {
        reject(error);
      }
    });
  }
}

export default new PdfGenerator();
