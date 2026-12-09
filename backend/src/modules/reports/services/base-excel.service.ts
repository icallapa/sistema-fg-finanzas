import { Injectable } from '@nestjs/common';
import * as ExcelJS from 'exceljs';

@Injectable()
export class BaseExcelService {
  async createWorkbook(): Promise<ExcelJS.Workbook> {
    return new ExcelJS.Workbook();
  }

  setupWorksheet(
    worksheet: ExcelJS.Worksheet,
    columns: Partial<ExcelJS.Column>[],
    title: string,
  ) {
    // Add Branding Header
    worksheet.mergeCells('A1:E1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value = title.toUpperCase();
    titleCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
    titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
    titleCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1976D2' }, // Quasar Primary Blue
    };

    worksheet.getRow(1).height = 30;

    // Setup Columns
    worksheet.columns = columns.map(col => ({
      ...col,
      header: typeof col.header === 'string' ? col.header.toUpperCase() : col.header,
      style: { font: { name: 'Arial', size: 10 } },
    }));

    // Style Header Row (Row 2, since Row 1 is the Title)
    const headerRow = worksheet.getRow(2);
    headerRow.values = columns.map(col => {
      const header = typeof col.header === 'string' ? col.header.toUpperCase() : col.header;
      return (Array.isArray(header) ? header.join(' ') : header) as any;
    });
    headerRow.font = { bold: true };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
    
    headerRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFF3F3F3' },
      };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });

    return worksheet;
  }

  autoFilterAndFinalize(worksheet: ExcelJS.Worksheet) {
    // Auto-size columns
    worksheet.columns?.forEach((column) => {
      let maxColumnLength = 0;
      column.eachCell!({ includeEmpty: true }, (cell) => {
        const columnLength = cell.value ? cell.value.toString().length : 10;
        if (columnLength > maxColumnLength) {
          maxColumnLength = columnLength;
        }
      });
      column.width = maxColumnLength < 10 ? 10 : maxColumnLength + 2;
    });

    // Add filter starting from header row
    worksheet.autoFilter = {
      from: { row: 2, column: 1 },
      to: { row: 2, column: worksheet.columnCount },
    };
  }
}
