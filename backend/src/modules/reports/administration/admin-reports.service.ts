import { Injectable } from '@nestjs/common';
import { UsersService } from '../../administration/users/services/users.service';
import { BasePdfService } from '../services/base-pdf.service';
import { BaseExcelService } from '../services/base-excel.service';
import { Content, TableCell } from 'pdfmake/interfaces';
import * as ExcelJS from 'exceljs';

@Injectable()
export class AdminReportsService {
  constructor(
    private readonly usersService: UsersService,
    private readonly pdfService: BasePdfService,
    private readonly excelService: BaseExcelService,
  ) {}

  async getUsersPdf(userName: string): Promise<any> {
    const { data: users } = await this.usersService.findAll({ page: 1, limit: 1000 });

    const tableBody: TableCell[][] = [
      [
        { text: 'NRO', style: 'tableHeader', alignment: 'center' },
        { text: 'USUARIO', style: 'tableHeader' },
        { text: 'NOMBRE COMPLETO', style: 'tableHeader' },
        { text: 'CORREO ELECTRÓNICO', style: 'tableHeader' },
        { text: 'ROLES', style: 'tableHeader' },
        { text: 'ESTADO', style: 'tableHeader', alignment: 'center' },
      ],
    ];

    users.forEach((user, index) => {
      tableBody.push([
        { text: (index + 1).toString(), style: 'tableCell', alignment: 'center' },
        { text: user.username, style: 'tableCell' },
        { text: `${user.firstName} ${user.lastName}`, style: 'tableCell' },
        { text: user.email, style: 'tableCell' },
        { text: user.roles?.map(r => r.name).join(', ') || '-', style: 'tableCell' },
        { 
          text: user.isActive ? 'ACTIVO' : 'INACTIVO', 
          style: 'tableCell', 
          color: user.isActive ? '#2e7d32' : '#c62828',
          bold: true,
          alignment: 'center'
        },
      ]);
    });

    const content: Content = [
      { text: 'Listado de Usuarios del Sistema', style: 'subheader', margin: [0, 0, 0, 20] },
      {
        table: {
          headerRows: 1,
          widths: [30, 80, '*', '*', '*', 60],
          body: tableBody,
        },
        layout: 'lightHorizontalLines',
      },
    ];

    return this.pdfService.generatePdf('REPORTE DE USUARIOS', content, userName);
  }

  async getUsersExcel(): Promise<ExcelJS.Workbook> {
    const { data: users } = await this.usersService.findAll({ page: 1, limit: 1000 });
    const workbook = await this.excelService.createWorkbook();
    const worksheet = workbook.addWorksheet('Usuarios');

    const columns: Partial<ExcelJS.Column>[] = [
      { header: 'Nro', key: 'nro', width: 5 },
      { header: 'Usuario', key: 'username', width: 18 },
      { header: 'Nombre', key: 'firstName', width: 20 },
      { header: 'Apellido', key: 'lastName', width: 20 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Roles', key: 'roles', width: 25 },
      { header: 'Estado', key: 'status', width: 12 },
      { header: 'Fecha Registro', key: 'createdAt', width: 20 },
    ];

    this.excelService.setupWorksheet(worksheet, columns, 'Listado General de Usuarios');

    users.forEach((user, index) => {
      worksheet.addRow({
        nro: index + 1,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        roles: user.roles?.map(r => r.name).join(', ') || '-',
        status: user.isActive ? 'ACTIVO' : 'INACTIVO',
        createdAt: user.createdAt ? new Date(user.createdAt).toLocaleString() : '-',
      });
    });

    this.excelService.autoFilterAndFinalize(worksheet);

    return workbook;
  }
}
