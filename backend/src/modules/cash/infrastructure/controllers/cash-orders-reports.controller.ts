import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CashOrdersService } from '../../application/services/cash-orders.service';
import {
  CashBalancesSummaryResponse,
  CashReportsService,
} from '../../application/services/cash-reports.service';
import {
  CancelTellerOrderDto,
  CashReportQueryDto,
  CreateTellerOrderDto,
  SettleTellerOrderDto,
} from '../../application/dtos/cash-orders-reports.dto';
import { TellerOrder } from '../../domain/entities/teller-order.entity';
import { CashTransaction } from '../../domain/entities/cash-transaction.entity';
import { JwtAuthGuard } from '../../../administration/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../administration/auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../../administration/auth/services/auth.service';

@ApiTags('Cash - Teller Orders & Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('cash')
export class CashOrdersReportsController {
  constructor(
    private readonly ordersService: CashOrdersService,
    private readonly reportsService: CashReportsService,
  ) {}

  // --- Ventanilla de Órdenes (Puente Créditos / Ahorros / DPF / Giros / Servicios) ---
  @Get('orders')
  @RequirePermissions('cajas:view')
  @ApiOperation({ summary: 'Listar órdenes de ventanilla pendientes o ejecutadas' })
  async findOrders(
    @Query('status') status?: string,
    @Query('sourceModule') sourceModule?: string,
    @Query('branchId') branchId?: string,
  ): Promise<TellerOrder[]> {
    return this.ordersService.findOrders({ status, sourceModule, branchId });
  }

  @Post('orders')
  @RequirePermissions('cajas:operate')
  @ApiOperation({ summary: 'Emitir orden de ventanilla (cobro o desembolso desde otro módulo)' })
  async createOrder(
    @Body() dto: CreateTellerOrderDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<TellerOrder> {
    return this.ordersService.createOrder(dto, user.sub, user.email);
  }

  @Patch('orders/:id/settle')
  @RequirePermissions('cajas:operate')
  @ApiOperation({ summary: 'Ejecutar cobro o desembolso en efectivo de una orden en ventanilla' })
  async settleOrder(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SettleTellerOrderDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<TellerOrder> {
    return this.ordersService.settleOrder(id, dto, user.sub, user.email);
  }

  @Patch('orders/:id/cancel')
  @RequirePermissions('cajas:authorize')
  @ApiOperation({ summary: 'Cancelar orden de ventanilla pendiente' })
  async cancelOrder(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CancelTellerOrderDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<TellerOrder> {
    return this.ordersService.cancelOrder(id, dto, user.sub, user.email);
  }

  // --- Consultas y Reportes de Caja ---
  @Get('reports/transactions')
  @RequirePermissions('cajas:view')
  @ApiOperation({ summary: 'Consulta general de transacciones de caja' })
  async getTransactionsReport(@Query() query: CashReportQueryDto): Promise<CashTransaction[]> {
    return this.reportsService.getTransactionsReport(query);
  }

  @Get('reports/reversals')
  @RequirePermissions('cajas:view')
  @ApiOperation({ summary: 'Consulta de reversiones de caja' })
  async getReversalsReport(@Query() query: CashReportQueryDto): Promise<CashTransaction[]> {
    return this.reportsService.getReversalsReport(query);
  }

  @Get('reports/balances')
  @RequirePermissions('cajas:view')
  @ApiOperation({ summary: 'Saldos vivos por caja y consolidado institucional (BOB y USD)' })
  async getBalancesSummary(
    @Query('branchId') branchId?: string,
  ): Promise<CashBalancesSummaryResponse> {
    return this.reportsService.getBalancesSummary(branchId);
  }

  @Get('reports/export/:reportType/excel')
  @RequirePermissions('cajas:view')
  @ApiOperation({ summary: 'Exportar reportes de caja a Excel (.xlsx)' })
  async exportExcel(
    @Param('reportType') reportType: 'transactions' | 'reversals' | 'balances' | 'parameters',
    @Query() query: CashReportQueryDto,
    @Res() res: Response,
  ): Promise<void> {
    const workbook = await this.reportsService.exportExcel(reportType, query);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader('Content-Disposition', `attachment; filename=cajas-${reportType}.xlsx`);
    await workbook.xlsx.write(res);
    res.end();
  }
}
