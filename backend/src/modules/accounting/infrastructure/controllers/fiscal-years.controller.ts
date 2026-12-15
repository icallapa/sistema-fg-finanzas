import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FiscalYearsService } from '../../application/services/fiscal-years.service';
import {
  CreateFiscalYearDto,
  UpdatePeriodStatusDto,
} from '../../application/dtos/fiscal-year.dto';
import { FiscalYear } from '../../domain/entities/fiscal-year.entity';
import { AccountingPeriod } from '../../domain/entities/accounting-period.entity';
import { JwtAuthGuard } from '../../../administration/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../administration/auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../../administration/auth/services/auth.service';

@ApiTags('Accounting - Fiscal Years & Periods')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('accounting')
export class FiscalYearsController {
  constructor(private readonly fiscalYearsService: FiscalYearsService) {}

  @Get('fiscal-years')
  @RequirePermissions('contabilidad:view')
  @ApiOperation({ summary: 'Listar gestiones contables con sus 12 períodos mensuales' })
  async findAll(): Promise<FiscalYear[]> {
    return this.fiscalYearsService.findAll();
  }

  @Post('fiscal-years')
  @RequirePermissions('contabilidad:manage_periods')
  @ApiOperation({ summary: 'Crear nueva gestión contable y generar sus 12 períodos mensuales' })
  async create(
    @Body() dto: CreateFiscalYearDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<FiscalYear> {
    return this.fiscalYearsService.create(dto, user.sub, user.email);
  }

  @Patch('fiscal-years/:id/set-current')
  @RequirePermissions('contabilidad:manage_periods')
  @ApiOperation({ summary: 'Establecer una gestión como la gestión vigente de trabajo' })
  async setCurrent(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<FiscalYear> {
    return this.fiscalYearsService.setCurrent(id, user.sub, user.email);
  }

  @Patch('periods/:id/status')
  @RequirePermissions('contabilidad:manage_periods')
  @ApiOperation({ summary: 'Abrir, cerrar o reabrir un período contable mensual' })
  async updatePeriodStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePeriodStatusDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<AccountingPeriod> {
    return this.fiscalYearsService.updatePeriodStatus(id, dto, user.sub, user.email);
  }
}
