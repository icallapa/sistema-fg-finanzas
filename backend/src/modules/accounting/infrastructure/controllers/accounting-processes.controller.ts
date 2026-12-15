import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  AccountingProcessesService,
  FiscalYearClosingResult,
  RevaluationResult,
} from '../../application/services/accounting-processes.service';
import {
  CreateRevaluationRangeDto,
  RunFiscalYearClosingDto,
  RunRevaluationDto,
  UpdateRevaluationRangeDto,
} from '../../application/dtos/processes.dto';
import { RevaluationRange } from '../../domain/entities/revaluation-range.entity';
import { JwtAuthGuard } from '../../../administration/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../administration/auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../../administration/auth/services/auth.service';

@ApiTags('Accounting - Special Processes & Closings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('accounting')
export class AccountingProcessesController {
  constructor(private readonly processesService: AccountingProcessesService) {}

  @Get('revaluation-ranges')
  @RequirePermissions('contabilidad:view')
  @ApiOperation({ summary: 'Listar rangos de cuentas configurados para revalúo / AITB / UFV' })
  async findAllRanges(): Promise<RevaluationRange[]> {
    return this.processesService.findAllRanges();
  }

  @Post('revaluation-ranges')
  @RequirePermissions('contabilidad:run_processes')
  @ApiOperation({ summary: 'Crear rango de revalúo contable' })
  async createRange(
    @Body() dto: CreateRevaluationRangeDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<RevaluationRange> {
    return this.processesService.createRange(dto, user.sub, user.email);
  }

  @Patch('revaluation-ranges/:id')
  @RequirePermissions('contabilidad:run_processes')
  @ApiOperation({ summary: 'Actualizar rango de revalúo contable' })
  async updateRange(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRevaluationRangeDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<RevaluationRange> {
    return this.processesService.updateRange(id, dto, user.sub, user.email);
  }

  @Delete('revaluation-ranges/:id')
  @RequirePermissions('contabilidad:run_processes')
  @ApiOperation({ summary: 'Eliminar lógicamente un rango de revalúo' })
  async removeRange(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<{ deleted: boolean }> {
    return this.processesService.removeRange(id, user.sub, user.email);
  }

  @Post('processes/revaluation')
  @RequirePermissions('contabilidad:run_processes')
  @ApiOperation({ summary: 'Ejecutar proceso de revalúo / AITB / UFV y generar asiento automático' })
  async runRevaluation(
    @Body() dto: RunRevaluationDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<RevaluationResult> {
    return this.processesService.runRevaluation(dto, user.sub, user.email);
  }

  @Post('processes/fiscal-year-close')
  @RequirePermissions('contabilidad:run_processes')
  @ApiOperation({
    summary: 'Ejecutar cierre de gestión anual (asiento de cierre, reserva legal y bloqueo de períodos)',
  })
  async runFiscalYearClosing(
    @Body() dto: RunFiscalYearClosingDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<FiscalYearClosingResult> {
    return this.processesService.runFiscalYearClosing(dto, user.sub, user.email);
  }
}
