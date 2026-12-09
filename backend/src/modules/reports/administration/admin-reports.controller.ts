import { Controller, Get, Res, UseGuards, Req } from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../../administration/auth/guards/jwt-auth.guard';
import { AdminReportsService } from './admin-reports.service';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Reportes - Administración')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports/administration')
export class AdminReportsController {
  constructor(private readonly adminReportsService: AdminReportsService) {}

  @ApiOperation({ summary: 'Generar reporte de usuarios en PDF' })
  @Get('users/pdf')
  async getUsersPdf(@Res() res: Response, @Req() req: any) {
    const userName = `${req.user.firstName} ${req.user.lastName}`;
    const doc = await this.adminReportsService.getUsersPdf(userName);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=reporte_usuarios.pdf');
    
    doc.pipe(res);
    doc.end();
  }

  @ApiOperation({ summary: 'Generar reporte de usuarios en Excel' })
  @Get('users/excel')
  async getUsersExcel(@Res() res: Response) {
    const workbook = await this.adminReportsService.getUsersExcel();
    
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader('Content-Disposition', 'attachment; filename=reporte_usuarios.xlsx');
    
    await workbook.xlsx.write(res);
    res.end();
  }
}
