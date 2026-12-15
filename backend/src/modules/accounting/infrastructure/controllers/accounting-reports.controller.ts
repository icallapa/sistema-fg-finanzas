import { Controller, Get, Param, Query, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  AccountingReportsService,
  FinancialStatementResponse,
  JournalBookResponse,
  LedgerAccountBlock,
  TrialBalanceResponse,
} from '../../application/services/accounting-reports.service';
import { AccountingReportQueryDto } from '../../application/dtos/reports.dto';
import { JwtAuthGuard } from '../../../administration/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../administration/auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';

@ApiTags('Accounting - Books & Financial Statements')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('contabilidad:view_reports')
@Controller('accounting/reports')
export class AccountingReportsController {
  constructor(private readonly reportsService: AccountingReportsService) {}

  @Get('journal')
  @ApiOperation({ summary: 'Libro Diario (comprobantes contabilizados)' })
  async getJournalBook(@Query() query: AccountingReportQueryDto): Promise<JournalBookResponse> {
    return this.reportsService.getJournalBook(query);
  }

  @Get('ledger')
  @ApiOperation({ summary: 'Libro Mayor con saldo anterior y saldo acumulado' })
  async getLedgerBook(@Query() query: AccountingReportQueryDto): Promise<{
    currency: 'BOB' | 'USD';
    dateFrom: string;
    dateTo: string;
    accounts: LedgerAccountBlock[];
  }> {
    return this.reportsService.getLedgerBook(query);
  }

  @Get('trial-balance')
  @ApiOperation({ summary: 'Balance de Sumas y Saldos' })
  async getTrialBalance(@Query() query: AccountingReportQueryDto): Promise<TrialBalanceResponse> {
    return this.reportsService.getTrialBalance(query);
  }

  @Get('balance-sheet')
  @ApiOperation({ summary: 'Balance General (consolidado o por agencia, niveles 1..5)' })
  async getBalanceSheet(
    @Query() query: AccountingReportQueryDto,
  ): Promise<FinancialStatementResponse> {
    return this.reportsService.getFinancialStatement('BALANCE_SHEET', query);
  }

  @Get('income-statement')
  @ApiOperation({ summary: 'Estado de Resultados (consolidado o por agencia, niveles 1..5)' })
  async getIncomeStatement(
    @Query() query: AccountingReportQueryDto,
  ): Promise<FinancialStatementResponse> {
    return this.reportsService.getFinancialStatement('INCOME_STATEMENT', query);
  }

  @Get('order-contingent')
  @ApiOperation({ summary: 'Cuentas de Orden y Contingentes' })
  async getOrderContingent(
    @Query() query: AccountingReportQueryDto,
  ): Promise<FinancialStatementResponse> {
    return this.reportsService.getFinancialStatement('ORDER_CONTINGENT', query);
  }

  @Get('export/:reportType/excel')
  @ApiOperation({ summary: 'Exportar libro o estado financiero a Excel (.xlsx)' })
  async exportExcel(
    @Param('reportType')
    reportType: 'journal' | 'trial-balance' | 'balance-sheet' | 'income-statement',
    @Query() query: AccountingReportQueryDto,
    @Res() res: Response,
  ): Promise<void> {
    const workbook = await this.reportsService.exportExcel(reportType, query);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader('Content-Disposition', `attachment; filename=${reportType}.xlsx`);
    await workbook.xlsx.write(res);
    res.end();
  }
}
