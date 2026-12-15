import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CashAccountingPostingResult,
  CashClosingService,
  CashReconciliationRow,
} from '../../application/services/cash-closing.service';
import {
  ExecuteAccountingPostingDto,
  ExecuteDayClosureDto,
  ReopenDayClosureDto,
  SubmitCashCountDto,
} from '../../application/dtos/cash-closing.dto';
import { CashCount } from '../../domain/entities/cash-count.entity';
import { CashDayClosure } from '../../domain/entities/cash-day-closure.entity';
import { JwtAuthGuard } from '../../../administration/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../administration/auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../../administration/auth/services/auth.service';

@ApiTags('Cash - Reconciliation, Day Closure & Accounting Posting')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('cash')
export class CashClosingController {
  constructor(private readonly closingService: CashClosingService) {}

  @Post('counts')
  @RequirePermissions('cajas:operate')
  @ApiOperation({ summary: 'Registrar arqueo de efectivo por corte de billetes/monedas' })
  async submitCashCount(
    @Body() dto: SubmitCashCountDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashCount> {
    return this.closingService.submitCashCount(dto, user.sub, user.email);
  }

  @Patch('counts/:id/approve')
  @RequirePermissions('cajas:close_day')
  @ApiOperation({ summary: 'Aprobar cuadre de caja por supervisor' })
  async approveCashCount(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashCount> {
    return this.closingService.approveCashCount(id, user.sub, user.email);
  }

  @Get('reconciliation')
  @RequirePermissions('cajas:view')
  @ApiOperation({ summary: 'Cuadre de cajas: Saldo Sistema vs Saldo Cajero (Sobrante/Faltante)' })
  async getReconciliationSummary(
    @Query('date') date?: string,
    @Query('branchId') branchId?: string,
  ): Promise<CashReconciliationRow[]> {
    const targetDate = date || new Date().toISOString().slice(0, 10);
    return this.closingService.getReconciliationSummary(targetDate, branchId);
  }

  @Get('closures')
  @RequirePermissions('cajas:view')
  @ApiOperation({ summary: 'Listar historial de cierres diarios de caja' })
  async findClosures(@Query('branchId') branchId?: string): Promise<CashDayClosure[]> {
    return this.closingService.findClosures(branchId);
  }

  @Post('closures/close')
  @RequirePermissions('cajas:close_day')
  @ApiOperation({ summary: 'Ejecutar Cierre Diario del módulo de cajas por agencia' })
  async closeDay(
    @Body() dto: ExecuteDayClosureDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashDayClosure> {
    return this.closingService.closeDay(dto, user.sub, user.email);
  }

  @Post('closures/reopen')
  @RequirePermissions('cajas:close_day')
  @ApiOperation({ summary: 'Habilitar / reabrir módulo de cajas para una fecha cerrada' })
  async reopenDay(
    @Body() dto: ReopenDayClosureDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashDayClosure> {
    return this.closingService.reopenDay(dto, user.sub, user.email);
  }

  @Post('closures/post-accounting')
  @RequirePermissions('cajas:close_day')
  @ApiOperation({
    summary: 'Ejecutar Posteo Contable de transacciones de caja hacia Contabilidad',
  })
  async postToAccounting(
    @Body() dto: ExecuteAccountingPostingDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashAccountingPostingResult> {
    return this.closingService.postToAccounting(dto, user.sub, user.email);
  }
}
