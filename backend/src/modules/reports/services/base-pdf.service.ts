import { Injectable } from '@nestjs/common';
const PdfPrinter = require('pdfmake/js/Printer').default;
const VirtualFs = require('pdfmake/js/virtual-fs').default;
const URLResolver = require('pdfmake/js/URLResolver').default;
import { TDocumentDefinitions, Content } from 'pdfmake/interfaces';
import { ConfigurationsService } from '../../administration/configurations/application/services/configurations.service';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import * as path from 'path';

@Injectable()
export class BasePdfService {
  private printer: any;

  constructor(private readonly configurationsService: ConfigurationsService) {
    const fonts = {
      Roboto: {
        normal: path.join(process.cwd(), 'node_modules/pdfmake/fonts/Roboto/Roboto-Regular.ttf'),
        bold: path.join(process.cwd(), 'node_modules/pdfmake/fonts/Roboto/Roboto-Medium.ttf'),
        italics: path.join(process.cwd(), 'node_modules/pdfmake/fonts/Roboto/Roboto-Italic.ttf'),
        bolditalics: path.join(process.cwd(), 'node_modules/pdfmake/fonts/Roboto/Roboto-MediumItalic.ttf'),
      },
    };
    this.printer = new PdfPrinter(fonts, VirtualFs, new URLResolver(VirtualFs));
  }

  async generatePdf(title: string, content: Content, userName: string): Promise<any> {
    const config = await this.configurationsService.getSystemSettings();
    const corporationName = config.corpName || 'Empresa';
    const logoUrl = config.logoUrl ?? undefined;

    const docDefinition: TDocumentDefinitions = {
      pageSize: 'A4',
      pageMargins: [40, 110, 40, 60],
      header: (currentPage: number) => this.getHeader(currentPage, title, corporationName, logoUrl),
      footer: (currentPage: number, pageCount: number) => this.getFooter(currentPage, pageCount, userName),
      content,
      styles: {
        header: { fontSize: 18, bold: true, margin: [0, 0, 0, 10] },
        subheader: { fontSize: 14, bold: true, margin: [0, 10, 0, 5] },
        tableHeader: { bold: true, fontSize: 11, color: 'black', fillColor: '#f3f3f3' },
        tableCell: { fontSize: 10, margin: [0, 5, 0, 5] },
      },
      defaultStyle: { font: 'Roboto' },
    };

    return this.printer.createPdfKitDocument(docDefinition);
  }

  private getHeader(currentPage: number, title: string, corpName: string, logoUrl?: string): any {
    return {
      margin: [40, 30, 40, 0],
      stack: [
        {
          columns: [
            logoUrl
              ? {
                  image: logoUrl.startsWith('data:') ? logoUrl : undefined,
                  width: 50,
                }
              : { text: '', width: 50 },
            {
              stack: [
                { text: corpName.toUpperCase(), style: { fontSize: 12, bold: true } as any },
                { text: title, style: { fontSize: 16, bold: true, color: '#1976D2' } as any, margin: [0, 5, 0, 0] },
              ],
              alignment: 'center',
            },
            {
              stack: [
                { text: format(new Date(), "dd 'de' MMMM, yyyy", { locale: es }), fontSize: 9 },
                { text: format(new Date(), 'HH:mm:ss'), fontSize: 9 },
              ],
              alignment: 'right',
              width: 100,
            },
          ],
        },
        {
          canvas: [{ type: 'line', x1: 0, y1: 10, x2: 515, y2: 10, lineWidth: 1, lineColor: '#e0e0e0' }],
        },
      ],
    } as any;
  }

  private getFooter(currentPage: number, pageCount: number, userName: string): any {
    return {
      margin: [40, 0, 40, 0],
      stack: [
        {
          canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1, lineColor: '#e0e0e0' }],
        },
        {
          columns: [
            { text: `Generado por: ${userName}`, fontSize: 8, italics: true, margin: [0, 10, 0, 0] },
            {
              text: `Página ${currentPage} de ${pageCount}`,
              alignment: 'right',
              fontSize: 8,
              margin: [0, 10, 0, 0],
            },
          ],
        },
      ],
    } as any;
  }
}
